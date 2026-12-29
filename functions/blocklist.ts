import { BLOCKED_DOMAINS } from './constants';

/**
 * Normalize a hostname for blocklist comparison.
 *
 * @param hostname - Hostname to normalize.
 * @returns - Lowercase hostname without trailing dot.
 */
const normalizeHostname = (hostname: string): string =>
  hostname.toLowerCase().replace(/\.$/, '');

const NORMALIZED_BLOCKED_DOMAINS = BLOCKED_DOMAINS.map(normalizeHostname);

/**
 * Check whether a hostname is blocked.
 *
 * A blocked domain also blocks all of its subdomains.
 *
 * @param hostname - Hostname to check.
 * @returns - Whether the hostname is blocked.
 */
export function isDomainBlocked(hostname: string): boolean {
  const normalizedHostname = normalizeHostname(hostname);

  return NORMALIZED_BLOCKED_DOMAINS.some(
    (domain) =>
      normalizedHostname === domain ||
      normalizedHostname.endsWith(`.${domain}`),
  );
}
