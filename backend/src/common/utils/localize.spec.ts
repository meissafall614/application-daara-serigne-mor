import { pickLocalized } from './localize.js';

describe('pickLocalized', () => {
  const text = { fr: 'Bonjour', ar: 'مرحبا' };

  it('retourne la langue demandée', () => expect(pickLocalized(text, 'ar')).toBe('مرحبا'));
  it('repli sur le français', () => expect(pickLocalized(text, 'wo')).toBe('Bonjour'));
  it('gère un texte absent', () => expect(pickLocalized(null, 'fr')).toBe(''));
});
