# Test Results - Unit Batch 2 (Gamification Advanced)

**Date:** 2026-03-21
**Runner:** Vitest v4.1.0
**File:** `tests/unit/gamification-advanced.test.js`
**Status:** ALL PASSED

## Summary

| Metric       | Value |
|-------------|-------|
| Test files  | 1 passed |
| Tests       | 28 passed, 0 failed |
| Duration    | 906ms |

## Test Cases

| ID     | Test                                          | Status |
|--------|-----------------------------------------------|--------|
| UT-014 | getLevelProgress - 0 XP                       | PASS   |
| UT-014 | getLevelProgress - 200 XP (50%)               | PASS   |
| UT-014 | getLevelProgress - 400 XP (0% into level 2)   | PASS   |
| UT-014 | getLevelProgress - 21000 XP (max level)        | PASS   |
| UT-015 | getLevelInfo - 0 XP owl path                  | PASS   |
| UT-015 | getLevelInfo - 21000 XP corvid path           | PASS   |
| UT-016 | calculatePomodoroXP - 0 streak                | PASS   |
| UT-016 | calculatePomodoroXP - 1 streak                | PASS   |
| UT-016 | calculatePomodoroXP - 5 streak                | PASS   |
| UT-016 | calculatePomodoroXP - 10 streak               | PASS   |
| UT-017 | getChestTier - Bronze boundaries              | PASS   |
| UT-017 | getChestTier - Silver boundaries              | PASS   |
| UT-017 | getChestTier - Gold boundaries                | PASS   |
| UT-017 | getChestTier - Obsidian boundary              | PASS   |
| UT-018 | awardXP with level-up                         | PASS   |
| UT-019 | awardXP without level-up                      | PASS   |
| UT-020 | awardXP reaching max level                    | PASS   |
| UT-021 | updateStreak continues from yesterday         | PASS   |
| UT-021 | updateStreak updates best if exceeded         | PASS   |
| UT-022 | updateStreak breaks on gap > 1 day            | PASS   |
| UT-023 | updateStreak not enough pomodoros              | PASS   |
| UT-024 | updateStreak already updated today            | PASS   |
| UT-025 | checkPersonalBest new record (by exactly 1)   | PASS   |
| UT-026 | checkPersonalBest exceeds by more than 1      | PASS   |
| UT-027 | checkPersonalBest does not beat               | PASS   |

## Notes

- Chrome storage mock at `tests/mocks/chrome.js` was already created by another agent
- `getTodayDate` from `js/utils.js` is spied/mocked via `vi.spyOn` for streak and personal best tests to control the current date
- Storage is seeded via `seedStore()` before each test and reset via `resetStore()` in `beforeEach`
- Pure function tests (UT-014 through UT-017) do not require storage mocking
- UT-026 verifies that `checkPersonalBest` returns `beaten: false` when exceeding by more than 1 (the personal best record is still updated in storage, but the XP bonus is only awarded on the first beat)
