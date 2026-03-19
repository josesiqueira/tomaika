// @ts-check
const { test, expect } = require('@playwright/test');
const { getChromeInitScript } = require('./helpers/chrome-mock');

test.describe('History Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(getChromeInitScript());
    await page.goto('/pages/history.html');
    // Wait for JS initialization - history.js updates currentStreak to "0 days"
    await page.waitForFunction(() => {
      const el = document.getElementById('currentStreak');
      return el && el.textContent === '0 days';
    }, { timeout: 5000 });
  });

  test('page title renders correctly', async ({ page }) => {
    const heading = page.locator('h1');
    await expect(heading).toContainText('TOMAIKA - Pomodoro History');
  });

  test('previous week button is present', async ({ page }) => {
    const prevBtn = page.locator('#prevWeekBtn');
    await expect(prevBtn).toBeVisible();
    await expect(prevBtn).toContainText('Previous');
  });

  test('next week button is present', async ({ page }) => {
    const nextBtn = page.locator('#nextWeekBtn');
    await expect(nextBtn).toBeVisible();
    await expect(nextBtn).toContainText('Next');
  });

  test('next week button is disabled when on current week', async ({ page }) => {
    const nextBtn = page.locator('#nextWeekBtn');
    await expect(nextBtn).toBeDisabled();
  });

  test('week label shows This Week initially', async ({ page }) => {
    const weekLabel = page.locator('#weekLabel');
    await expect(weekLabel).toHaveText('This Week');
  });

  test('current streak stat card is present', async ({ page }) => {
    const streakLabel = page.locator('.stat-label', { hasText: 'Current Streak' });
    await expect(streakLabel).toBeVisible();
  });

  test('this week stat card is present', async ({ page }) => {
    const weekLabel = page.locator('.stat-card .stat-label', { hasText: 'This Week' });
    await expect(weekLabel).toBeVisible();
  });

  test('personal best stat card is present', async ({ page }) => {
    const bestLabel = page.locator('.stat-label', { hasText: 'Personal Best' });
    await expect(bestLabel).toBeVisible();
  });

  test('total XP stat card is present', async ({ page }) => {
    const xpLabel = page.locator('.stat-label', { hasText: 'Total XP' });
    await expect(xpLabel).toBeVisible();
  });

  test('stats grid has 4 stat cards', async ({ page }) => {
    const cards = page.locator('.stats-grid .stat-card');
    await expect(cards).toHaveCount(4);
  });

  test('daily challenge card renders', async ({ page }) => {
    const dailyType = page.locator('.challenge-type', { hasText: 'Daily' });
    await expect(dailyType).toBeVisible();
  });

  test('weekly challenge card renders', async ({ page }) => {
    const weeklyType = page.locator('.challenge-type', { hasText: 'Weekly' });
    await expect(weeklyType).toBeVisible();
  });

  test('daily challenge name is populated', async ({ page }) => {
    const name = page.locator('#dailyChallengeName');
    const text = await name.textContent();
    expect(text).toBeTruthy();
    expect(text).not.toBe('Loading...');
  });

  test('weekly challenge name is populated', async ({ page }) => {
    const name = page.locator('#weeklyChallengeName');
    const text = await name.textContent();
    expect(text).toBeTruthy();
    expect(text).not.toBe('Loading...');
  });

  test('history table has correct headers', async ({ page }) => {
    const headers = page.locator('.history-table thead th');
    await expect(headers).toHaveCount(6);

    const headerTexts = await headers.allTextContents();
    expect(headerTexts[0]).toBe('Date');
    expect(headerTexts[1]).toBe('Tier');
    expect(headerTexts[2]).toContain('Poms');
    expect(headerTexts[3]).toContain('Short');
    expect(headerTexts[4]).toContain('Long');
    expect(headerTexts[5]).toBe('XP');
  });

  test('empty state is shown when no history data', async ({ page }) => {
    const emptyState = page.locator('#emptyState');
    await expect(emptyState).toBeVisible();
  });

  test('avatar displays in overview', async ({ page }) => {
    const avatar = page.locator('#avatarImage');
    await expect(avatar).toBeVisible();
    const text = await avatar.textContent();
    expect(text).toBeTruthy();
  });

  test('level number displays', async ({ page }) => {
    const levelNum = page.locator('#levelNumber');
    await expect(levelNum).toHaveText('Level 1');
  });

  test('level title displays', async ({ page }) => {
    const levelTitle = page.locator('#levelTitle');
    await expect(levelTitle).toHaveText('Hatchling');
  });

  test('current streak shows 0 days', async ({ page }) => {
    const streak = page.locator('#currentStreak');
    await expect(streak).toHaveText('0 days');
  });

  test('total XP shows 0', async ({ page }) => {
    const xp = page.locator('#totalXP');
    await expect(xp).toHaveText('0');
  });
});
