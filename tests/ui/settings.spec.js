// @ts-check
const { test, expect } = require('@playwright/test');
const { getChromeInitScript } = require('./helpers/chrome-mock');

test.describe('Settings Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(getChromeInitScript());
    await page.goto('/pages/settings.html');
    // Wait for JS initialization - settings.js loads settings and sets values
    await page.waitForFunction(() => {
      const el = document.getElementById('focusDuration');
      return el && el.value === '25';
    }, { timeout: 5000 });
  });

  test('page title renders correctly', async ({ page }) => {
    const heading = page.locator('h1');
    await expect(heading).toContainText('TOMAIKA - Settings');
  });

  test('focus duration input has default value of 25', async ({ page }) => {
    const input = page.locator('#focusDuration');
    await expect(input).toHaveValue('25');
  });

  test('short break input has default value of 5', async ({ page }) => {
    const input = page.locator('#shortBreakDuration');
    await expect(input).toHaveValue('5');
  });

  test('long break input has default value of 15', async ({ page }) => {
    const input = page.locator('#longBreakDuration');
    await expect(input).toHaveValue('15');
  });

  test('long break interval input has default value of 4', async ({ page }) => {
    const input = page.locator('#longBreakInterval');
    await expect(input).toHaveValue('4');
  });

  test('auto-start breaks checkbox is checked', async ({ page }) => {
    const checkbox = page.locator('#autoStartBreaks');
    await expect(checkbox).toBeChecked();
  });

  test('auto-start focus checkbox is unchecked', async ({ page }) => {
    const checkbox = page.locator('#autoStartFocus');
    await expect(checkbox).not.toBeChecked();
  });

  test('desktop notifications checkbox is checked', async ({ page }) => {
    const checkbox = page.locator('#desktopNotifications');
    await expect(checkbox).toBeChecked();
  });

  test('notification sound select has correct options', async ({ page }) => {
    const select = page.locator('#notificationSound');
    await expect(select).toBeVisible();

    const options = page.locator('#notificationSound option');
    await expect(options).toHaveCount(4);

    const values = await options.evaluateAll(opts =>
      opts.map(o => o.value)
    );
    expect(values).toContain('bell');
    expect(values).toContain('chime');
    expect(values).toContain('ding');
    expect(values).toContain('none');
  });

  test('notification sound select defaults to bell', async ({ page }) => {
    const select = page.locator('#notificationSound');
    await expect(select).toHaveValue('bell');
  });

  test('badge display select has correct options', async ({ page }) => {
    const select = page.locator('#badgeDisplay');
    await expect(select).toBeVisible();

    const options = page.locator('#badgeDisplay option');
    await expect(options).toHaveCount(2);

    const values = await options.evaluateAll(opts =>
      opts.map(o => o.value)
    );
    expect(values).toContain('minutes');
    expect(values).toContain('today_count');
  });

  test('badge display select defaults to minutes', async ({ page }) => {
    const select = page.locator('#badgeDisplay');
    await expect(select).toHaveValue('minutes');
  });

  test('avatar path select has owl option', async ({ page }) => {
    const select = page.locator('#selectedPath');
    await expect(select).toBeVisible();
    await expect(select).toHaveValue('owl');
  });

  test('avatar path select has corvid option (disabled)', async ({ page }) => {
    const corvidOption = page.locator('#selectedPath option[value="corvid"]');
    await expect(corvidOption).toBeAttached();
    const disabled = await corvidOption.evaluate(el => el.disabled);
    expect(disabled).toBe(true);
  });

  test('export button is present', async ({ page }) => {
    const exportBtn = page.locator('#exportBtn');
    await expect(exportBtn).toBeVisible();
    await expect(exportBtn).toHaveText('Export Data');
  });

  test('import button is present', async ({ page }) => {
    const importBtn = page.locator('#importBtn');
    await expect(importBtn).toBeVisible();
    await expect(importBtn).toHaveText('Import Data');
  });

  test('reset button is present', async ({ page }) => {
    const resetBtn = page.locator('#resetBtn');
    await expect(resetBtn).toBeVisible();
    await expect(resetBtn).toHaveText('Reset All');
  });

  test('reset button has danger styling', async ({ page }) => {
    const resetBtn = page.locator('#resetBtn');
    await expect(resetBtn).toHaveClass(/btn-danger/);
  });

  test('reset modal is hidden initially', async ({ page }) => {
    const resetModal = page.locator('#resetModal');
    await expect(resetModal).toBeHidden();
  });

  test('clicking reset button shows reset modal', async ({ page }) => {
    const resetBtn = page.locator('#resetBtn');
    await resetBtn.click();

    const resetModal = page.locator('#resetModal');
    await expect(resetModal).toBeVisible();
  });

  test('reset modal has cancel and confirm buttons', async ({ page }) => {
    const resetBtn = page.locator('#resetBtn');
    await resetBtn.click();

    const cancelBtn = page.locator('#cancelResetBtn');
    await expect(cancelBtn).toBeVisible();
    await expect(cancelBtn).toHaveText('Cancel');

    const confirmBtn = page.locator('#confirmResetBtn');
    await expect(confirmBtn).toBeVisible();
    await expect(confirmBtn).toHaveText('Reset Everything');
  });

  test('cancel button hides reset modal', async ({ page }) => {
    // Open modal
    await page.locator('#resetBtn').click();
    const modal = page.locator('#resetModal');
    await expect(modal).toBeVisible();

    // Cancel
    await page.locator('#cancelResetBtn').click();
    await expect(modal).toBeHidden();
  });

  test('reset modal warns about data loss', async ({ page }) => {
    await page.locator('#resetBtn').click();

    const modalContent = page.locator('#resetModal .modal-content');
    await expect(modalContent).toContainText('This action cannot be undone');
  });

  test('about section shows version', async ({ page }) => {
    const aboutText = page.locator('.about-text');
    await expect(aboutText).toBeVisible();
    await expect(aboutText).toContainText('v1.0.0');
  });

  test('about section shows app name', async ({ page }) => {
    const aboutText = page.locator('.about-text');
    await expect(aboutText).toContainText('Tomaika Pomodoro');
  });

  test('focus duration input has min and max attributes', async ({ page }) => {
    const input = page.locator('#focusDuration');
    const min = await input.getAttribute('min');
    const max = await input.getAttribute('max');
    expect(min).toBe('1');
    expect(max).toBe('60');
  });

  test('short break input has min and max attributes', async ({ page }) => {
    const input = page.locator('#shortBreakDuration');
    const min = await input.getAttribute('min');
    const max = await input.getAttribute('max');
    expect(min).toBe('1');
    expect(max).toBe('30');
  });

  test('long break input has min and max attributes', async ({ page }) => {
    const input = page.locator('#longBreakDuration');
    const min = await input.getAttribute('min');
    const max = await input.getAttribute('max');
    expect(min).toBe('5');
    expect(max).toBe('60');
  });

  test('long break interval input has min and max attributes', async ({ page }) => {
    const input = page.locator('#longBreakInterval');
    const min = await input.getAttribute('min');
    const max = await input.getAttribute('max');
    expect(min).toBe('2');
    expect(max).toBe('10');
  });

  test('import file input is hidden', async ({ page }) => {
    const importFile = page.locator('#importFile');
    await expect(importFile).toBeHidden();
  });

  test('path note is visible', async ({ page }) => {
    const pathNote = page.locator('#pathNote');
    await expect(pathNote).toBeVisible();
    await expect(pathNote).toContainText('Owl Path');
  });

  test('settings sections have proper headings', async ({ page }) => {
    const headings = page.locator('.settings-section h2');
    const texts = await headings.allTextContents();
    expect(texts).toContain('Timer');
    expect(texts).toContain('Automation');
    expect(texts).toContain('Notifications');
    expect(texts).toContain('Display');
    expect(texts).toContain('Avatar Path');
    expect(texts).toContain('Data');
    expect(texts).toContain('About');
  });
});
