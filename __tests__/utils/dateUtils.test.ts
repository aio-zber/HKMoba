import { formatElapsedSeconds, secondsBetween } from '../../src/utils/dateUtils';

describe('dateUtils', () => {
  describe('formatElapsedSeconds', () => {
    it('formats seconds-only correctly', () => {
      expect(formatElapsedSeconds(45)).toBe('00:45');
    });

    it('formats minutes and seconds correctly', () => {
      expect(formatElapsedSeconds(125)).toBe('02:05');
    });

    it('formats hours, minutes, seconds correctly', () => {
      expect(formatElapsedSeconds(3661)).toBe('01:01:01');
    });

    it('pads single digit minutes and seconds', () => {
      expect(formatElapsedSeconds(61)).toBe('01:01');
    });

    it('handles zero', () => {
      expect(formatElapsedSeconds(0)).toBe('00:00');
    });
  });

  describe('secondsBetween', () => {
    it('returns 0 for future start date', () => {
      const future = new Date(Date.now() + 10000).toISOString();
      expect(secondsBetween(future)).toBe(0);
    });

    it('returns positive seconds for a past start', () => {
      const past = new Date(Date.now() - 5000).toISOString();
      expect(secondsBetween(past)).toBeGreaterThanOrEqual(4);
    });

    it('calculates seconds between two ISO strings', () => {
      const start = new Date(0).toISOString();
      const end = new Date(10000).toISOString();
      expect(secondsBetween(start, end)).toBe(10);
    });
  });
});
