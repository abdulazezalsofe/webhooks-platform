import { BadRequestException } from '@nestjs/common';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

export type Address = { address: string; family: number };
export type Resolver = (hostname: string) => Promise<Address[]>;
const resolve: Resolver = (hostname) =>
  lookup(hostname, { all: true, verbatim: true });

export function publicAddress(address: string): boolean {
  if (isIP(address) === 4) {
    const [a, b, c] = address.split('.').map(Number);
    return !(
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 &&
        (b === 168 ||
          (b === 0 && (c === 0 || c === 2)) ||
          (b === 88 && c === 99))) ||
      (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) ||
      (a === 203 && b === 0 && c === 113)
    );
  }
  if (isIP(address) !== 6 || address.includes('%')) return false;
  // URL canonicalization expands embedded IPv4 to hex. Allow only global
  // unicast 2000::/3, excluding documentation and transition ranges.
  let canonical: string;
  try {
    canonical = new URL(`https://[${address}]/`).hostname
      .slice(1, -1)
      .toLowerCase();
  } catch {
    return false;
  }
  const first = parseInt(canonical.split(':')[0], 16);
  return (
    first >= 0x2000 &&
    first <= 0x3fff &&
    !/^2001:(?:[01]?[0-9a-f]{1,2}):/i.test(canonical) &&
    !/^2001:db8(?::|$)/i.test(canonical) &&
    !/^2002(?::|$)/i.test(canonical) &&
    !/^3fff:[0-9a-f]{0,3}[0-9a-f]?(?::|$)/i.test(canonical)
  );
}

export async function safeTarget(
  value: string,
  resolver: Resolver = resolve,
): Promise<{ url: URL; addresses: Address[] }> {
  try {
    const url = new URL(value);
    const hostname = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    if (
      url.protocol !== 'https:' ||
      (url.port && url.port !== '443') ||
      url.username ||
      url.password ||
      url.hash ||
      !hostname ||
      hostname.endsWith('.') ||
      /(^|\.)(localhost|local|internal|invalid|test)$/.test(hostname) ||
      hostname === 'metadata.google.internal'
    )
      throw new Error();
    const addresses = isIP(hostname)
      ? [{ address: hostname, family: isIP(hostname) }]
      : await resolver(hostname);
    if (
      !addresses.length ||
      addresses.some(
        ({ address, family }) =>
          isIP(address) !== family || !publicAddress(address),
      )
    )
      throw new Error();
    return { url, addresses };
  } catch {
    throw new BadRequestException('Unsafe destination URL');
  }
}

export function allowedHeaders(value: unknown): Record<string, string> {
  if (value === undefined) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new BadRequestException('Invalid headers');
  const result: Record<string, string> = {};
  const entries = Object.entries(value);
  if (entries.length > 16) throw new BadRequestException('Invalid headers');
  for (const [raw, val] of entries) {
    const name = raw.toLowerCase();
    if (
      !/^x-[a-z0-9-]{1,60}$/.test(name) ||
      /^x-(webhooks|forwarded|real-ip|api-key)(-|$)/.test(name) ||
      Object.hasOwn(result, name) ||
      typeof val !== 'string' ||
      val.length > 512 ||
      !/^[\x20-\x7e]*$/.test(val)
    )
      throw new BadRequestException('Invalid headers');
    result[name] = val;
  }
  return result;
}
