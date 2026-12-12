import { dakarClock } from './dakar-time';

describe('dakarClock', () => {
  it('retourne la date et les minutes à Dakar', () => {
    expect(dakarClock(new Date('2026-12-04T14:15:00Z'))).toEqual({ date: '2026-12-04', minutes: 14 * 60 + 15 });
  });

  it('gère le passage de minuit', () => {
    expect(dakarClock(new Date('2026-12-04T23:59:00Z'))).toEqual({ date: '2026-12-04', minutes: 1439 });
    expect(dakarClock(new Date('2026-12-05T00:00:00Z'))).toEqual({ date: '2026-12-05', minutes: 0 });
  });
});
