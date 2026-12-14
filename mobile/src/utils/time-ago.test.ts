import type { TFunction } from 'i18next';
import { formatTimeAgo } from './time-ago';

const t = ((key: string, options?: { count?: number }) =>
  options?.count !== undefined ? `${key}:${options.count}` : key) as unknown as TFunction;

const now = new Date('2026-12-10T12:00:00Z');
const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();

describe('formatTimeAgo', () => {
  it('à l’instant, minutes, heures, hier', () => {
    expect(formatTimeAgo(ago(20_000), t, 'fr', now)).toBe('time.now');
    expect(formatTimeAgo(ago(5 * 60_000), t, 'fr', now)).toBe('time.minutes:5');
    expect(formatTimeAgo(ago(3 * 3_600_000), t, 'fr', now)).toBe('time.hours:3');
    expect(formatTimeAgo(ago(30 * 3_600_000), t, 'fr', now)).toBe('time.yesterday');
  });

  it('au-delà de deux jours : une date', () => {
    expect(formatTimeAgo(ago(5 * 86_400_000), t, 'fr', now)).toMatch(/2026/);
  });
});
