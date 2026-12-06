import { MediaKind } from './enums/media.enums.js';
import { detectFileType } from './file-type.js';

describe('detectFileType', () => {
  it('reconnaît un PDF', () => {
    expect(detectFileType(Buffer.from('%PDF-1.7\n...'))?.kind).toBe(MediaKind.PDF);
  });

  it('reconnaît JPEG, PNG et WebP', () => {
    expect(detectFileType(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))?.mime).toBe('image/jpeg');
    expect(
      detectFileType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))?.mime,
    ).toBe('image/png');
    expect(detectFileType(Buffer.from('RIFF\0\0\0\0WEBPVP8 '))?.mime).toBe('image/webp');
  });

  it('reconnaît MP4 et WebM', () => {
    expect(detectFileType(Buffer.from('\0\0\0\x18ftypisom\0\0\x02\0'))?.mime).toBe('video/mp4');
    expect(detectFileType(Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x01]))?.mime).toBe('video/webm');
  });

  it('refuse une image HEIC (signature ftyp, marque non vidéo)', () => {
    expect(detectFileType(Buffer.from('\0\0\0\x18ftypheic\0\0\0\0'))).toBeNull();
  });

  it('refuse le texte, le HTML et le SVG, même renommés', () => {
    expect(detectFileType(Buffer.from('<html><script>alert(1)</script>'))).toBeNull();
    expect(detectFileType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'))).toBeNull();
    expect(detectFileType(Buffer.from('bonjour'))).toBeNull();
  });
});
