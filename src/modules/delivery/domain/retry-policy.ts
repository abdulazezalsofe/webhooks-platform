export type Outcome = {
  status?: number;
  error?:
    | 'unsafe_target'
    | 'dns_temporary'
    | 'dns_not_found'
    | 'connect_timeout'
    | 'response_timeout'
    | 'tls'
    | 'connection'
    | 'response_too_large'
    | 'unknown'
    | 'credential_revoked'
    | 'payload_unavailable';
  retryAfter?: string;
  latencyMs: number;
};
export type Decision =
  | { state: 'succeeded' | 'failed_final' | 'dlq' }
  | { state: 'retry_wait'; delayMs: number };
export const maxAttempts = 5;
export const maxAgeMs = 86400000;

export function retryDecision(
  result: Outcome,
  attempt: number,
  ageMs: number,
  now: number,
  random: () => number,
): Decision {
  if (
    result.status !== undefined &&
    result.status >= 200 &&
    result.status < 300
  )
    return { state: 'succeeded' };
  const retryable =
    result.status !== undefined
      ? result.status === 408 ||
        result.status === 429 ||
        (result.status >= 500 && result.status <= 599)
      : !!result.error &&
        [
          'dns_temporary',
          'connect_timeout',
          'response_timeout',
          'connection',
          'unknown',
        ].includes(result.error);
  if (!retryable) return { state: 'failed_final' };
  if (attempt >= maxAttempts || ageMs >= maxAgeMs) return { state: 'dlq' };
  const cap = Math.min(900000, 5000 * 2 ** (attempt - 1));
  const jitter = Math.max(
    1,
    Math.floor(Math.min(1, Math.max(0, random())) * cap),
  );
  let minimum = 0;
  if ((result.status === 429 || result.status === 503) && result.retryAfter) {
    const value = result.retryAfter.trim();
    if (/^\d{1,10}$/.test(value)) minimum = Number(value) * 1000;
    else if (/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), /.test(value)) {
      const date = Date.parse(value);
      if (Number.isFinite(date)) minimum = Math.max(0, date - now);
    }
  }
  const delayMs = Math.max(jitter, minimum);
  return ageMs + delayMs >= maxAgeMs
    ? { state: 'dlq' }
    : { state: 'retry_wait', delayMs };
}
