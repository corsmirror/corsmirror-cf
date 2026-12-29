import { isDomainBlocked } from '../functions/blocklist';

describe('isDomainBlocked', () => {
  it.each([
    ['blocked.example.com', true],
    ['BLOCKED.EXAMPLE.COM', true],
    ['blocked.example.com.', true],
    ['sub.blocked.example.com', true],
    ['deep.sub.blocked.example.com', true],
    ['SUB.BLOCKED.EXAMPLE.COM.', true],
    ['konko.ai', true],
    ['notblocked.example.com', false],
    ['example.com', false],
    ['blocked.example.com.evil.com', false],
    ['', false],
  ])('returns %s for %s', (hostname, expected) => {
    expect(isDomainBlocked(hostname)).toBe(expected);
  });
});
