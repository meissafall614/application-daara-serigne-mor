import { EventStatus } from './enums/event.enums.js';
import { assertCoordinates, assertValidDates, computeEventStatus } from './event.rules.js';

const at = (hhmm: string) => new Date(`2026-12-20T${hhmm}:00Z`);

describe('computeEventStatus', () => {
  const start = at('10:00');
  const end = at('14:00');

  it('à venir avant le début', () => {
    expect(computeEventStatus(start, end, at('09:59'))).toBe(EventStatus.UPCOMING);
  });

  it('en cours à partir du début, jusqu’à la fin exclue', () => {
    expect(computeEventStatus(start, end, at('10:00'))).toBe(EventStatus.ONGOING);
    expect(computeEventStatus(start, end, at('13:59'))).toBe(EventStatus.ONGOING);
  });

  it('terminé à partir de la fin', () => {
    expect(computeEventStatus(start, end, at('14:00'))).toBe(EventStatus.FINISHED);
  });

  it('sans date de fin : 3 heures par défaut', () => {
    expect(computeEventStatus(start, null, at('12:59'))).toBe(EventStatus.ONGOING);
    expect(computeEventStatus(start, null, at('13:00'))).toBe(EventStatus.FINISHED);
  });
});

describe('assertValidDates', () => {
  it('refuse une fin avant ou égale au début', () => {
    expect(() => assertValidDates(at('10:00'), at('10:00'))).toThrow();
    expect(() => assertValidDates(at('10:00'), at('09:00'))).toThrow();
  });

  it('refuse plus de 30 jours', () => {
    expect(() => assertValidDates(at('10:00'), new Date('2027-02-20T10:00:00Z'))).toThrow('30 jours');
  });

  it('accepte une fin absente ou valide', () => {
    expect(() => assertValidDates(at('10:00'), null)).not.toThrow();
    expect(() => assertValidDates(at('10:00'), at('18:00'))).not.toThrow();
  });
});

describe('assertCoordinates', () => {
  it('exige les deux coordonnées ou aucune', () => {
    expect(() => assertCoordinates(14.7, null)).toThrow();
    expect(() => assertCoordinates(null, -17.4)).toThrow();
    expect(() => assertCoordinates(14.7, -17.4)).not.toThrow();
    expect(() => assertCoordinates(null, null)).not.toThrow();
  });
});
