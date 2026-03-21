# Test Plan

Generated: 2026-03-21
Codebase scanned: 8 source files, 1 HTML page (popup), 3 sub-pages (history, collection, settings)
Existing tests: 0 files

## Coverage summary

| Layer     | Test cases | Existing | Missing | Priority |
|-----------|-----------|----------|---------|----------|
| Unit      | 38        | 0        | 38      | high     |
| Component | 0         | 0        | 0       | n/a      |
| E2E       | 14        | 0        | 14      | high     |

---

## 1. Overview

Tomaika is a gamified Pomodoro timer Chrome Extension (Manifest V3) built with vanilla JS. The test plan covers:

- **Pure utility functions** (`js/utils.js`) -- formatters, date helpers, hash function
- **Gamification logic** (`js/gamification.js`) -- XP calculations, level thresholds, streaks, chests, prestige
- **Challenge system** (`js/challenges.js`) -- daily/weekly challenge selection, progress tracking
- **Timer state machine** (`background.js`) -- start/pause/resume/stop/skip transitions, completion handling
- **Storage layer** (`js/storage.js`) -- Chrome storage wrapper (thin, mostly integration)
- **Data integrity** (`js/quotes.js`, `js/vocabulary.js`) -- collection data structure validation
- **Popup UI** (`popup/popup.html` + `popup/popup.js`) -- rendering, button states, modals, navigation

## 2. Test Infrastructure

### Unit tests -- Vitest (to be set up)

**Install:**
```bash
npm install -D vitest jsdom
```

**Create `vitest.config.js`:**
```javascript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
```

**Update `package.json` scripts:**
```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "npx playwright test"
  }
}
```

**Chrome API mock** -- required for any module that imports `storage.js` (which calls `chrome.storage.local`). Create a shared mock at `tests/mocks/chrome.js`:

```javascript
// Minimal chrome.storage.local mock
const store = {};
globalThis.chrome = {
  storage: {
    local: {
      get: vi.fn((keys) => {
        if (keys === null) return Promise.resolve({ ...store });
        if (typeof keys === 'string') return Promise.resolve({ [keys]: store[keys] });
        const result = {};
        for (const k of Array.isArray(keys) ? keys : Object.keys(keys)) {
          result[k] = store[k];
        }
        return Promise.resolve(result);
      }),
      set: vi.fn((items) => {
        Object.assign(store, items);
        return Promise.resolve();
      }),
      clear: vi.fn(() => {
        for (const k of Object.keys(store)) delete store[k];
        return Promise.resolve();
      }),
    },
  },
  runtime: {
    sendMessage: vi.fn(() => Promise.resolve({})),
    onMessage: { addListener: vi.fn() },
  },
  alarms: {
    create: vi.fn(),
    clear: vi.fn(() => Promise.resolve()),
    onAlarm: { addListener: vi.fn() },
  },
  action: {
    setBadgeText: vi.fn(() => Promise.resolve()),
    setBadgeBackgroundColor: vi.fn(() => Promise.resolve()),
  },
  notifications: {
    create: vi.fn(),
  },
  tabs: {
    create: vi.fn(),
  },
};
```

### E2E tests -- Playwright (already configured)

- Config: `playwright.config.js` (testDir: `./tests/ui`, baseURL: `http://localhost:8787`)
- Serves the extension directory as static files via `npx serve`
- Chrome APIs are **not available** in static serving -- E2E tests focus on DOM structure, CSS states, and UI interactions
- Chrome API calls in `popup.js` will fail silently; tests must inject mock state into the DOM or test only the static HTML structure

---

## 3. Unit Tests

### utils (`js/utils.js`)

#### UT-001: formatTime -- standard conversion
- **Function**: `formatTime(seconds)`
- **Input**: `1500`
- **Expected**: `"25:00"`
- **Edge cases**: `0` -> `"00:00"`, `59` -> `"00:59"`, `3599` -> `"59:59"`

#### UT-002: formatTime -- single-digit padding
- **Function**: `formatTime(seconds)`
- **Input**: `65`
- **Expected**: `"01:05"`

#### UT-003: formatMinutes -- rounds up
- **Function**: `formatMinutes(seconds)`
- **Input**: `1500`
- **Expected**: `"25"`
- **Edge cases**: `1` -> `"1"` (ceil), `61` -> `"2"` (ceil), `0` -> `"0"`

#### UT-004: getTodayDate -- returns YYYY-MM-DD
- **Function**: `getTodayDate()`
- **Assertion**: result matches `/^\d{4}-\d{2}-\d{2}$/`

#### UT-005: getWeekStart -- returns Monday
- **Function**: `getWeekStart(date)`
- **Input**: `new Date('2026-03-21')` (Saturday)
- **Expected**: `"2026-03-16"` (Monday)
- **Edge cases**: Sunday `new Date('2026-03-22')` -> `"2026-03-16"`, Monday `new Date('2026-03-16')` -> `"2026-03-16"`

#### UT-006: isSameDay -- compares dates
- **Function**: `isSameDay(date1, date2)`
- **Input**: `('2026-03-21', '2026-03-21')`
- **Expected**: `true`
- **Edge cases**: different times same day -> `true`, different days -> `false`

#### UT-007: isYesterday -- detects previous day
- **Function**: `isYesterday(date1, date2)`
- **Input**: `('2026-03-20', new Date('2026-03-21'))`
- **Expected**: `true`
- **Edge cases**: same day -> `false`, two days ago -> `false`

#### UT-008: hashString -- deterministic hash
- **Function**: `hashString(str)`
- **Input**: `"2026-03-21"`
- **Assertions**: returns a non-negative integer, same input always produces same output, different inputs produce different outputs
- **Edge cases**: empty string -> `0`

#### UT-009: getDailyTier -- tier boundaries
- **Function**: `getDailyTier(pomodoros)`
- **Inputs/Expected**:
  - `0` -> `{ name: 'None', icon: '...' }`
  - `1` -> `{ name: 'Owlet', ... }`
  - `4` -> `{ name: 'Fledgling', ... }`
  - `7` -> `{ name: 'Night Owl', ... }`
  - `10` -> `{ name: 'Scholar', ... }`
  - `13` -> `{ name: 'Wise', ... }`
  - `17` -> `{ name: 'Legendary', ... }`

#### UT-010: formatDateDisplay -- DD.MM.YY format
- **Function**: `formatDateDisplay(dateStr)`
- **Input**: `"2026-03-21"`
- **Expected**: `"21.03.26"`

#### UT-011: getChestTierName -- tier names
- **Function**: `getChestTierName(tier)`
- **Inputs/Expected**: `1` -> `"Bronze"`, `2` -> `"Silver"`, `3` -> `"Gold"`, `4` -> `"Obsidian"`
- **Edge cases**: `0` -> `"Bronze"` (fallback), `5` -> `"Bronze"` (fallback)

---

### gamification (`js/gamification.js`)

#### UT-012: calculateLevel -- XP threshold boundaries
- **Function**: `Gamification.calculateLevel(xp)`
- **Inputs/Expected**:
  - `0` -> `1`
  - `399` -> `1`
  - `400` -> `2`
  - `1200` -> `3`
  - `3000` -> `4`
  - `6000` -> `5`
  - `10000` -> `6`
  - `15000` -> `7`
  - `21000` -> `8`
  - `99999` -> `8`

#### UT-013: getXPForNextLevel -- XP remaining
- **Function**: `Gamification.getXPForNextLevel(currentXP)`
- **Inputs/Expected**:
  - `0` -> `400` (need 400 for level 2)
  - `200` -> `200`
  - `400` -> `800` (need 1200 for level 3, have 400)
  - `21000` -> `0` (max level)
  - `25000` -> `0` (beyond max)

#### UT-014: getLevelProgress -- percentage to next level
- **Function**: `Gamification.getLevelProgress(currentXP)`
- **Inputs/Expected**:
  - `0` -> `0` (0% into level 1)
  - `200` -> `50` (halfway to level 2)
  - `400` -> `0` (just hit level 2, 0% to level 3)
  - `21000` -> `100` (max level)

#### UT-015: getLevelInfo -- composite info object
- **Function**: `Gamification.getLevelInfo(xp, path)`
- **Input**: `(0, 'owl')`
- **Expected**: `{ level: 1, title: 'Hatchling', finnishName: 'Varpuspollö', progress: 0, isMaxLevel: false, ... }`
- **Input**: `(21000, 'corvid')`
- **Expected**: `{ level: 8, title: 'Kaarne', isMaxLevel: true, ... }`

#### UT-016: calculatePomodoroXP -- base + streak bonus
- **Function**: `Gamification.calculatePomodoroXP(streakDays)`
- **Inputs/Expected**:
  - `0` -> `10` (base only)
  - `1` -> `12` (10 + 1*2)
  - `5` -> `20` (10 + 5*2)
  - `10` -> `30` (10 + 10*2)

#### UT-017: getChestTier -- tier based on total XP
- **Function**: `Gamification.getChestTier(totalXP)`
- **Inputs/Expected**:
  - `0` -> `1` (Bronze)
  - `1999` -> `1`
  - `2000` -> `2` (Silver)
  - `9999` -> `2`
  - `10000` -> `3` (Gold)
  - `14999` -> `3`
  - `15000` -> `4` (Obsidian)

#### UT-018: awardXP -- updates game state, detects level-up
- **Function**: `Gamification.awardXP(amount, source)`
- **File under test**: `js/gamification.js` (requires Chrome storage mock)
- **Setup**: seed game state with `{ totalXP: 390, currentLevel: 1 }`
- **Input**: `awardXP(10, 'pomodoro')`
- **Expected**: returns `{ newXP: 400, newLevel: 2, leveledUp: true, reachedMax: false, xpAwarded: 10 }`

#### UT-019: awardXP -- no level-up
- **Setup**: seed game state with `{ totalXP: 0, currentLevel: 1 }`
- **Input**: `awardXP(10, 'pomodoro')`
- **Expected**: returns `{ newXP: 10, newLevel: 1, leveledUp: false, ... }`

#### UT-020: awardXP -- reaching max level
- **Setup**: seed game state with `{ totalXP: 20990, currentLevel: 7 }`
- **Input**: `awardXP(10, 'pomodoro')`
- **Expected**: returns `{ newXP: 21000, newLevel: 8, leveledUp: true, reachedMax: true }`

#### UT-021: updateStreak -- continues streak from yesterday
- **Function**: `Gamification.updateStreak()`
- **Setup**: today has 4 pomodoros, streak.lastActiveDate is yesterday, streak.current is 3
- **Expected**: streak.current becomes 4, streak.lastActiveDate becomes today

#### UT-022: updateStreak -- breaks streak (gap > 1 day)
- **Setup**: today has 4 pomodoros, streak.lastActiveDate is 3 days ago, streak.current is 5
- **Expected**: streak.current resets to 1

#### UT-023: updateStreak -- not enough pomodoros (< 4)
- **Setup**: today has 3 pomodoros
- **Expected**: streak unchanged

#### UT-024: updateStreak -- already updated today
- **Setup**: today has 4 pomodoros, streak.lastActiveDate is today
- **Expected**: streak unchanged (no double-counting)

#### UT-025: checkPersonalBest -- new record by exactly 1
- **Function**: `Gamification.checkPersonalBest()`
- **Setup**: today.pomodoros = 6, game.personalBest.pomodoros = 5
- **Expected**: `{ beaten: true, xpBonus: 100 }`

#### UT-026: checkPersonalBest -- exceeds record by more than 1
- **Setup**: today.pomodoros = 8, game.personalBest.pomodoros = 5
- **Expected**: `{ beaten: false, xpBonus: 0 }` (XP only awarded on first beat)

#### UT-027: checkPersonalBest -- does not beat record
- **Setup**: today.pomodoros = 3, game.personalBest.pomodoros = 5
- **Expected**: `{ beaten: false, xpBonus: 0 }`

#### UT-028: checkChestEligibility -- earns chest at 4 pomodoros
- **Function**: `Gamification.checkChestEligibility(pomodoroCount)`
- **Setup**: pendingChest.chestsEarnedToday = 0, game.totalXP = 0
- **Input**: `checkChestEligibility(4)`
- **Expected**: `{ earned: true, tier: 1 }`, pendingChest.available = true

#### UT-029: checkChestEligibility -- no chest at 3 pomodoros
- **Setup**: pendingChest.chestsEarnedToday = 0
- **Input**: `checkChestEligibility(3)`
- **Expected**: `{ earned: false, tier: null }`

#### UT-030: checkChestEligibility -- second chest at 8 pomodoros
- **Setup**: pendingChest.chestsEarnedToday = 1
- **Input**: `checkChestEligibility(8)`
- **Expected**: `{ earned: true, ... }`, chestsEarnedToday becomes 2

#### UT-031: handlePrestige -- resets XP at max level
- **Function**: `Gamification.handlePrestige()`
- **Setup**: game.currentLevel = 8, game.prestigeCount = 0
- **Expected**: `{ success: true, prestigeCount: 1, corvidUnlocked: true }`, totalXP reset to 0

#### UT-032: handlePrestige -- fails below max level
- **Setup**: game.currentLevel = 5
- **Expected**: `{ success: false, ... }`

---

### challenges (`js/challenges.js`)

#### UT-033: selectDailyChallenge -- deterministic selection
- **Function**: `Challenges.selectDailyChallenge(date)`
- **Input**: `"2026-03-21"`
- **Assertions**: returns a valid challenge object from DAILY_CHALLENGES, same date always returns same challenge, different dates may return different challenges

#### UT-034: selectWeeklyChallenge -- deterministic selection
- **Function**: `Challenges.selectWeeklyChallenge(weekStart)`
- **Input**: `"2026-03-16"`
- **Assertions**: returns a valid challenge from WEEKLY_CHALLENGES, deterministic

#### UT-035: getChallengeDisplayInfo -- progress percentage
- **Function**: `Challenges.getChallengeDisplayInfo(challenge)`
- **Input**: `{ name: 'Sprinter', progress: 3, target: 6, completed: false, xpReward: 50 }`
- **Expected**: `{ progressPercent: 50, ... }`
- **Edge cases**: progress > target -> capped at 100, null challenge -> null

#### UT-036: getChallengeDisplayInfo -- completed challenge
- **Input**: `{ progress: 6, target: 6, completed: true, ... }`
- **Expected**: `{ progressPercent: 100, completed: true }`

---

### Data integrity (`js/quotes.js`, `js/vocabulary.js`)

#### UT-037: QUOTES -- valid structure and unique IDs
- **File**: `js/quotes.js`
- **Assertions**:
  - Every quote has `id`, `tier`, `text`, `author`, `category`
  - All IDs are unique
  - Tiers are 1, 2, 3, or 4
  - At least 1 quote exists per tier

#### UT-038: VOCABULARY -- valid structure and unique IDs
- **File**: `js/vocabulary.js`
- **Assertions**:
  - Every entry has `id`, `word`, `partOfSpeech`, `definition`, `examples`, `tier`, `category`
  - `examples` is a non-empty array
  - All IDs are unique
  - Tiers are 1, 2, 3, or 4
  - At least 1 entry exists per tier

---

## 4. Component Tests

Not applicable. The project uses vanilla JS with no component framework. UI behavior is covered by E2E tests below. DOM manipulation logic in `popup.js` is tightly coupled to Chrome APIs (`chrome.runtime.sendMessage`) and is better tested at the E2E layer with mocked responses.

---

## 5. E2E Tests (Playwright)

All E2E tests serve `popup/popup.html` as a static page via `npx serve`. Since Chrome extension APIs (`chrome.runtime`, `chrome.storage`, etc.) are unavailable in this context, `popup.js` will fail to initialize. E2E tests therefore fall into two categories:

1. **Static DOM tests** -- verify the HTML structure, initial element visibility, and CSS without JS initialization
2. **Mocked-init tests** -- inject a `chrome` mock into the page via `page.addInitScript()` before navigation, allowing `popup.js` to run with simulated state

### Shared mock for E2E tests

Tests that need `popup.js` to initialize should use `page.addInitScript()` to define `window.chrome` before the module loads. A helper file (`tests/ui/helpers/chrome-mock.js`) should export a function that returns a serializable mock object with configurable state.

---

#### E2E-001: Popup renders all sections
- **Page**: `/popup/popup.html`
- **Steps**: Navigate to page (no JS init needed -- test raw HTML)
- **Assertions**:
  - Header with `#avatarEmoji` and `#levelBadge` is visible
  - Timer section with `#timerDisplay` showing `"25:00"` is visible
  - `#startBtn` is visible with text `"Start Focus"`
  - Stats section has 3 stat items (Today, Streak, Best)
  - Challenge section is visible
  - Navigation has 3 buttons (History, Collection, Settings)
  - Chest section (`#chestSection`) is hidden (has `.hidden` class)
  - Both modals (`#completeModal`, `#chestModal`) are hidden

#### E2E-002: Timer buttons -- idle state visibility
- **Page**: `/popup/popup.html`
- **Steps**: Navigate (raw HTML)
- **Assertions**:
  - `#startBtn` does NOT have class `hidden`
  - `#pauseBtn` has class `hidden`
  - `#resumeBtn` has class `hidden`
  - `#stopBtn` has class `hidden`
  - `#skipBtn` has class `hidden`

#### E2E-003: Timer display shows correct initial value
- **Page**: `/popup/popup.html`
- **Steps**: Navigate (raw HTML)
- **Assertions**:
  - `#timerDisplay` text content is `"25:00"`
  - `#timerType` text content is `"Focus"`

#### E2E-004: Popup initializes with mocked Chrome APIs -- idle focus state
- **Page**: `/popup/popup.html`
- **Steps**:
  1. `page.addInitScript()` to define `chrome` mock returning idle focus state (timeRemaining: 1500, timerType: 'focus', state: 'idle')
  2. Navigate to popup
  3. Wait for DOMContentLoaded + async init
- **Assertions**:
  - `#timerDisplay` shows `"25:00"`
  - `#startBtn` visible with text `"Start Focus"`
  - `#todayPomodoros` shows `"0"`
  - `#streakDays` shows `"0"`
  - `#levelBadge` contains `"Lv.1"`

#### E2E-005: Popup renders running focus state
- **Page**: `/popup/popup.html`
- **Steps**: Mock Chrome APIs returning running focus state (state: 'focus', timeRemaining: 900)
- **Assertions**:
  - `#timerDisplay` shows `"15:00"`
  - `#pauseBtn` is visible
  - `#stopBtn` is visible
  - `#startBtn` is hidden
  - `#skipBtn` is hidden (skip only available during breaks)
  - `body` has class `state-focus`

#### E2E-006: Popup renders running break state with skip button
- **Page**: `/popup/popup.html`
- **Steps**: Mock Chrome APIs returning short_break state (state: 'short_break', timerType: 'short_break', timeRemaining: 300)
- **Assertions**:
  - `#timerType` shows `"Short Break"`
  - `#pauseBtn` is visible
  - `#stopBtn` is visible
  - `#skipBtn` is visible (skip available during breaks)
  - `body` has class `state-short-break`

#### E2E-007: Popup renders paused state
- **Page**: `/popup/popup.html`
- **Steps**: Mock Chrome APIs returning paused state (state: 'paused', timerType: 'focus', timeRemaining: 600)
- **Assertions**:
  - `#resumeBtn` is visible
  - `#stopBtn` is visible
  - `#pauseBtn` is hidden
  - `#startBtn` is hidden
  - `body` has class `state-paused`

#### E2E-008: Start button text varies by timer type
- **Page**: `/popup/popup.html`
- **Steps**: Mock idle state with timerType: 'short_break'
- **Assertions**:
  - `#startBtn` text is `"Start Break"`
  - `#startBtn` has class `btn-success`
- **Steps**: Mock idle state with timerType: 'long_break'
- **Assertions**:
  - `#startBtn` text is `"Start Long Break"`
  - `#startBtn` has class `btn-info`

#### E2E-009: Stats section displays today's data
- **Page**: `/popup/popup.html`
- **Steps**: Mock state with today.pomodoros = 5, game.streak.current = 3, game.personalBest.pomodoros = 8
- **Assertions**:
  - `#todayPomodoros` shows `"5"`
  - `#streakDays` shows `"3"`
  - `#personalBest` shows `"8"`

#### E2E-010: Challenge progress bar renders correctly
- **Page**: `/popup/popup.html`
- **Steps**: Mock state with dailyChallenge = { name: 'Sprinter', progress: 3, target: 6, completed: false }
- **Assertions**:
  - `#challengeName` shows `"Sprinter"`
  - `#challengeProgressText` shows `"3/6"`
  - `#challengeProgressBar` width style is `"50%"`

#### E2E-011: Chest section appears when chest is available
- **Page**: `/popup/popup.html`
- **Steps**: Mock state with pendingChest = { available: true, tier: 2 }
- **Assertions**:
  - `#chestSection` does NOT have class `hidden`
  - `#chestText` contains `"Silver"`
  - `#openChestBtn` is visible

#### E2E-012: Chest modal opens on button click
- **Page**: `/popup/popup.html`
- **Steps**:
  1. Mock state with pendingChest = { available: true, tier: 3 }
  2. Click `#openChestBtn`
- **Assertions**:
  - `#chestModal` does NOT have class `hidden`
  - `#modalTitle` contains `"GOLD"`
  - `#modalBody` is visible
  - `#modalReward` is hidden (reward not yet revealed)

#### E2E-013: Completion modal renders for focus complete
- **Page**: `/popup/popup.html`
- **Steps**: Mock state with session.completedType = 'focus', timerState.timerType = 'short_break'
- **Assertions**:
  - `#completeModal` does NOT have class `hidden`
  - `#completeTitle` shows `"Focus Complete!"`
  - `#completeMessage` contains `"break"`
  - `#completeActionBtn` text is `"Start Break"`
  - `#completeActionBtn` has class `btn-success`

#### E2E-014: XP bar and level display
- **Page**: `/popup/popup.html`
- **Steps**: Mock state with game.totalXP = 200, game.currentLevel = 1, settings.selectedPath = 'owl'
- **Assertions**:
  - `#levelBadge` contains `"Lv.1"` and `"Hatchling"`
  - `#xpBar` width style is `"50%"` (200/400 = 50%)
  - `#xpText` shows `"50%"`
  - `#avatarEmoji` is not empty
