import { buildEmbedSource, isHttpsUrl } from './embed';

describe('buildEmbedSource', () => {
  it('accepte YouTube et Vimeo', () => {
    const youtube = buildEmbedSource('https://www.youtube.com/embed/dQw4w9WgXcQ');
    expect(youtube?.baseUrl).toBe('https://www.youtube.com/');
    expect(youtube?.html).toContain('https://www.youtube.com/embed/dQw4w9WgXcQ?playsinline=1');

    const vimeo = buildEmbedSource('https://player.vimeo.com/video/123456789');
    expect(vimeo?.baseUrl).toBe('https://vimeo.com/');
  });

  it('refuse tout le reste', () => {
    expect(buildEmbedSource(null)).toBeNull();
    expect(buildEmbedSource('http://www.youtube.com/embed/dQw4w9WgXcQ')).toBeNull();
    expect(buildEmbedSource('https://evil.example/embed/dQw4w9WgXcQ')).toBeNull();
    expect(buildEmbedSource('https://www.youtube.com/embed/dQw4w9WgXcQ"><script>')).toBeNull();
    expect(buildEmbedSource('javascript:alert(1)')).toBeNull();
  });
});

describe('isHttpsUrl', () => {
  it('n’accepte que https', () => {
    expect(isHttpsUrl('https://www.facebook.com/watch/?v=1')).toBe(true);
    expect(isHttpsUrl('http://exemple.sn')).toBe(false);
    expect(isHttpsUrl('intent://x')).toBe(false);
    expect(isHttpsUrl(null)).toBe(false);
  });
});
