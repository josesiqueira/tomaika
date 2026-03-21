import { resetStore, seedStore } from '../mocks/chrome.js';
import { Gamification, XP_THRESHOLDS, LEVEL_TITLES, OWL_NAMES, ENGLISH_NAMES } from '../../js/gamification.js';
import * as utils from '../../js/utils.js';

// We need to mock getTodayDate for streak tests
// so we can control what "today" is
const FAKE_TODAY = '2026-03-21';

// Helper to build a "today" storage record matching the fake date
function makeToday(pomodoros = 0) {
  return {
    date: FAKE_TODAY,
    pomodoros,
    shortBreaks: 0,
    longBreaks: 0,
    focusMinutes: 0,
  };
}

// Helper to build a default game state
function makeGame(overrides = {}) {
  return {
    totalXP: 0,
    currentLevel: 1,
    streak: { current: 0, lastActiveDate: null, best: 0 },
    personalBest: { pomodoros: 0, date: null },
    chestsOpened: 0,
    prestigeCount: 0,
    unlockedPath: 'owl',
    ...overrides,
  };
}

// ---- Pure function tests (no storage needed) ----

describe('UT-014: getLevelProgress', () => {
  it('returns 0 at 0 XP (0% into level 1)', () => {
    expect(Gamification.getLevelProgress(0)).toBe(0);
  });

  it('returns 50 at 200 XP (halfway to level 2)', () => {
    expect(Gamification.getLevelProgress(200)).toBe(50);
  });

  it('returns 0 at 400 XP (just hit level 2, 0% to level 3)', () => {
    expect(Gamification.getLevelProgress(400)).toBe(0);
  });

  it('returns 100 at max level (21000 XP)', () => {
    expect(Gamification.getLevelProgress(21000)).toBe(100);
  });
});

describe('UT-015: getLevelInfo', () => {
  it('returns correct info for 0 XP owl path', () => {
    const info = Gamification.getLevelInfo(0, 'owl');
    expect(info.level).toBe(1);
    expect(info.title).toBe('Hatchling');
    expect(info.finnishName).toBe('Varpuspöllö');
    expect(info.englishName).toBe('Eurasian Pygmy Owl');
    expect(info.progress).toBe(0);
    expect(info.isMaxLevel).toBe(false);
    expect(info.xpToNext).toBe(400);
  });

  it('returns correct info for 21000 XP corvid path', () => {
    const info = Gamification.getLevelInfo(21000, 'corvid');
    expect(info.level).toBe(8);
    expect(info.title).toBe('Kaarne');
    expect(info.isMaxLevel).toBe(true);
    expect(info.progress).toBe(100);
    expect(info.xpToNext).toBe(0);
  });
});

describe('UT-016: calculatePomodoroXP', () => {
  it('returns 10 with 0 streak days (base only)', () => {
    expect(Gamification.calculatePomodoroXP(0)).toBe(10);
  });

  it('returns 12 with 1 streak day', () => {
    expect(Gamification.calculatePomodoroXP(1)).toBe(12);
  });

  it('returns 20 with 5 streak days', () => {
    expect(Gamification.calculatePomodoroXP(5)).toBe(20);
  });

  it('returns 30 with 10 streak days', () => {
    expect(Gamification.calculatePomodoroXP(10)).toBe(30);
  });
});

describe('UT-017: getChestTier', () => {
  it('returns 1 (Bronze) for 0 XP', () => {
    expect(Gamification.getChestTier(0)).toBe(1);
  });

  it('returns 1 (Bronze) for 1999 XP', () => {
    expect(Gamification.getChestTier(1999)).toBe(1);
  });

  it('returns 2 (Silver) for 2000 XP', () => {
    expect(Gamification.getChestTier(2000)).toBe(2);
  });

  it('returns 2 (Silver) for 9999 XP', () => {
    expect(Gamification.getChestTier(9999)).toBe(2);
  });

  it('returns 3 (Gold) for 10000 XP', () => {
    expect(Gamification.getChestTier(10000)).toBe(3);
  });

  it('returns 3 (Gold) for 14999 XP', () => {
    expect(Gamification.getChestTier(14999)).toBe(3);
  });

  it('returns 4 (Obsidian) for 15000 XP', () => {
    expect(Gamification.getChestTier(15000)).toBe(4);
  });
});

// ---- Tests requiring storage mock ----

describe('UT-018: awardXP with level-up', () => {
  beforeEach(() => {
    resetStore();
    seedStore({
      game: makeGame({ totalXP: 390, currentLevel: 1 }),
    });
  });

  it('detects level-up when crossing threshold', async () => {
    const result = await Gamification.awardXP(10, 'pomodoro');
    expect(result).toEqual({
      newXP: 400,
      newLevel: 2,
      leveledUp: true,
      reachedMax: false,
      xpAwarded: 10,
    });
  });
});

describe('UT-019: awardXP without level-up', () => {
  beforeEach(() => {
    resetStore();
    seedStore({
      game: makeGame({ totalXP: 0, currentLevel: 1 }),
    });
  });

  it('returns leveledUp false when staying in same level', async () => {
    const result = await Gamification.awardXP(10, 'pomodoro');
    expect(result.newXP).toBe(10);
    expect(result.newLevel).toBe(1);
    expect(result.leveledUp).toBe(false);
  });
});

describe('UT-020: awardXP reaching max level', () => {
  beforeEach(() => {
    resetStore();
    seedStore({
      game: makeGame({ totalXP: 20990, currentLevel: 7 }),
    });
  });

  it('detects reachedMax when hitting level 8', async () => {
    const result = await Gamification.awardXP(10, 'pomodoro');
    expect(result).toEqual({
      newXP: 21000,
      newLevel: 8,
      leveledUp: true,
      reachedMax: true,
      xpAwarded: 10,
    });
  });
});

// ---- Streak tests (need to mock getTodayDate) ----

describe('UT-021: updateStreak continues from yesterday', () => {
  beforeEach(() => {
    resetStore();
    vi.spyOn(utils, 'getTodayDate').mockReturnValue(FAKE_TODAY);

    // yesterday is 2026-03-20
    seedStore({
      today: makeToday(4),
      game: makeGame({
        streak: { current: 3, lastActiveDate: '2026-03-20', best: 5 },
      }),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('increments streak.current when last active was yesterday', async () => {
    const streak = await Gamification.updateStreak();
    expect(streak.current).toBe(4);
    expect(streak.lastActiveDate).toBe(FAKE_TODAY);
  });

  it('updates best if current exceeds it', async () => {
    // Reset with best=3 so 4 will exceed it
    resetStore();
    seedStore({
      today: makeToday(4),
      game: makeGame({
        streak: { current: 3, lastActiveDate: '2026-03-20', best: 3 },
      }),
    });

    const streak = await Gamification.updateStreak();
    expect(streak.current).toBe(4);
    expect(streak.best).toBe(4);
  });
});

describe('UT-022: updateStreak breaks on gap', () => {
  beforeEach(() => {
    resetStore();
    vi.spyOn(utils, 'getTodayDate').mockReturnValue(FAKE_TODAY);

    // last active 3 days ago
    seedStore({
      today: makeToday(4),
      game: makeGame({
        streak: { current: 5, lastActiveDate: '2026-03-18', best: 10 },
      }),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('resets streak.current to 1 when gap > 1 day', async () => {
    const streak = await Gamification.updateStreak();
    expect(streak.current).toBe(1);
    expect(streak.lastActiveDate).toBe(FAKE_TODAY);
  });
});

describe('UT-023: updateStreak not enough pomodoros', () => {
  beforeEach(() => {
    resetStore();
    vi.spyOn(utils, 'getTodayDate').mockReturnValue(FAKE_TODAY);

    seedStore({
      today: makeToday(3), // less than MIN_POMODOROS (4)
      game: makeGame({
        streak: { current: 2, lastActiveDate: '2026-03-20', best: 5 },
      }),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns streak unchanged when pomodoros < 4', async () => {
    const streak = await Gamification.updateStreak();
    expect(streak.current).toBe(2);
    expect(streak.lastActiveDate).toBe('2026-03-20');
  });
});

describe('UT-024: updateStreak already updated today', () => {
  beforeEach(() => {
    resetStore();
    vi.spyOn(utils, 'getTodayDate').mockReturnValue(FAKE_TODAY);

    seedStore({
      today: makeToday(4),
      game: makeGame({
        streak: { current: 3, lastActiveDate: FAKE_TODAY, best: 5 },
      }),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns streak unchanged when already updated today', async () => {
    const streak = await Gamification.updateStreak();
    expect(streak.current).toBe(3);
    expect(streak.lastActiveDate).toBe(FAKE_TODAY);
  });
});

// ---- Personal best tests ----

describe('UT-025: checkPersonalBest new record', () => {
  beforeEach(() => {
    resetStore();
    vi.spyOn(utils, 'getTodayDate').mockReturnValue(FAKE_TODAY);

    seedStore({
      today: makeToday(6),
      game: makeGame({
        personalBest: { pomodoros: 5, date: '2026-03-10' },
      }),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns beaten true with 100 XP bonus when exceeding by exactly 1', async () => {
    const result = await Gamification.checkPersonalBest();
    expect(result).toEqual({ beaten: true, xpBonus: 100 });
  });
});

describe('UT-026: checkPersonalBest exceeds by more than 1', () => {
  beforeEach(() => {
    resetStore();
    vi.spyOn(utils, 'getTodayDate').mockReturnValue(FAKE_TODAY);

    seedStore({
      today: makeToday(8),
      game: makeGame({
        personalBest: { pomodoros: 5, date: '2026-03-10' },
      }),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns beaten false (XP only awarded on first beat)', async () => {
    const result = await Gamification.checkPersonalBest();
    expect(result).toEqual({ beaten: false, xpBonus: 0 });
  });
});

describe('UT-027: checkPersonalBest does not beat', () => {
  beforeEach(() => {
    resetStore();
    vi.spyOn(utils, 'getTodayDate').mockReturnValue(FAKE_TODAY);

    seedStore({
      today: makeToday(3),
      game: makeGame({
        personalBest: { pomodoros: 5, date: '2026-03-10' },
      }),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns beaten false when not exceeding record', async () => {
    const result = await Gamification.checkPersonalBest();
    expect(result).toEqual({ beaten: false, xpBonus: 0 });
  });
});
