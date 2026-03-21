// @ts-check
const { test, expect } = require('@playwright/test');
const { getChromeInitScript } = require('./helpers/chrome-mock');

// ---------------------------------------------------------------------------
// Helper: navigate to popup with default chrome mock and wait for JS init
// ---------------------------------------------------------------------------
async function gotoPopupWithMock(page, fullStateOverrides = {}) {
  await page.addInitScript(getChromeInitScript({}, fullStateOverrides));
  await page.goto('/popup/popup.html');
  await page.waitForFunction(() => {
    const el = document.getElementById('challengeName');
    return el && el.textContent !== 'Loading...';
  }, { timeout: 5000 });
}

// ===========================================================================
// Static DOM tests (E2E-001 through E2E-003)
// These test the raw HTML without JS initialization.
// ===========================================================================

test.describe('Static DOM tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate without any chrome mock -- JS will error but HTML renders
    await page.goto('/popup/popup.html');
    // Give the browser a moment to parse HTML
    await page.waitForSelector('#timerDisplay');
  });

  // -------------------------------------------------------------------------
  // E2E-001: Popup renders all sections
  // -------------------------------------------------------------------------
  test('E2E-001: Popup renders all sections', async ({ page }) => {
    // Header with avatar and level badge
    await expect(page.locator('#avatarEmoji')).toBeVisible();
    await expect(page.locator('#levelBadge')).toBeVisible();

    // Timer section
    await expect(page.locator('#timerDisplay')).toBeVisible();
    await expect(page.locator('#timerDisplay')).toHaveText('25:00');

    // Start button
    await expect(page.locator('#startBtn')).toBeVisible();
    await expect(page.locator('#startBtn')).toHaveText('Start Focus');

    // Stats section has 3 stat items
    const statItems = page.locator('.stat-item');
    await expect(statItems).toHaveCount(3);

    // Challenge section visible
    await expect(page.locator('.challenge-section')).toBeVisible();

    // Navigation has 3 buttons
    const navButtons = page.locator('.nav-btn');
    await expect(navButtons).toHaveCount(3);

    // Chest section is hidden
    await expect(page.locator('#chestSection')).toHaveClass(/hidden/);

    // Both modals are hidden
    await expect(page.locator('#completeModal')).toHaveClass(/hidden/);
    await expect(page.locator('#chestModal')).toHaveClass(/hidden/);
  });

  // -------------------------------------------------------------------------
  // E2E-002: Timer buttons -- idle state visibility
  // -------------------------------------------------------------------------
  test('E2E-002: Timer buttons idle state visibility', async ({ page }) => {
    await expect(page.locator('#startBtn')).not.toHaveClass(/hidden/);
    await expect(page.locator('#pauseBtn')).toHaveClass(/hidden/);
    await expect(page.locator('#resumeBtn')).toHaveClass(/hidden/);
    await expect(page.locator('#stopBtn')).toHaveClass(/hidden/);
    await expect(page.locator('#skipBtn')).toHaveClass(/hidden/);
  });

  // -------------------------------------------------------------------------
  // E2E-003: Timer display shows correct initial value
  // -------------------------------------------------------------------------
  test('E2E-003: Timer display shows correct initial value', async ({ page }) => {
    await expect(page.locator('#timerDisplay')).toHaveText('25:00');
    await expect(page.locator('#timerType')).toHaveText('Focus');
  });
});

// ===========================================================================
// Mocked-init tests (E2E-004 through E2E-014)
// These inject a chrome mock before navigation so popup.js fully initializes.
// ===========================================================================

test.describe('Mocked-init tests', () => {

  // -------------------------------------------------------------------------
  // E2E-004: Popup initializes with mocked Chrome APIs -- idle focus state
  // -------------------------------------------------------------------------
  test('E2E-004: Popup initializes with mocked Chrome APIs -- idle focus state', async ({ page }) => {
    await gotoPopupWithMock(page);

    await expect(page.locator('#timerDisplay')).toHaveText('25:00');
    await expect(page.locator('#startBtn')).toBeVisible();
    await expect(page.locator('#startBtn')).toHaveText('Start Focus');
    await expect(page.locator('#todayPomodoros')).toHaveText('0');
    await expect(page.locator('#streakDays')).toHaveText('0');
    await expect(page.locator('#levelBadge')).toContainText('Lv.1');
  });

  // -------------------------------------------------------------------------
  // E2E-005: Popup renders running focus state
  // -------------------------------------------------------------------------
  test('E2E-005: Popup renders running focus state', async ({ page }) => {
    await gotoPopupWithMock(page, {
      timerState: {
        state: 'focus',
        timerType: 'focus',
        timeRemaining: 900,
        endTime: null,
      },
    });

    await expect(page.locator('#timerDisplay')).toHaveText('15:00');
    await expect(page.locator('#pauseBtn')).toBeVisible();
    await expect(page.locator('#stopBtn')).toBeVisible();
    await expect(page.locator('#startBtn')).toBeHidden();
    await expect(page.locator('#skipBtn')).toBeHidden();

    const bodyClasses = await page.locator('body').getAttribute('class');
    expect(bodyClasses).toContain('state-focus');
  });

  // -------------------------------------------------------------------------
  // E2E-006: Popup renders running break state with skip button
  // -------------------------------------------------------------------------
  test('E2E-006: Popup renders running break state with skip button', async ({ page }) => {
    await gotoPopupWithMock(page, {
      timerState: {
        state: 'short_break',
        timerType: 'short_break',
        timeRemaining: 300,
        endTime: null,
      },
    });

    await expect(page.locator('#timerType')).toHaveText('Short Break');
    await expect(page.locator('#pauseBtn')).toBeVisible();
    await expect(page.locator('#stopBtn')).toBeVisible();
    await expect(page.locator('#skipBtn')).toBeVisible();

    const bodyClasses = await page.locator('body').getAttribute('class');
    expect(bodyClasses).toContain('state-short-break');
  });

  // -------------------------------------------------------------------------
  // E2E-007: Popup renders paused state
  // -------------------------------------------------------------------------
  test('E2E-007: Popup renders paused state', async ({ page }) => {
    await gotoPopupWithMock(page, {
      timerState: {
        state: 'paused',
        timerType: 'focus',
        timeRemaining: 600,
        endTime: null,
      },
    });

    await expect(page.locator('#resumeBtn')).toBeVisible();
    await expect(page.locator('#stopBtn')).toBeVisible();
    await expect(page.locator('#pauseBtn')).toBeHidden();
    await expect(page.locator('#startBtn')).toBeHidden();

    const bodyClasses = await page.locator('body').getAttribute('class');
    expect(bodyClasses).toContain('state-paused');
  });

  // -------------------------------------------------------------------------
  // E2E-008: Start button text varies by timer type
  // -------------------------------------------------------------------------
  test('E2E-008: Start button text -- short break', async ({ page }) => {
    await gotoPopupWithMock(page, {
      timerState: {
        state: 'idle',
        timerType: 'short_break',
        timeRemaining: 300,
        endTime: null,
      },
    });

    await expect(page.locator('#startBtn')).toHaveText('Start Break');
    await expect(page.locator('#startBtn')).toHaveClass(/btn-success/);
  });

  test('E2E-008: Start button text -- long break', async ({ page }) => {
    await gotoPopupWithMock(page, {
      timerState: {
        state: 'idle',
        timerType: 'long_break',
        timeRemaining: 900,
        endTime: null,
      },
    });

    await expect(page.locator('#startBtn')).toHaveText('Start Long Break');
    await expect(page.locator('#startBtn')).toHaveClass(/btn-info/);
  });

  // -------------------------------------------------------------------------
  // E2E-009: Stats section displays today's data
  // -------------------------------------------------------------------------
  test('E2E-009: Stats section displays today\'s data', async ({ page }) => {
    await gotoPopupWithMock(page, {
      today: {
        date: '2026-03-21',
        pomodoros: 5,
        shortBreaks: 2,
        longBreaks: 0,
        focusMinutes: 125,
      },
      game: {
        totalXP: 0,
        currentLevel: 1,
        streak: { current: 3, best: 5, lastActiveDate: '2026-03-21' },
        personalBest: { pomodoros: 8, date: '2026-03-15' },
        chestsOpened: 0,
        prestigeCount: 0,
        unlockedPath: 'owl',
      },
    });

    await expect(page.locator('#todayPomodoros')).toHaveText('5');
    await expect(page.locator('#streakDays')).toHaveText('3');
    await expect(page.locator('#personalBest')).toHaveText('8');
  });

  // -------------------------------------------------------------------------
  // E2E-010: Challenge progress bar renders correctly
  // -------------------------------------------------------------------------
  test('E2E-010: Challenge progress bar renders correctly', async ({ page }) => {
    await gotoPopupWithMock(page, {
      dailyChallenge: {
        name: 'Sprinter',
        progress: 3,
        target: 6,
        completed: false,
        xpReward: 50,
      },
    });

    await expect(page.locator('#challengeName')).toHaveText('Sprinter');
    await expect(page.locator('#challengeProgressText')).toHaveText('3/6');

    const barWidth = await page.locator('#challengeProgressBar').evaluate(
      (el) => el.style.width
    );
    expect(barWidth).toBe('50%');
  });

  // -------------------------------------------------------------------------
  // E2E-011: Chest section appears when chest is available
  // -------------------------------------------------------------------------
  test('E2E-011: Chest section appears when chest is available', async ({ page }) => {
    await gotoPopupWithMock(page, {
      pendingChest: {
        available: true,
        tier: 2,
        earnedAt: '2026-03-21T10:00:00Z',
        chestsEarnedToday: 1,
      },
    });

    await expect(page.locator('#chestSection')).not.toHaveClass(/hidden/);
    await expect(page.locator('#chestText')).toContainText('Silver');
    await expect(page.locator('#openChestBtn')).toBeVisible();
  });

  // -------------------------------------------------------------------------
  // E2E-012: Chest modal opens on button click
  // -------------------------------------------------------------------------
  test('E2E-012: Chest modal opens on button click', async ({ page }) => {
    await gotoPopupWithMock(page, {
      pendingChest: {
        available: true,
        tier: 3,
        earnedAt: '2026-03-21T10:00:00Z',
        chestsEarnedToday: 1,
      },
    });

    await page.locator('#openChestBtn').click();

    await expect(page.locator('#chestModal')).not.toHaveClass(/hidden/);
    await expect(page.locator('#modalTitle')).toContainText('GOLD');
    await expect(page.locator('#modalBody')).toBeVisible();
    await expect(page.locator('#modalReward')).toHaveClass(/hidden/);
  });

  // -------------------------------------------------------------------------
  // E2E-013: Completion modal renders for focus complete
  // -------------------------------------------------------------------------
  test('E2E-013: Completion modal renders for focus complete', async ({ page }) => {
    await gotoPopupWithMock(page, {
      session: {
        state: 'idle',
        currentPomodoro: 1,
        completedType: 'focus',
      },
      timerState: {
        state: 'idle',
        timerType: 'short_break',
        timeRemaining: 300,
        endTime: null,
      },
    });

    await expect(page.locator('#completeModal')).not.toHaveClass(/hidden/);
    await expect(page.locator('#completeTitle')).toHaveText('Focus Complete!');
    await expect(page.locator('#completeMessage')).toContainText('break');
    await expect(page.locator('#completeActionBtn')).toHaveText('Start Break');
    await expect(page.locator('#completeActionBtn')).toHaveClass(/btn-success/);
  });

  // -------------------------------------------------------------------------
  // E2E-014: XP bar and level display
  // -------------------------------------------------------------------------
  test('E2E-014: XP bar and level display', async ({ page }) => {
    await gotoPopupWithMock(page, {
      game: {
        totalXP: 200,
        currentLevel: 1,
        streak: { current: 0, best: 0, lastActiveDate: null },
        personalBest: { pomodoros: 0, date: null },
        chestsOpened: 0,
        prestigeCount: 0,
        unlockedPath: 'owl',
      },
      settings: {
        focusDuration: 1500,
        shortBreakDuration: 300,
        longBreakDuration: 900,
        longBreakInterval: 4,
        autoStartBreaks: true,
        autoStartFocus: false,
        notificationSound: 'bell',
        desktopNotifications: true,
        badgeDisplay: 'minutes',
        selectedPath: 'owl',
      },
    });

    await expect(page.locator('#levelBadge')).toContainText('Lv.1');
    await expect(page.locator('#levelBadge')).toContainText('Hatchling');

    const barWidth = await page.locator('#xpBar').evaluate(
      (el) => el.style.width
    );
    expect(barWidth).toBe('50%');

    await expect(page.locator('#xpText')).toHaveText('50%');

    const avatarText = await page.locator('#avatarEmoji').textContent();
    expect(avatarText.length).toBeGreaterThan(0);
  });
});
