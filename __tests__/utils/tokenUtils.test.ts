import { isTokenExpired } from '../../src/utils/tokenUtils';

describe('tokenUtils', () => {
  describe('isTokenExpired', () => {
    it('returns true when expiresAt is in the past', () => {
      const past = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      expect(isTokenExpired(past)).toBe(true);
    });

    it('returns true when expiresAt is within 30-second buffer', () => {
      const nearFuture = Math.floor(Date.now() / 1000) + 15; // 15 seconds from now
      expect(isTokenExpired(nearFuture)).toBe(true);
    });

    it('returns false when token has plenty of time left', () => {
      const future = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      expect(isTokenExpired(future)).toBe(false);
    });

    it('returns false when token expires exactly at the 30-second boundary', () => {
      const boundary = Math.floor(Date.now() / 1000) + 31;
      expect(isTokenExpired(boundary)).toBe(false);
    });
  });
});
