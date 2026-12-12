import { formatBytes, formatDuration } from './format';

describe('formatBytes', () => {
  it('formate les octets, Ko, Mo et Go', () => {
    expect(formatBytes(512)).toBe('512 o');
    expect(formatBytes(1536)).toBe('1.5 Ko');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 Mo');
    expect(formatBytes(120 * 1024 * 1024)).toBe('120 Mo');
    expect(formatBytes(3 * 1024 ** 3)).toBe('3.0 Go');
  });
});

describe('formatDuration', () => {
  it('formate minutes et heures', () => {
    expect(formatDuration(754)).toBe('12:34');
    expect(formatDuration(3725)).toBe('1:02:05');
    expect(formatDuration(null)).toBeNull();
  });
});
