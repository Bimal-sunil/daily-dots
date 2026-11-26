import { formatDate, getTodayDateString } from './date';
import { isHabitScheduledForDate, normalizeFrequency } from './frequency';

function parseDateStr(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setHours(0, 0, 0, 0);
  return dt;
}

function getWeekStartStr(dateObj) {
  const d = new Date(dateObj);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay()); // Sunday start
  return formatDate(d);
}

function getMonthKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/**
 * Formats a streak count with its frequency-appropriate unit.
 */
export function formatStreak(count, unit = 'day', compact = false) {
  if (compact) {
    const suffix = unit === 'week' ? 'w' : unit === 'month' ? 'm' : 'd';
    return `${count}${suffix}`;
  }
  const plural = count === 1 ? unit : `${unit}s`;
  return `${count} ${plural}`;
}

/**
 * Calculates current streak and best streak from a habit's history & frequency.
 * - daily: consecutive calendar days
 * - week_days / month_days: consecutive scheduled days (unscheduled days don't break streak)
 * - period (week / month): consecutive weeks or months meeting periodCount
 */
export function calculateStreaks(history = {}, frequency = null) {
  const freq = normalizeFrequency(frequency);
  const todayStr = getTodayDateString();
  const completedDateStrings = Array.from(
    new Set(
      Object.keys(history).filter(
        (dateStr) => Boolean(history[dateStr]) && dateStr <= todayStr
      )
    )
  ).sort();

  const unit =
    freq.type === 'period'
      ? freq.periodUnit === 'month'
        ? 'month'
        : 'week'
      : 'day';

  if (completedDateStrings.length === 0) {
    return { currentStreak: 0, bestStreak: 0, unit };
  }

  const todayDate = parseDateStr(todayStr);

  if (freq.type === 'period') {
    return {
      ...calculatePeriodStreaks(completedDateStrings, freq, todayDate),
      unit,
    };
  }

  const completedSet = new Set(completedDateStrings);
  const cursor = parseDateStr(completedDateStrings[0]);
  const habitProxy = { frequency: freq };

  let bestStreak = 0;
  let running = 0;

  while (cursor <= todayDate) {
    const dateStr = formatDate(cursor);
    if (completedSet.has(dateStr)) {
      running++;
      if (running > bestStreak) bestStreak = running;
    } else if (
      dateStr !== todayStr &&
      isHabitScheduledForDate(habitProxy, dateStr)
    ) {
      running = 0;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return { currentStreak: running, bestStreak, unit };
}

function calculatePeriodStreaks(completedDateStrings, freq, todayDate) {
  const isMonth = freq.periodUnit === 'month';
  const target = freq.periodCount || 1;
  const countsByPeriod = {};

  for (const dateStr of completedDateStrings) {
    const d = parseDateStr(dateStr);
    const key = isMonth ? getMonthKey(d) : getWeekStartStr(d);
    countsByPeriod[key] = (countsByPeriod[key] || 0) + 1;
  }

  const cursor = parseDateStr(completedDateStrings[0]);
  const currentKey = isMonth
    ? getMonthKey(todayDate)
    : getWeekStartStr(todayDate);

  const periodKeys = [];
  if (isMonth) {
    cursor.setDate(1);
    const endMonth = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1);
    while (cursor <= endMonth) {
      periodKeys.push(getMonthKey(cursor));
      cursor.setMonth(cursor.getMonth() + 1);
    }
  } else {
    cursor.setDate(cursor.getDate() - cursor.getDay());
    const endWeek = new Date(todayDate);
    endWeek.setDate(endWeek.getDate() - endWeek.getDay());
    while (cursor <= endWeek) {
      periodKeys.push(formatDate(cursor));
      cursor.setDate(cursor.getDate() + 7);
    }
  }

  let bestStreak = 0;
  let running = 0;
  for (const key of periodKeys) {
    if ((countsByPeriod[key] || 0) >= target) {
      running++;
      if (running > bestStreak) bestStreak = running;
    } else if (key !== currentKey) {
      running = 0;
    }
  }

  return { currentStreak: running, bestStreak };
}
