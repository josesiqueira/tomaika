import {
  formatTime,
  formatMinutes,
  getTodayDate,
  getWeekStart,
  isSameDay,
  isYesterday,
  hashString,
  getDailyTier,
  formatDateDisplay,
  getChestTierName,
} from '../../js/utils.js';

// UT-001: formatTime -- standard conversion
describe('formatTime', () => {
  it('converts 1500 seconds to "25:00"', () => {
    expect(formatTime(1500)).toBe('25:00');
  });

  it('converts 0 to "00:00"', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  it('converts 59 to "00:59"', () => {
    expect(formatTime(59)).toBe('00:59');
  });

  it('converts 3599 to "59:59"', () => {
    expect(formatTime(3599)).toBe('59:59');
  });

  // UT-002: formatTime -- single-digit padding
  it('converts 65 to "01:05"', () => {
    expect(formatTime(65)).toBe('01:05');
  });
});

// UT-003: formatMinutes -- rounds up
describe('formatMinutes', () => {
  it('converts 1500 to "25"', () => {
    expect(formatMinutes(1500)).toBe('25');
  });

  it('converts 1 to "1" (ceil)', () => {
    expect(formatMinutes(1)).toBe('1');
  });

  it('converts 61 to "2" (ceil)', () => {
    expect(formatMinutes(61)).toBe('2');
  });

  it('converts 0 to "0"', () => {
    expect(formatMinutes(0)).toBe('0');
  });
});

// UT-004: getTodayDate -- returns YYYY-MM-DD
describe('getTodayDate', () => {
  it('returns a string matching YYYY-MM-DD format', () => {
    const result = getTodayDate();
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

// UT-005: getWeekStart -- returns Monday
describe('getWeekStart', () => {
  it('returns Monday for a Saturday (2026-03-21)', () => {
    expect(getWeekStart(new Date('2026-03-21'))).toBe('2026-03-16');
  });

  it('returns Monday for a Sunday (2026-03-22)', () => {
    expect(getWeekStart(new Date('2026-03-22'))).toBe('2026-03-16');
  });

  it('returns same date for a Monday (2026-03-16)', () => {
    expect(getWeekStart(new Date('2026-03-16'))).toBe('2026-03-16');
  });
});

// UT-006: isSameDay -- compares dates
describe('isSameDay', () => {
  it('returns true for same date strings', () => {
    expect(isSameDay('2026-03-21', '2026-03-21')).toBe(true);
  });

  it('returns true for different times on the same day', () => {
    expect(isSameDay('2026-03-21T08:00:00', '2026-03-21T20:00:00')).toBe(true);
  });

  it('returns false for different days', () => {
    expect(isSameDay('2026-03-21', '2026-03-22')).toBe(false);
  });
});

// UT-007: isYesterday -- detects previous day
describe('isYesterday', () => {
  it('returns true when date1 is yesterday relative to date2', () => {
    expect(isYesterday('2026-03-20', new Date('2026-03-21'))).toBe(true);
  });

  it('returns false when dates are the same day', () => {
    expect(isYesterday('2026-03-21', new Date('2026-03-21'))).toBe(false);
  });

  it('returns false when date1 is two days ago', () => {
    expect(isYesterday('2026-03-19', new Date('2026-03-21'))).toBe(false);
  });
});

// UT-008: hashString -- deterministic hash
describe('hashString', () => {
  it('returns a non-negative integer', () => {
    const result = hashString('2026-03-21');
    expect(result).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(result)).toBe(true);
  });

  it('is deterministic (same input -> same output)', () => {
    const a = hashString('2026-03-21');
    const b = hashString('2026-03-21');
    expect(a).toBe(b);
  });

  it('produces different outputs for different inputs', () => {
    const a = hashString('2026-03-21');
    const b = hashString('2026-03-22');
    expect(a).not.toBe(b);
  });

  it('returns 0 for empty string', () => {
    expect(hashString('')).toBe(0);
  });
});

// UT-009: getDailyTier -- tier boundaries
describe('getDailyTier', () => {
  it('returns None for 0 pomodoros', () => {
    expect(getDailyTier(0).name).toBe('None');
  });

  it('returns Owlet for 1 pomodoro', () => {
    expect(getDailyTier(1).name).toBe('Owlet');
  });

  it('returns Fledgling for 4 pomodoros', () => {
    expect(getDailyTier(4).name).toBe('Fledgling');
  });

  it('returns Night Owl for 7 pomodoros', () => {
    expect(getDailyTier(7).name).toBe('Night Owl');
  });

  it('returns Scholar for 10 pomodoros', () => {
    expect(getDailyTier(10).name).toBe('Scholar');
  });

  it('returns Wise for 13 pomodoros', () => {
    expect(getDailyTier(13).name).toBe('Wise');
  });

  it('returns Legendary for 17 pomodoros', () => {
    expect(getDailyTier(17).name).toBe('Legendary');
  });
});

// UT-010: formatDateDisplay -- DD.MM.YY format
describe('formatDateDisplay', () => {
  it('formats "2026-03-21" as "21.03.26"', () => {
    expect(formatDateDisplay('2026-03-21')).toBe('21.03.26');
  });
});

// UT-011: getChestTierName -- tier names
describe('getChestTierName', () => {
  it('returns "Bronze" for tier 1', () => {
    expect(getChestTierName(1)).toBe('Bronze');
  });

  it('returns "Silver" for tier 2', () => {
    expect(getChestTierName(2)).toBe('Silver');
  });

  it('returns "Gold" for tier 3', () => {
    expect(getChestTierName(3)).toBe('Gold');
  });

  it('returns "Obsidian" for tier 4', () => {
    expect(getChestTierName(4)).toBe('Obsidian');
  });

  it('returns "Bronze" for tier 0 (fallback)', () => {
    expect(getChestTierName(0)).toBe('Bronze');
  });

  it('returns "Bronze" for tier 5 (fallback)', () => {
    expect(getChestTierName(5)).toBe('Bronze');
  });
});
