import { PrayerName as P } from './enums/prayer-name.enum.js';
import { assertValidPeriod, normalizeTimes } from './prayer-schedule.rules.js';

const valid = [
  { prayer: P.GUE, time: '19:46' },
  { prayer: P.FAJAR, time: '06:07' },
  { prayer: P.TISBAR, time: '14:15' },
  { prayer: P.SOBHA, time: '06:22' },
  { prayer: P.TIMIS, time: '18:46' },
  { prayer: P.TAKOUSSANE, time: '16:45' },
];

describe('normalizeTimes', () => {
  it('trie dans l’ordre de la journée', () => {
    expect(normalizeTimes(valid).map((t) => t.prayer)).toEqual([
      P.FAJAR,
      P.SOBHA,
      P.TISBAR,
      P.TAKOUSSANE,
      P.TIMIS,
      P.GUE,
    ]);
  });

  it('refuse un horaire manquant', () => {
    expect(() => normalizeTimes(valid.slice(1))).toThrow('manquants');
  });

  it('refuse un doublon', () => {
    expect(() => normalizeTimes([...valid, { prayer: P.FAJAR, time: '05:00' }])).toThrow('double');
  });

  it('refuse des horaires hors ordre chronologique', () => {
    const wrong = valid.map((t) => (t.prayer === P.TISBAR ? { ...t, time: '23:00' } : t));
    expect(() => normalizeTimes(wrong)).toThrow('ordre de la journée');
  });
});

describe('assertValidPeriod', () => {
  it('accepte une semaine', () => {
    expect(() => assertValidPeriod('2026-12-04', '2026-12-10')).not.toThrow();
  });

  it('accepte un seul jour', () => {
    expect(() => assertValidPeriod('2026-12-04', '2026-12-04')).not.toThrow();
  });

  it('refuse fin avant début', () => {
    expect(() => assertValidPeriod('2026-12-10', '2026-12-04')).toThrow();
  });

  it('refuse plus de 366 jours', () => {
    expect(() => assertValidPeriod('2026-01-01', '2027-06-01')).toThrow('366');
  });
});
