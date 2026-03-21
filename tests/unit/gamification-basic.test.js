import '../mocks/chrome.js';
import { Gamification, XP_THRESHOLDS } from '../../js/gamification.js';

// UT-012: calculateLevel -- XP threshold boundaries
describe('Gamification.calculateLevel', () => {
  it('returns 1 for 0 XP', () => {
    expect(Gamification.calculateLevel(0)).toBe(1);
  });

  it('returns 1 for 399 XP', () => {
    expect(Gamification.calculateLevel(399)).toBe(1);
  });

  it('returns 2 for 400 XP', () => {
    expect(Gamification.calculateLevel(400)).toBe(2);
  });

  it('returns 3 for 1200 XP', () => {
    expect(Gamification.calculateLevel(1200)).toBe(3);
  });

  it('returns 4 for 3000 XP', () => {
    expect(Gamification.calculateLevel(3000)).toBe(4);
  });

  it('returns 5 for 6000 XP', () => {
    expect(Gamification.calculateLevel(6000)).toBe(5);
  });

  it('returns 6 for 10000 XP', () => {
    expect(Gamification.calculateLevel(10000)).toBe(6);
  });

  it('returns 7 for 15000 XP', () => {
    expect(Gamification.calculateLevel(15000)).toBe(7);
  });

  it('returns 8 for 21000 XP', () => {
    expect(Gamification.calculateLevel(21000)).toBe(8);
  });

  it('returns 8 for 99999 XP (beyond max)', () => {
    expect(Gamification.calculateLevel(99999)).toBe(8);
  });
});

// UT-013: getXPForNextLevel -- XP remaining
describe('Gamification.getXPForNextLevel', () => {
  it('returns 400 for 0 XP (need 400 for level 2)', () => {
    expect(Gamification.getXPForNextLevel(0)).toBe(400);
  });

  it('returns 200 for 200 XP', () => {
    expect(Gamification.getXPForNextLevel(200)).toBe(200);
  });

  it('returns 800 for 400 XP (need 1200 for level 3, have 400)', () => {
    expect(Gamification.getXPForNextLevel(400)).toBe(800);
  });

  it('returns 0 for 21000 XP (max level)', () => {
    expect(Gamification.getXPForNextLevel(21000)).toBe(0);
  });

  it('returns 0 for 25000 XP (beyond max)', () => {
    expect(Gamification.getXPForNextLevel(25000)).toBe(0);
  });
});
