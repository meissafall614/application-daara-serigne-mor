import { parseRange } from './range.js';

describe('parseRange', () => {
  it('plage complète', () => expect(parseRange('bytes=0-99', 1000)).toEqual({ start: 0, end: 99 }));
  it('plage ouverte', () => expect(parseRange('bytes=900-', 1000)).toEqual({ start: 900, end: 999 }));
  it('derniers octets', () => expect(parseRange('bytes=-100', 1000)).toEqual({ start: 900, end: 999 }));
  it('fin tronquée à la taille du fichier', () =>
    expect(parseRange('bytes=0-5000', 1000)).toEqual({ start: 0, end: 999 }));
  it('début hors du fichier', () => expect(parseRange('bytes=1000-', 1000)).toBe('unsatisfiable'));
  it('plage inversée ignorée', () => expect(parseRange('bytes=5-2', 1000)).toBe('ignore'));
  it('plusieurs plages ignorées', () => expect(parseRange('bytes=0-1,5-6', 1000)).toBe('ignore'));
  it('unité inconnue ignorée', () => expect(parseRange('items=0-1', 1000)).toBe('ignore'));
});
