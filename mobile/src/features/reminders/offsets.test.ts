import { availableOffsets } from './offsets';

const now = new Date('2026-12-10T10:00:00Z');
const at = (iso: string) => new Date(iso);

describe('availableOffsets', () => {
  it('tous les délais pour un événement lointain', () => {
    expect(availableOffsets(at('2026-12-20T10:00:00Z'), now)).toEqual([1440, 180, 60, 30]);
  });

  it('retire les délais déjà dépassés', () => {
    // dans 2 heures : plus de rappel à 1 jour ni à 3 heures
    expect(availableOffsets(at('2026-12-10T12:00:00Z'), now)).toEqual([60, 30]);
  });

  it('aucun délai pour un événement imminent', () => {
    expect(availableOffsets(at('2026-12-10T10:20:00Z'), now)).toEqual([]);
    expect(availableOffsets(at('2026-12-09T10:00:00Z'), now)).toEqual([]);
  });
});
