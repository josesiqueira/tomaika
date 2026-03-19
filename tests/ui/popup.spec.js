// @ts-check
const { test, expect } = require('@playwright/test');
const { getChromeInitScript } = require('./helpers/chrome-mock');

test.describe('Popup Page', () => {
  test.beforeEach(async ({ page }) => {
    // Inject Chrome API mocks before page load
    await page.addInitScript(getChromeInitScript());
    await page.goto('/popup/popup.html');
    // Wait for the module script to execute and the UI to be updated by JS
    await page.waitForFunction(() => {
      const el = document.getElementById('challengeName');
      return el && el.textContent !== 'Loading...';
    }, { timeout: 5000 });
  });

  test('timer shows 25:00 in initial idle state', async ({ page }) => {
    const timerDisplay = page.locator('#timerDisplay');
    await expect(timerDisplay).toHaveText('25:00');
  });

  test('timer type label shows Focus', async ({ page }) => {
    const timerType = page.locator('#timerType');
    await expect(timerType).toHaveText('Focus');
  });

  test('start button is visible in idle state', async ({ page }) => {
    const startBtn = page.locator('#startBtn');
    await expect(startBtn).toBeVisible();
    await expect(startBtn).toHaveText('Start Focus');
  });

  test('pause button is hidden in idle state', async ({ page }) => {
    const pauseBtn = page.locator('#pauseBtn');
    await expect(pauseBtn).toBeHidden();
  });

  test('resume button is hidden in idle state', async ({ page }) => {
    const resumeBtn = page.locator('#resumeBtn');
    await expect(resumeBtn).toBeHidden();
  });

  test('stop button is hidden in idle state', async ({ page }) => {
    const stopBtn = page.locator('#stopBtn');
    await expect(stopBtn).toBeHidden();
  });

  test('skip button is hidden in idle state', async ({ page }) => {
    const skipBtn = page.locator('#skipBtn');
    await expect(skipBtn).toBeHidden();
  });

  test('avatar shows an emoji', async ({ page }) => {
    const avatar = page.locator('#avatarEmoji');
    const text = await avatar.textContent();
    expect(text).toBeTruthy();
    // Level 1, owl path, index 0 => chick emoji
    expect(text.length).toBeGreaterThan(0);
  });

  test('level badge shows Lv.1 Hatchling', async ({ page }) => {
    const levelBadge = page.locator('#levelBadge');
    await expect(levelBadge).toHaveText('Lv.1 Hatchling');
  });

  test('today pomodoros stat shows 0', async ({ page }) => {
    const todayPomodoros = page.locator('#todayPomodoros');
    await expect(todayPomodoros).toHaveText('0');
  });

  test('streak stat shows 0', async ({ page }) => {
    const streak = page.locator('#streakDays');
    await expect(streak).toHaveText('0');
  });

  test('personal best stat shows 0', async ({ page }) => {
    const best = page.locator('#personalBest');
    await expect(best).toHaveText('0');
  });

  test('challenge section shows challenge name', async ({ page }) => {
    const challengeName = page.locator('#challengeName');
    await expect(challengeName).toHaveText('Complete 4 pomodoros');
  });

  test('challenge progress shows 0/4', async ({ page }) => {
    const progressText = page.locator('#challengeProgressText');
    await expect(progressText).toHaveText('0/4');
  });

  test('chest section is hidden when no chest available', async ({ page }) => {
    const chestSection = page.locator('#chestSection');
    await expect(chestSection).toBeHidden();
  });

  test('modal is hidden initially', async ({ page }) => {
    const modal = page.locator('#chestModal');
    await expect(modal).toBeHidden();
  });

  test('history navigation button is present', async ({ page }) => {
    const historyBtn = page.locator('#historyBtn');
    await expect(historyBtn).toBeVisible();
    await expect(historyBtn).toContainText('History');
  });

  test('collection navigation button is present', async ({ page }) => {
    const collectionBtn = page.locator('#collectionBtn');
    await expect(collectionBtn).toBeVisible();
    await expect(collectionBtn).toContainText('Collection');
  });

  test('settings navigation button is present', async ({ page }) => {
    const settingsBtn = page.locator('#settingsBtn');
    await expect(settingsBtn).toBeVisible();
    await expect(settingsBtn).toContainText('Settings');
  });

  test('XP bar exists and starts at 0%', async ({ page }) => {
    const xpBar = page.locator('#xpBar');
    await expect(xpBar).toBeAttached();
    const width = await xpBar.evaluate(el => el.style.width);
    expect(width).toBe('0%');
  });

  test('XP text shows 0%', async ({ page }) => {
    const xpText = page.locator('#xpText');
    await expect(xpText).toHaveText('0%');
  });

  test('start button has btn-primary class in focus mode', async ({ page }) => {
    const startBtn = page.locator('#startBtn');
    await expect(startBtn).toHaveClass(/btn-primary/);
  });
});
