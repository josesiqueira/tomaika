// utils.js - Shared utility functions

/**
 * Format seconds into MM:SS string
 */
export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format seconds into just minutes
 */
export function formatMinutes(seconds) {
  return Math.ceil(seconds / 60).toString();
}

/**
 * Get today's date as YYYY-MM-DD string
 */
export function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Get the start of the current week (Monday) as YYYY-MM-DD
 */
export function getWeekStart(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
  d.setDate(diff);
  return d.toISOString().split('T')[0];
}

/**
 * Check if two dates are the same day
 */
export function isSameDay(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return d1.toISOString().split('T')[0] === d2.toISOString().split('T')[0];
}

/**
 * Check if date1 is yesterday relative to date2
 */
export function isYesterday(date1, date2 = new Date()) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  d2.setDate(d2.getDate() - 1);
  return isSameDay(d1, d2);
}

/**
 * Generate a simple hash from a string (for seeding)
 */
export function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

/**
 * Get daily tier based on pomodoro count
 */
export function getDailyTier(pomodoros) {
  if (pomodoros >= 17) return { name: 'Legendary', icon: '🏆' };
  if (pomodoros >= 13) return { name: 'Wise', icon: '🎓' };
  if (pomodoros >= 10) return { name: 'Scholar', icon: '📚' };
  if (pomodoros >= 7) return { name: 'Night Owl', icon: '🦉' };
  if (pomodoros >= 4) return { name: 'Fledgling', icon: '🐣' };
  if (pomodoros >= 1) return { name: 'Owlet', icon: '🥚' };
  return { name: 'None', icon: '💤' };
}

/**
 * Format a date for display
 */
export function formatDateDisplay(dateStr) {
  const date = new Date(dateStr);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear().toString().slice(-2);
  return `${day}.${month}.${year}`;
}

/**
 * Get chest tier name
 */
export function getChestTierName(tier) {
  const names = ['Bronze', 'Silver', 'Gold', 'Obsidian'];
  return names[tier - 1] || 'Bronze';
}
