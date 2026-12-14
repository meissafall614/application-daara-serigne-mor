import type { PrayerTimeItem } from '@/types/api';
import { buildPrayerReminderPlan } from './reminders-plan';

const times: PrayerTimeItem[] = [
  { prayer: 'fajar', time: '06:07' },
  { prayer: 'sobha', time: '06:22' },
  { prayer: 'tisbar', time: '14:15' },
  { prayer: 'takoussane', time: '16:45' },
  { prayer: 'timis', time: '18:46' },
  { prayer: 'gue', time: '19:46' },
];

const schedule = { startDate: '2026-12-01', endDate: '2026-12-10', times };

describe('buildPrayerReminderPlan', () => {
  it('rien si le rappel est désactivé', () => {
    expect(buildPrayerReminderPlan([schedule], 0, new Date('2026-12-04T10:00:00Z'))).toEqual([]);
  });

  it('retire le délai choisi et ignore les prières passées', () => {
    const plan = buildPrayerReminderPlan([schedule], 10, new Date('2026-12-04T14:00:00Z'));
    expect(plan[0].id).toBe('prayer-2026-12-04-tisbar');
    expect(plan[0].fireAt.toISOString()).toBe('2026-12-04T14:05:00.000Z');
    expect(plan.some((item) => item.id === 'prayer-2026-12-04-fajar')).toBe(false);
  });

  it('ignore un rappel qui tomberait dans moins de 30 secondes', () => {
    const plan = buildPrayerReminderPlan([schedule], 10, new Date('2026-12-04T14:04:45Z'));
    expect(plan[0].id).toBe('prayer-2026-12-04-takoussane');
  });

  it('s’arrête à la fin du calendrier', () => {
    const plan = buildPrayerReminderPlan([schedule], 5, new Date('2026-12-09T20:00:00Z'));
    const days = new Set(plan.map((item) => item.id.slice(7, 17)));
    expect([...days]).toEqual(['2026-12-10']);
  });

  it('enchaîne deux calendriers consécutifs', () => {
    const next = { startDate: '2026-12-11', endDate: '2026-12-20', times: times.map((t) => ({ ...t, time: '07:00' })) };
    const plan = buildPrayerReminderPlan([schedule, next], 5, new Date('2026-12-10T20:00:00Z'));
    expect(plan[0].id).toBe('prayer-2026-12-11-fajar');
    expect(plan[0].fireAt.toISOString()).toBe('2026-12-11T06:55:00.000Z');
  });

  it('plafonne le nombre de rappels', () => {
    const long = { startDate: '2026-12-01', endDate: '2026-12-31', times };
    expect(buildPrayerReminderPlan([long], 5, new Date('2026-12-04T00:00:00Z'))).toHaveLength(40);
  });

  it('aucun rappel sans calendrier publié', () => {
    expect(buildPrayerReminderPlan([], 10, new Date('2026-12-04T10:00:00Z'))).toEqual([]);
  });
});
