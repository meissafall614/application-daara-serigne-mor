import { todayIn } from './today.js';

describe('todayIn', () => {
  it('suit le fuseau demandé', () => {
    const instant = new Date('2026-12-04T20:00:00Z');
    expect(todayIn('Africa/Dakar', instant)).toBe('2026-12-04');
    expect(todayIn('Asia/Tokyo', instant)).toBe('2026-12-05');
  });
});
