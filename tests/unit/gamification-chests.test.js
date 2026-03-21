import { resetStore, seedStore } from '../mocks/chrome.js';
import { Gamification } from '../../js/gamification.js';
import { DEFAULT_GAME } from '../../js/storage.js';

beforeEach(() => {
  resetStore();
});

// UT-028: checkChestEligibility -- earns chest at 4 pomodoros
describe('UT-028: checkChestEligibility earns chest at 4 pomodoros', () => {
  it('should earn a chest when pomodoroCount is 4 and no chests earned today', async () => {
    seedStore({
      pendingChest: {
        available: false,
        tier: 1,
        earnedAt: null,
        chestsEarnedToday: 0,
      },
      game: { ...DEFAULT_GAME, totalXP: 0 },
    });

    const result = await Gamification.checkChestEligibility(4);

    expect(result).toEqual({ earned: true, tier: 1 });

    // Verify pendingChest was updated in storage
    const stored = await chrome.storage.local.get('pendingChest');
    expect(stored.pendingChest.available).toBe(true);
    expect(stored.pendingChest.chestsEarnedToday).toBe(1);
  });
});

// UT-029: checkChestEligibility -- no chest at 3 pomodoros
describe('UT-029: checkChestEligibility no chest at 3', () => {
  it('should not earn a chest when pomodoroCount is 3', async () => {
    seedStore({
      pendingChest: {
        available: false,
        tier: 1,
        earnedAt: null,
        chestsEarnedToday: 0,
      },
      game: { ...DEFAULT_GAME, totalXP: 0 },
    });

    const result = await Gamification.checkChestEligibility(3);

    expect(result).toEqual({ earned: false, tier: null });
  });
});

// UT-030: checkChestEligibility -- second chest at 8 pomodoros
describe('UT-030: checkChestEligibility second chest at 8', () => {
  it('should earn a second chest at 8 pomodoros when 1 already earned', async () => {
    seedStore({
      pendingChest: {
        available: false,
        tier: 1,
        earnedAt: null,
        chestsEarnedToday: 1,
      },
      game: { ...DEFAULT_GAME, totalXP: 0 },
    });

    const result = await Gamification.checkChestEligibility(8);

    expect(result.earned).toBe(true);

    // Verify chestsEarnedToday becomes 2
    const stored = await chrome.storage.local.get('pendingChest');
    expect(stored.pendingChest.chestsEarnedToday).toBe(2);
  });
});

// UT-031: handlePrestige -- resets XP at max level
describe('UT-031: handlePrestige resets at max level', () => {
  it('should reset XP to 0, increment prestige, and unlock corvid on first prestige', async () => {
    seedStore({
      game: {
        ...DEFAULT_GAME,
        totalXP: 21000,
        currentLevel: 8,
        prestigeCount: 0,
      },
    });

    const result = await Gamification.handlePrestige();

    expect(result).toEqual({
      success: true,
      prestigeCount: 1,
      corvidUnlocked: true,
    });

    // Verify game state was reset in storage
    const stored = await chrome.storage.local.get('game');
    expect(stored.game.totalXP).toBe(0);
    expect(stored.game.currentLevel).toBe(1);
    expect(stored.game.prestigeCount).toBe(1);
    expect(stored.game.unlockedPath).toBe('both');
  });
});

// UT-032: handlePrestige -- fails below max level
describe('UT-032: handlePrestige fails below max', () => {
  it('should fail when current level is below 8', async () => {
    seedStore({
      game: {
        ...DEFAULT_GAME,
        totalXP: 6000,
        currentLevel: 5,
        prestigeCount: 0,
      },
    });

    const result = await Gamification.handlePrestige();

    expect(result.success).toBe(false);
    expect(result.message).toBe('Must reach level 8 to prestige');

    // Verify game state was NOT modified
    const stored = await chrome.storage.local.get('game');
    expect(stored.game.totalXP).toBe(6000);
    expect(stored.game.currentLevel).toBe(5);
  });
});
