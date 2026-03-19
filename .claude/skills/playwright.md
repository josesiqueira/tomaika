# Playwright Testing Skill

This skill provides Playwright access for UI testing of the Tomaika Chrome Extension.

## Setup

Before running tests, ensure Playwright is installed:

```bash
cd "/home/jose/Documents/Browser Extensions/Pomodoro/tomaika"
npm init -y  # if no package.json exists
npm install -D @playwright/test
npx playwright install chromium
```

## Configuration

Use this `playwright.config.js` at the project root:

```js
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/ui',
  timeout: 30000,
  retries: 1,
  use: {
    browserName: 'chromium',
    headless: true,
    screenshot: 'only-on-failure',
    viewport: { width: 400, height: 600 },
  },
  reporter: [['html', { open: 'never' }], ['list']],
});
```

## Chrome Extension API Mocking

Since Tomaika is a Chrome Extension, tests must mock Chrome APIs before loading pages. Use this helper:

```js
// tests/ui/helpers/chrome-mock.js
export async function mockChromeAPIs(page) {
  await page.addInitScript(() => {
    const storage = {};
    window.chrome = {
      storage: {
        local: {
          get: (keys, cb) => {
            const result = {};
            const keyList = typeof keys === 'string' ? [keys] : (Array.isArray(keys) ? keys : Object.keys(keys));
            keyList.forEach(k => {
              if (storage[k] !== undefined) result[k] = storage[k];
              else if (typeof keys === 'object' && !Array.isArray(keys)) result[k] = keys[k];
            });
            if (cb) cb(result);
            return Promise.resolve(result);
          },
          set: (data, cb) => {
            Object.assign(storage, data);
            if (cb) cb();
            return Promise.resolve();
          },
        },
        sync: {
          get: (keys, cb) => {
            const result = {};
            if (cb) cb(result);
            return Promise.resolve(result);
          },
          set: (data, cb) => { if (cb) cb(); return Promise.resolve(); },
        },
        onChanged: {
          addListener: () => {},
          removeListener: () => {},
        },
      },
      runtime: {
        sendMessage: (msg, cb) => { if (cb) cb({}); return Promise.resolve({}); },
        onMessage: { addListener: () => {}, removeListener: () => {} },
        getURL: (path) => path,
      },
      alarms: {
        create: () => {},
        clear: (name, cb) => { if (cb) cb(true); },
        get: (name, cb) => { if (cb) cb(null); },
        onAlarm: { addListener: () => {}, removeListener: () => {} },
      },
      notifications: {
        create: (id, opts, cb) => { if (cb) cb(id); },
        clear: (id, cb) => { if (cb) cb(true); },
      },
      i18n: {
        getMessage: (key) => key,
      },
    };
  });
}
```

## Writing Tests

### Test Structure

```js
import { test, expect } from '@playwright/test';
import { mockChromeAPIs } from './helpers/chrome-mock.js';

test.describe('Popup UI', () => {
  test.beforeEach(async ({ page }) => {
    await mockChromeAPIs(page);
    await page.goto(`file://${process.cwd()}/popup/popup.html`);
  });

  test('displays timer with default 25:00', async ({ page }) => {
    const timer = page.locator('#timerDisplay');
    await expect(timer).toHaveText('25:00');
  });

  test('start button is visible initially', async ({ page }) => {
    await expect(page.locator('#startBtn')).toBeVisible();
    await expect(page.locator('#pauseBtn')).toBeHidden();
    await expect(page.locator('#stopBtn')).toBeHidden();
  });
});
```

### Running Tests

```bash
# Run all UI tests
npx playwright test

# Run specific test file
npx playwright test tests/ui/popup.spec.js

# Run with headed browser (for debugging)
npx playwright test --headed

# Run with UI mode
npx playwright test --ui

# Show test report
npx playwright show-report
```

### Key Selectors for Tomaika

| Element | Selector | Page |
|---|---|---|
| Timer display | `#timerDisplay` | popup |
| Start button | `#startBtn` | popup |
| Pause button | `#pauseBtn` | popup |
| Resume button | `#resumeBtn` | popup |
| Stop button | `#stopBtn` | popup |
| Skip button | `#skipBtn` | popup |
| Timer type label | `#timerType` | popup |
| Avatar emoji | `#avatarEmoji` | popup |
| Level badge | `#levelBadge` | popup |
| XP bar | `#xpBar` | popup |
| Today pomodoros | `#todayPomodoros` | popup |
| Streak days | `#streakDays` | popup |
| Personal best | `#personalBest` | popup |
| Challenge name | `#challengeName` | popup |
| Challenge progress bar | `#challengeProgressBar` | popup |
| Chest section | `#chestSection` | popup |
| Chest modal | `#chestModal` | popup |
| History nav | `#historyBtn` | popup |
| Collection nav | `#collectionBtn` | popup |
| Settings nav | `#settingsBtn` | popup |

## Debugging Tips

- Use `await page.screenshot({ path: 'debug.png' })` to capture current state
- Use `await page.pause()` in headed mode to open Playwright Inspector
- Use `page.on('console', msg => console.log(msg.text()))` to capture browser console output
- Use `page.on('pageerror', err => console.error(err))` to catch JS errors
