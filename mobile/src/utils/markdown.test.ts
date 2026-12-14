import { parseBlocks, parseInline } from './markdown';

describe('parseBlocks', () => {
  it('reconnaît titres, listes, citations et paragraphes', () => {
    const blocks = parseBlocks('# Titre\n\nUn texte\nsur deux lignes\n\n- un\n* deux\n\n1. premier\n2) second\n\n> citation');
    expect(blocks).toEqual([
      { kind: 'heading', level: 1, text: 'Titre' },
      { kind: 'paragraph', text: 'Un texte\nsur deux lignes' },
      { kind: 'bullet', text: 'un' },
      { kind: 'bullet', text: 'deux' },
      { kind: 'ordered', number: 1, text: 'premier' },
      { kind: 'ordered', number: 2, text: 'second' },
      { kind: 'quote', text: 'citation' },
    ]);
  });

  it('un texte en gras n’est pas pris pour une liste', () => {
    expect(parseBlocks('**Important** : lisez')).toEqual([
      { kind: 'paragraph', text: '**Important** : lisez' },
    ]);
  });

  it('laisse le HTML tel quel, comme du texte', () => {
    expect(parseBlocks('<script>alert(1)</script>')).toEqual([
      { kind: 'paragraph', text: '<script>alert(1)</script>' },
    ]);
  });
});

describe('parseInline', () => {
  it('gras et italique', () => {
    expect(parseInline('un **gras** et *italique*')).toEqual([
      { text: 'un ' },
      { text: 'gras', bold: true },
      { text: ' et ' },
      { text: 'italique', italic: true },
    ]);
  });

  it('texte sans balise', () => {
    expect(parseInline('simple')).toEqual([{ text: 'simple' }]);
  });
});
