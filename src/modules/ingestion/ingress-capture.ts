import type { IncomingMessage, ServerResponse } from 'node:http';
import { TextDecoder } from 'node:util';

export const ingressBodyLimit = 256 * 1024;
export const ingressHeaderLimit = 8 * 1024;
export interface CapturedRequest extends IncomingMessage {
  ingress?: { raw: Buffer; payload: unknown; receivedAt: Date };
}

// Runs before Nest's JSON parser so signature verification sees the original bytes.
export function captureIngress(
  req: CapturedRequest,
  res: ServerResponse,
  next: () => void,
): void {
  if (req.method !== 'POST') {
    next();
    return;
  }
  const reject = (status: number) => {
    if (!res.headersSent) {
      res.writeHead(status, {
        'content-type': 'application/json',
        connection: 'close',
      });
      res.end(
        JSON.stringify({
          statusCode: status,
          message: 'Invalid ingress request',
        }),
      );
    }
    req.resume();
  };
  const headerBytes = req.rawHeaders.reduce(
    (sum, part) => sum + Buffer.byteLength(part) + 2,
    0,
  );
  if (headerBytes > ingressHeaderLimit || req.rawHeaders.length > 128) {
    reject(431);
    return;
  }
  const names = req.rawHeaders
    .filter((_, index) => index % 2 === 0)
    .map((name) => name.toLowerCase());
  if (new Set(names).size !== names.length) {
    reject(400);
    return;
  }
  if (
    !/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(
      req.headers['content-type'] ?? '',
    ) ||
    (req.headers['content-encoding'] &&
      req.headers['content-encoding'].toLowerCase() !== 'identity')
  ) {
    reject(415);
    return;
  }
  const length = req.headers['content-length'];
  if (length && (!/^\d+$/.test(length) || Number(length) > ingressBodyLimit)) {
    reject(413);
    return;
  }
  const receivedAt = new Date();
  const chunks: Buffer[] = [];
  let bytes = 0;
  let rejected = false;
  req.on('data', (chunk: Buffer) => {
    if (rejected) return;
    bytes += chunk.length;
    if (bytes > ingressBodyLimit) {
      rejected = true;
      chunks.length = 0;
      reject(413);
      return;
    }
    chunks.push(chunk);
  });
  req.on('error', () => {
    if (!rejected) {
      rejected = true;
      reject(400);
    }
  });
  req.on('end', () => {
    if (rejected) return;
    const raw = Buffer.concat(chunks);
    try {
      const payload: unknown = JSON.parse(
        new TextDecoder('utf-8', { fatal: true }).decode(raw),
      );
      req.ingress = { raw, payload, receivedAt };
      next();
    } catch {
      reject(400);
    }
  });
}
