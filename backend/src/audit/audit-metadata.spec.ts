import { pickAuditMetadata } from './audit-metadata.js';

describe('pickAuditMetadata', () => {
  it('garde les noms de champs et les valeurs sûres, jamais les secrets ni les textes', () => {
    const metadata = pickAuditMetadata({
      status: 'published',
      password: 'SuperSecret123',
      title: { fr: 'Texte confidentiel' },
    });

    expect(metadata?.status).toBe('published');
    expect(metadata?.fields).toEqual(['status', 'password', 'title']);
    expect(JSON.stringify(metadata)).not.toContain('SuperSecret123');
    expect(JSON.stringify(metadata)).not.toContain('Texte confidentiel');
  });

  it('conserve les codes de permissions', () => {
    expect(pickAuditMetadata({ permissions: ['brochure:create'] })?.permissions).toEqual([
      'brochure:create',
    ]);
  });

  it('retourne null sans corps exploitable', () => {
    expect(pickAuditMetadata(undefined)).toBeNull();
    expect(pickAuditMetadata({})).toBeNull();
    expect(pickAuditMetadata([1, 2])).toBeNull();
  });
});
