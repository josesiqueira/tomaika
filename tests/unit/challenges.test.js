import { Challenges, DAILY_CHALLENGES, WEEKLY_CHALLENGES } from '../../js/challenges.js';

// UT-033: selectDailyChallenge -- deterministic selection
describe('UT-033: selectDailyChallenge deterministic', () => {
  it('should return a valid challenge from DAILY_CHALLENGES', () => {
    const challenge = Challenges.selectDailyChallenge('2026-03-21');
    expect(DAILY_CHALLENGES).toContainEqual(challenge);
  });

  it('should return the same challenge for the same date', () => {
    const c1 = Challenges.selectDailyChallenge('2026-03-21');
    const c2 = Challenges.selectDailyChallenge('2026-03-21');
    expect(c1).toEqual(c2);
  });

  it('may return different challenges for different dates', () => {
    const dates = [
      '2026-03-21', '2026-03-22', '2026-03-23',
      '2026-03-24', '2026-03-25', '2026-03-26',
      '2026-03-27', '2026-03-28', '2026-03-29',
      '2026-03-30',
    ];
    const challenges = dates.map(d => Challenges.selectDailyChallenge(d));
    const uniqueIds = new Set(challenges.map(c => c.id));
    // With 10 dates and 10 challenges, we should get at least 2 different ones
    expect(uniqueIds.size).toBeGreaterThan(1);
  });
});

// UT-034: selectWeeklyChallenge -- deterministic selection
describe('UT-034: selectWeeklyChallenge deterministic', () => {
  it('should return a valid challenge from WEEKLY_CHALLENGES', () => {
    const challenge = Challenges.selectWeeklyChallenge('2026-03-16');
    expect(WEEKLY_CHALLENGES).toContainEqual(challenge);
  });

  it('should return the same challenge for the same week start', () => {
    const c1 = Challenges.selectWeeklyChallenge('2026-03-16');
    const c2 = Challenges.selectWeeklyChallenge('2026-03-16');
    expect(c1).toEqual(c2);
  });
});

// UT-035: getChallengeDisplayInfo -- progress percentage
describe('UT-035: getChallengeDisplayInfo progress percentage', () => {
  it('should calculate progress percentage correctly', () => {
    const info = Challenges.getChallengeDisplayInfo({
      name: 'Sprinter',
      description: 'Complete 6 pomodoros today',
      progress: 3,
      target: 6,
      completed: false,
      xpReward: 50,
    });

    expect(info.progressPercent).toBe(50);
    expect(info.name).toBe('Sprinter');
    expect(info.progress).toBe(3);
    expect(info.target).toBe(6);
    expect(info.completed).toBe(false);
    expect(info.xpReward).toBe(50);
  });

  it('should cap progress percentage at 100 when progress exceeds target', () => {
    const info = Challenges.getChallengeDisplayInfo({
      name: 'Test',
      description: 'Test',
      progress: 10,
      target: 6,
      completed: true,
      xpReward: 50,
    });

    expect(info.progressPercent).toBe(100);
  });

  it('should return null for null challenge', () => {
    const info = Challenges.getChallengeDisplayInfo(null);
    expect(info).toBeNull();
  });
});

// UT-036: getChallengeDisplayInfo -- completed challenge
describe('UT-036: getChallengeDisplayInfo completed', () => {
  it('should show 100% and completed true for a finished challenge', () => {
    const info = Challenges.getChallengeDisplayInfo({
      name: 'Sprinter',
      description: 'Complete 6 pomodoros today',
      progress: 6,
      target: 6,
      completed: true,
      xpReward: 50,
    });

    expect(info.progressPercent).toBe(100);
    expect(info.completed).toBe(true);
  });
});
