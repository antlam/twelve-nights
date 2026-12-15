import { load, save } from './lib/storage';

// Day N unlocks at local midnight on START_DATE + (N - 1).
// Day 1 = Dec 13, Day 12 = Dec 24 (Christmas Eve), like an advent calendar.
export const START_DATE = '2026-12-13';
export const DAY_COUNT = 12;

const params = new URLSearchParams(location.search);

/**
 * TEMPORARY: unlocks every day for everyone, for grown-up testing.
 * Set back to false before your countdown starts, or the surprise is spoiled!
 */
export const UNLOCK_ALL = false;

/** `?preview=all` unlocks every day (just for that visit). */
export const PREVIEW_ALL = UNLOCK_ALL || params.get('preview') === 'all';

/**
 * Shows the "Test mode" switch on the home page, for testing every game.
 * Set to false before your countdown starts, so nobody can peek!
 */
export const SHOW_TEST_MODE = true;

const TEST_MODE_KEY = 'testMode';
let testMode = PREVIEW_ALL || (SHOW_TEST_MODE && load<boolean>(TEST_MODE_KEY, false));

export const isTestMode = (): boolean => testMode;

/** Opens every door, or goes back to opening them by date. Remembered in this browser. */
export function setTestMode(on: boolean): void {
  testMode = on;
  save(TEST_MODE_KEY, on);
}

/** `?date=2026-12-20` pretends today is that date (keeping the real time of day). */
const DATE_OVERRIDE = /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') ?? '') ? params.get('date') : null;

function ymd(s: string): [number, number, number] {
  const [y, m, d] = s.split('-').map(Number);
  return [y, m, d];
}

export function now(): Date {
  const real = new Date();
  if (!DATE_OVERRIDE) return real;
  const [y, m, d] = ymd(DATE_OVERRIDE);
  return new Date(y, m - 1, d, real.getHours(), real.getMinutes(), real.getSeconds(), real.getMilliseconds());
}

/** Local midnight when a day unlocks. */
export function unlockTime(day: number): Date {
  const [y, m, d] = ymd(START_DATE);
  return new Date(y, m - 1, d + day - 1, 0, 0, 0, 0);
}

export function isUnlocked(day: number): boolean {
  return testMode || now().getTime() >= unlockTime(day).getTime();
}

/** Number of "sleeps" (midnights) until a day unlocks. 0 when already open. */
export function sleepsUntil(day: number): number {
  const n = now();
  const today = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  const diff = unlockTime(day).getTime() - today.getTime();
  return Math.max(0, Math.round(diff / 86_400_000));
}

export function msUntil(day: number): number {
  return Math.max(0, unlockTime(day).getTime() - now().getTime());
}

export const reducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
