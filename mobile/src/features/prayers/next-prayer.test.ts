import type { PrayerTimeItem } from '@/types/api';
import { computeNextPrayer } from './next-prayer';

const times: PrayerTimeItem[] = [
  { prayer: 'fajar', time: '06:07' },
  { prayer: 'sobha', time: '06:22' },
  { prayer: 'tisbar', time: '14:15' },
  { prayer: 'takoussane', time: '16:45' },
  { prayer: 'timis', time: '18:46' },
  { prayer: 'gue', time: '19:46' },
];

const clock = (hhmm: string, date = '2026-12-04') => ({
  date,
  minutes: Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5)),
});

describe('computeNextPrayer', () => {
  it('avant la première prière', () => {
    const info = computeNextPrayer(times, '2026-12-10', clock('00:00'));
    expect(info.next?.prayer).toBe('fajar');
    expect(info.minutesUntil).toBe(6 * 60 + 7);
    expect(info.passed.size).toBe(0);
  });

  it('à l’heure exacte, la prière est considérée passée', () => {
    const info = computeNextPrayer(times, '2026-12-10', clock('14:15'));
    expect(info.next?.prayer).toBe('takoussane');
    expect(info.minutesUntil).toBe(150);
    expect(info.passed.has('tisbar')).toBe(true);
  });

  it('entre deux prières', () => {
    const info = computeNextPrayer(times, '2026-12-10', clock('12:00'));
    expect(info.next).toEqual({ prayer: 'tisbar', time: '14:15', tomorrow: false });
    expect(info.minutesUntil).toBe(135);
  });

  it('après la dernière prière : Fajar de demain si le calendrier couvre demain', () => {
    const info = computeNextPrayer(times, '2026-12-10', clock('20:00'));
    expect(info.next).toEqual({ prayer: 'fajar', time: '06:07', tomorrow: true });
    expect(info.minutesUntil).toBe(24 * 60 - 20 * 60 + 6 * 60 + 7);
    expect(info.passed.size).toBe(6);
  });

  it('dernier jour du calendrier : aucune prochaine prière inventée', () => {
    const info = computeNextPrayer(times, '2026-12-04', clock('20:00'));
    expect(info.next).toBeNull();
    expect(info.scheduleEndsToday).toBe(true);
  });

  it('calendrier dépassé : expiré', () => {
    const info = computeNextPrayer(times, '2026-12-03', clock('08:00'));
    expect(info.expired).toBe(true);
    expect(info.next).toBeNull();
  });
});
