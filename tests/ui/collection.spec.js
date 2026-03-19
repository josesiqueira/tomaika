// @ts-check
const { test, expect } = require('@playwright/test');
const { getChromeInitScript } = require('./helpers/chrome-mock');

test.describe('Collection Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(getChromeInitScript());
    await page.goto('/pages/collection.html');
    // Wait for JS initialization - collection.js sets quotesCount to '0'
    // and also shows the empty state for quotes
    await page.waitForFunction(() => {
      const el = document.getElementById('quotesEmpty');
      // collection.js removes 'hidden' from quotesEmpty when quotes.length === 0
      return el && !el.classList.contains('hidden');
    }, { timeout: 5000 });
  });

  test('page title renders correctly', async ({ page }) => {
    const heading = page.locator('h1');
    await expect(heading).toContainText('TOMAIKA - My Collection');
  });

  test('All filter button is present and active by default', async ({ page }) => {
    const allBtn = page.locator('.filter-btn[data-filter="all"]');
    await expect(allBtn).toBeVisible();
    await expect(allBtn).toHaveText('All');
    await expect(allBtn).toHaveClass(/active/);
  });

  test('Quotes filter button is present', async ({ page }) => {
    const quotesBtn = page.locator('.filter-btn[data-filter="quotes"]');
    await expect(quotesBtn).toBeVisible();
    await expect(quotesBtn).toHaveText('Quotes');
  });

  test('Vocabulary filter button is present', async ({ page }) => {
    const vocabBtn = page.locator('.filter-btn[data-filter="vocabulary"]');
    await expect(vocabBtn).toBeVisible();
    await expect(vocabBtn).toHaveText('Vocabulary');
  });

  test('Quotes filter button is not active by default', async ({ page }) => {
    const quotesBtn = page.locator('.filter-btn[data-filter="quotes"]');
    const classes = await quotesBtn.getAttribute('class');
    expect(classes).not.toContain('active');
  });

  test('Vocabulary filter button is not active by default', async ({ page }) => {
    const vocabBtn = page.locator('.filter-btn[data-filter="vocabulary"]');
    const classes = await vocabBtn.getAttribute('class');
    expect(classes).not.toContain('active');
  });

  test('quotes count stat badge shows 0', async ({ page }) => {
    const quotesCount = page.locator('#quotesCount');
    await expect(quotesCount).toHaveText('0');
  });

  test('vocabulary count stat badge shows 0', async ({ page }) => {
    const vocabCount = page.locator('#vocabCount');
    await expect(vocabCount).toHaveText('0');
  });

  test('chests opened stat badge shows 0', async ({ page }) => {
    const chestsOpened = page.locator('#chestsOpened');
    await expect(chestsOpened).toHaveText('0');
  });

  test('stat badges labels are correct', async ({ page }) => {
    const labels = page.locator('.collection-stats .stat-label');
    await expect(labels).toHaveCount(3);
    const texts = await labels.allTextContents();
    expect(texts).toContain('Quotes');
    expect(texts).toContain('Vocabulary');
    expect(texts).toContain('Chests Opened');
  });

  test('Tier I group exists', async ({ page }) => {
    const tierI = page.locator('#tierI');
    await expect(tierI).toBeAttached();
    const tierName = page.locator('#tierI .tier-name');
    await expect(tierName).toContainText('TIER I');
  });

  test('Tier II group exists', async ({ page }) => {
    const tierII = page.locator('#tierII');
    await expect(tierII).toBeAttached();
    const tierName = page.locator('#tierII .tier-name');
    await expect(tierName).toContainText('TIER II');
  });

  test('Tier III group exists', async ({ page }) => {
    const tierIII = page.locator('#tierIII');
    await expect(tierIII).toBeAttached();
    const tierName = page.locator('#tierIII .tier-name');
    await expect(tierName).toContainText('TIER III');
  });

  test('Tier IV group exists', async ({ page }) => {
    const tierIV = page.locator('#tierIV');
    await expect(tierIV).toBeAttached();
    const tierName = page.locator('#tierIV .tier-name');
    await expect(tierName).toContainText('TIER IV');
  });

  test('quotes empty state is shown when no quotes collected', async ({ page }) => {
    const emptyState = page.locator('#quotesEmpty');
    await expect(emptyState).toBeVisible();
    await expect(emptyState).toContainText('No quotes collected yet');
  });

  test('vocabulary empty state is shown when no vocabulary collected', async ({ page }) => {
    const emptyState = page.locator('#vocabEmpty');
    await expect(emptyState).toBeVisible();
    await expect(emptyState).toContainText('No vocabulary collected yet');
  });

  test('quotes section is visible by default', async ({ page }) => {
    const quotesSection = page.locator('#quotesSection');
    await expect(quotesSection).toBeVisible();
  });

  test('vocabulary section is visible by default', async ({ page }) => {
    const vocabSection = page.locator('#vocabularySection');
    await expect(vocabSection).toBeVisible();
  });

  test('clicking Quotes filter activates it and hides vocabulary', async ({ page }) => {
    const quotesBtn = page.locator('.filter-btn[data-filter="quotes"]');
    await quotesBtn.click();

    await expect(quotesBtn).toHaveClass(/active/);
    const allBtn = page.locator('.filter-btn[data-filter="all"]');
    const allClasses = await allBtn.getAttribute('class');
    expect(allClasses).not.toContain('active');

    const quotesSection = page.locator('#quotesSection');
    await expect(quotesSection).toBeVisible();
    const vocabSection = page.locator('#vocabularySection');
    await expect(vocabSection).toBeHidden();
  });

  test('clicking Vocabulary filter activates it and hides quotes', async ({ page }) => {
    const vocabBtn = page.locator('.filter-btn[data-filter="vocabulary"]');
    await vocabBtn.click();

    await expect(vocabBtn).toHaveClass(/active/);

    const quotesSection = page.locator('#quotesSection');
    await expect(quotesSection).toBeHidden();
    const vocabSection = page.locator('#vocabularySection');
    await expect(vocabSection).toBeVisible();
  });

  test('clicking All filter shows both sections', async ({ page }) => {
    // First filter to quotes only
    const quotesBtn = page.locator('.filter-btn[data-filter="quotes"]');
    await quotesBtn.click();

    // Then click All
    const allBtn = page.locator('.filter-btn[data-filter="all"]');
    await allBtn.click();

    await expect(allBtn).toHaveClass(/active/);
    const quotesSection = page.locator('#quotesSection');
    await expect(quotesSection).toBeVisible();
    const vocabSection = page.locator('#vocabularySection');
    await expect(vocabSection).toBeVisible();
  });

  test('tier counts show (0) when empty', async ({ page }) => {
    const tierICount = page.locator('#tierICount');
    await expect(tierICount).toHaveText('(0)');
    const tierIICount = page.locator('#tierIICount');
    await expect(tierIICount).toHaveText('(0)');
    const tierIIICount = page.locator('#tierIIICount');
    await expect(tierIIICount).toHaveText('(0)');
    const tierIVCount = page.locator('#tierIVCount');
    await expect(tierIVCount).toHaveText('(0)');
  });
});
