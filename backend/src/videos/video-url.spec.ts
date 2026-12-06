import { parseExternalVideoUrl } from './video-url.js';

describe('parseExternalVideoUrl', () => {
  it('accepte les liens YouTube', () => {
    const watch = parseExternalVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(watch?.embedUrl).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ');
    expect(parseExternalVideoUrl('https://youtu.be/dQw4w9WgXcQ')?.provider).toBe('youtube');
    expect(parseExternalVideoUrl('https://m.youtube.com/shorts/dQw4w9WgXcQ')?.provider).toBe('youtube');
  });

  it('accepte Vimeo et Facebook', () => {
    expect(parseExternalVideoUrl('https://vimeo.com/123456789')?.embedUrl).toBe(
      'https://player.vimeo.com/video/123456789',
    );
    expect(parseExternalVideoUrl('https://fb.watch/abc123/')?.provider).toBe('facebook');
  });

  it('refuse http, les faux domaines et les identifiants dans l’URL', () => {
    expect(parseExternalVideoUrl('http://youtu.be/dQw4w9WgXcQ')).toBeNull();
    expect(parseExternalVideoUrl('https://evil.example/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(parseExternalVideoUrl('https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(parseExternalVideoUrl('https://user:pw@youtube.com/watch?v=dQw4w9WgXcQ')).toBeNull();
  });

  it('refuse les schémas dangereux et les valeurs invalides', () => {
    expect(parseExternalVideoUrl('javascript:alert(1)')).toBeNull();
    expect(parseExternalVideoUrl('pas une url')).toBeNull();
    expect(parseExternalVideoUrl('https://www.youtube.com/watch?v=court')).toBeNull();
  });
});
