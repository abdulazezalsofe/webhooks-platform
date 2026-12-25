import { request as httpsRequest, type RequestOptions } from 'node:https';
import { isIP, type LookupFunction } from 'node:net';
import {
  safeTarget,
  publicAddress,
  allowedHeaders,
  type Address,
  type Resolver,
} from './safe-target.js';

export type TransportFailure =
  | 'unsafe_target'
  | 'dns_temporary'
  | 'dns_not_found'
  | 'connect_timeout'
  | 'response_timeout'
  | 'tls'
  | 'connection'
  | 'response_too_large';
export class TransportError extends Error {
  constructor(readonly kind: TransportFailure) {
    super(kind);
  }
}
export function pinnedLookup(address: Address): LookupFunction {
  return (_hostname, _options, callback) =>
    callback(null, address.address, address.family);
}
function normalized(address: string): string {
  if (address.startsWith('::ffff:') && isIP(address.slice(7)) === 4)
    return address.slice(7);
  if (isIP(address) === 6)
    return new URL(`https://[${address}]/`).hostname.toLowerCase();
  return address;
}
export interface PinnedRequest {
  url: string;
  body: Buffer;
  headers: Record<string, string>;
  keyId: string;
  signature: string;
}
export interface HttpResult {
  status: number;
  retryAfter?: string;
}

export function pinnedOptions(
  url: URL,
  address: Address,
  input: PinnedRequest,
  signal: AbortSignal,
): RequestOptions & { autoSelectFamily: boolean } {
  const hostname = url.hostname.replace(/^\[|\]$/g, '');
  return {
    protocol: 'https:',
    hostname,
    port: 443,
    path: url.pathname + url.search,
    method: 'POST',
    agent: false,
    family: address.family,
    autoSelectFamily: false,
    lookup: pinnedLookup(address),
    rejectUnauthorized: true,
    servername: isIP(hostname) ? undefined : hostname,
    signal,
    headers: {
      ...allowedHeaders(input.headers),
      'content-type': 'application/json',
      'content-length': input.body.length,
      'x-webhooks-key-id': input.keyId,
      'x-webhooks-signature': input.signature,
    },
  };
}

// Native HTTPS has no redirect or proxy handling. DNS is resolved for each
// request and the selected address is used by the actual socket lookup.
export async function postPinned(
  input: PinnedRequest,
  resolver?: Resolver,
): Promise<HttpResult> {
  const controller = new AbortController();
  let timeoutKind: TransportFailure = 'connect_timeout';
  const connectTimer = setTimeout(() => controller.abort(), 3000);
  const totalTimer = setTimeout(() => {
    timeoutKind = 'response_timeout';
    controller.abort();
  }, 10000);
  let dnsError: unknown;
  const guardedResolver: Resolver | undefined =
    resolver &&
    (async (host) => {
      try {
        return await resolver(host);
      } catch (error) {
        dnsError = error;
        throw error;
      }
    });
  try {
    let target: Awaited<ReturnType<typeof safeTarget>>;
    try {
      const defaultResolver: Resolver = async (host) => {
        try {
          return await (
            await import('node:dns/promises')
          ).lookup(host, { all: true, verbatim: true });
        } catch (error) {
          dnsError = error;
          throw error;
        }
      };
      const aborted = new Promise<never>((_, reject) => {
        if (controller.signal.aborted) reject(new TransportError(timeoutKind));
        else
          controller.signal.addEventListener(
            'abort',
            () => reject(new TransportError(timeoutKind)),
            { once: true },
          );
      });
      target = await Promise.race([
        safeTarget(input.url, guardedResolver ?? defaultResolver),
        aborted,
      ]);
    } catch {
      if (controller.signal.aborted) throw new TransportError(timeoutKind);
      const code = (dnsError as NodeJS.ErrnoException | undefined)?.code;
      throw new TransportError(
        code === 'ENOTFOUND' || code === 'ENODATA'
          ? 'dns_not_found'
          : dnsError
            ? 'dns_temporary'
            : 'unsafe_target',
      );
    }
    const address = target.addresses[0];
    const options = pinnedOptions(
      target.url,
      address,
      input,
      controller.signal,
    );
    return await new Promise<HttpResult>((resolve, reject) => {
      let failure: TransportFailure | undefined;
      const fail = (kind: TransportFailure) => {
        failure = kind;
        reject(new TransportError(kind));
      };
      const req = httpsRequest(options, (res) => {
        let bytes = 0;
        res.on('data', (chunk: Buffer) => {
          bytes += chunk.length;
          if (bytes > 16384) {
            fail('response_too_large');
            res.destroy();
          }
        });
        res.on('error', () =>
          fail(
            failure ?? (controller.signal.aborted ? timeoutKind : 'connection'),
          ),
        );
        res.on('end', () => {
          const retryAfter = res.headers['retry-after'];
          resolve({
            status: res.statusCode ?? 0,
            ...(typeof retryAfter === 'string' && retryAfter.length <= 128
              ? { retryAfter }
              : {}),
          });
        });
      });
      req.on('socket', (socket) => {
        socket.once('connect', () => {
          if (
            !socket.remoteAddress ||
            !publicAddress(socket.remoteAddress) ||
            normalized(socket.remoteAddress) !== normalized(address.address)
          ) {
            failure = 'unsafe_target';
            socket.destroy(new TransportError('unsafe_target'));
          }
        });
        socket.once('secureConnect', () => {
          clearTimeout(connectTimer);
          timeoutKind = 'response_timeout';
        });
      });
      req.on('error', (error: NodeJS.ErrnoException) => {
        const code = error.code ?? '';
        fail(
          failure ??
            (controller.signal.aborted
              ? timeoutKind
              : /CERT|TLS|SSL|SELF_SIGNED|UNABLE_TO_VERIFY/.test(code)
                ? 'tls'
                : 'connection'),
        );
      });
      req.end(input.body);
    });
  } finally {
    clearTimeout(connectTimer);
    clearTimeout(totalTimer);
  }
}
