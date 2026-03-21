// transition.js - Phase transition page logic

import { Gamification, LEVEL_TITLES } from '../js/gamification.js';

const LEVEL_EMOJIS = {
  owl: ['🐣', '🦉', '🦉', '🦅', '🦉', '🦢', '👻', '👑'],
  corvid: ['🐣', '🐦', '🐦‍⬛', '🐦‍⬛', '🪶', '🐦‍⬛', '🔮', '🌌']
};

async function init() {
  const response = await chrome.runtime.sendMessage({ action: 'getFullState' });
  const { session, settings, game, today, dailyChallenge, timerState } = response;

  const completedType = session.completedType;
  if (!completedType) {
    // Nothing to show, close tab
    window.close();
    return;
  }

  // Banner
  const banner = document.getElementById('completeBanner');
  const config = {
    focus: {
      icon: '🎉',
      title: 'Focus Complete!',
      subtitle: 'Great work! Time to take a break.',
      bannerClass: 'focus-complete'
    },
    short_break: {
      icon: '⏰',
      title: 'Break Over!',
      subtitle: 'Ready to get back to work?',
      bannerClass: 'break-complete'
    },
    long_break: {
      icon: '🔋',
      title: 'Long Break Over!',
      subtitle: 'Fully recharged — let\'s go!',
      bannerClass: 'break-complete'
    }
  };

  const c = config[completedType] || config.focus;
  document.getElementById('completeIcon').textContent = c.icon;
  document.getElementById('completeTitle').textContent = c.title;
  document.getElementById('completeSubtitle').textContent = c.subtitle;
  banner.classList.add(c.bannerClass);

  // Progress stats
  document.getElementById('pomodoroCount').textContent = today.pomodoros;
  document.getElementById('focusMinutes').textContent = today.focusMinutes;
  document.getElementById('streakDays').textContent = game.streak.current;
  document.getElementById('personalBest').textContent = game.personalBest.pomodoros;

  // Level / XP
  const path = settings.selectedPath || 'owl';
  const levelIndex = Math.min(game.currentLevel - 1, 7);
  document.getElementById('levelEmoji').textContent = LEVEL_EMOJIS[path][levelIndex];
  document.getElementById('levelText').textContent = `Lv.${game.currentLevel} ${LEVEL_TITLES[path][levelIndex]}`;
  const progress = Gamification.getLevelProgress(game.totalXP);
  document.getElementById('xpBar').style.width = `${progress}%`;
  document.getElementById('xpLabel').textContent = `${progress}% to next level`;

  // Challenge
  if (dailyChallenge) {
    document.getElementById('challengeName').textContent = dailyChallenge.name;
    const p = Math.min(dailyChallenge.progress, dailyChallenge.target);
    document.getElementById('challengeProgress').textContent = `${p}/${dailyChallenge.target}`;
    const pct = Math.round((p / dailyChallenge.target) * 100);
    const bar = document.getElementById('challengeBar');
    bar.style.width = `${pct}%`;
    if (dailyChallenge.completed) bar.classList.add('completed');
  }

  // Action button
  const nextType = timerState.timerType || 'focus';
  const btn = document.getElementById('actionBtn');
  const nextConfig = {
    focus: { text: 'Start Focus', className: 'btn btn-primary btn-large action-btn' },
    short_break: { text: 'Start Break', className: 'btn btn-success btn-large action-btn' },
    long_break: { text: 'Start Long Break', className: 'btn btn-info btn-large action-btn' }
  };
  const n = nextConfig[nextType] || nextConfig.focus;
  btn.textContent = n.text;
  btn.className = n.className;

  btn.addEventListener('click', async () => {
    // Dismiss completion and start next timer
    await chrome.runtime.sendMessage({ action: 'dismissComplete' });

    const durations = {
      focus: settings.focusDuration,
      short_break: settings.shortBreakDuration,
      long_break: settings.longBreakDuration
    };

    await chrome.runtime.sendMessage({
      action: 'start',
      duration: durations[nextType],
      type: nextType
    });

    // Close this tab
    window.close();
  });
}

document.addEventListener('DOMContentLoaded', init);
