// Formats a Date object or timestamp as YYYY-MM-DD in local time
export function formatDate(date = new Date()) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Returns the date string for today
export function getTodayDateString() {
  return formatDate(new Date());
}

// User friendly label for a date (e.g. "Today", "Yesterday", "Oct 28")
export function formatFriendlyDate(dateStr) {
  if (!dateStr) return '';
  const todayStr = getTodayDateString();
  if (dateStr === todayStr) return 'Today';

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === formatDate(yesterday)) return 'Yesterday';

  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

// Returns the 7 days (Monday through Sunday) for the current week containing baseDate
export function getCurrentWeekDays(baseDate = new Date()) {
  const current = new Date(baseDate);
  current.setHours(0, 0, 0, 0);

  // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const dayOfWeek = current.getDay();
  // Distance to Monday: Sunday (0) -> -6, Monday (1) -> 0, Tuesday (2) -> -1, etc.
  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(current);
  monday.setDate(current.getDate() + distanceToMonday);

  const todayStr = getTodayDateString();
  const week = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = formatDate(d);

    week.push({
      dateStr,
      dayInitial: d.toLocaleDateString(undefined, { weekday: 'narrow' }).toUpperCase(), // 'M', 'T', 'W', etc.
      dayShort: d.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase(),     // 'MON', 'TUE', etc.
      dayNumber: String(d.getDate()),
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr,
    });
  }

  return week;
}

// Returns a 2D array of weeks (each row = 7 days, Sunday through Saturday)
export function getWeeksGrid(weeksCount = 5, baseDate = new Date()) {
  const current = new Date(baseDate);
  current.setHours(0, 0, 0, 0);

  // Sunday of the current week (0 = Sunday)
  const currentSunday = new Date(current);
  currentSunday.setDate(current.getDate() - current.getDay());

  // Starting Sunday (weeksCount - 1 weeks earlier)
  const startSunday = new Date(currentSunday);
  startSunday.setDate(currentSunday.getDate() - (weeksCount - 1) * 7);

  const todayStr = getTodayDateString();
  const weeks = [];

  for (let w = 0; w < weeksCount; w++) {
    const row = [];
    for (let d = 0; d < 7; d++) {
      const dateObj = new Date(startSunday);
      dateObj.setDate(startSunday.getDate() + w * 7 + d);
      const dateStr = formatDate(dateObj);

      row.push({
        dateStr,
        isToday: dateStr === todayStr,
        isFuture: dateStr > todayStr,
      });
    }
    weeks.push(row);
  }

  return weeks;
}

// Returns how many Sunday-aligned weeks exist from startDateStr to baseDate (at least minWeeks)
export function getWeeksCountFromStart(
  startDateStr,
  minWeeks = 12,
  baseDate = new Date()
) {
  if (!startDateStr) return minWeeks;
  const [y, m, d] = startDateStr.split('-').map(Number);
  if (!y || !m || !d) return minWeeks;

  const startDate = new Date(y, m - 1, d);
  startDate.setHours(0, 0, 0, 0);
  const startSunday = new Date(startDate);
  startSunday.setDate(startDate.getDate() - startDate.getDay());

  const current = new Date(baseDate);
  current.setHours(0, 0, 0, 0);
  const currentSunday = new Date(current);
  currentSunday.setDate(current.getDate() - current.getDay());

  const diffDays = Math.round(
    (currentSunday.getTime() - startSunday.getTime()) / (1000 * 60 * 60 * 24)
  );
  const weeksCount = Math.floor(diffDays / 7) + 1;

  return Math.max(minWeeks, weeksCount);
}

// Returns calendar cells (leading nulls + day objects) for a given year & 0-indexed month (Sun–Sat)
export function getMonthCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = getTodayDateString();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    const dateStr = formatDate(d);
    cells.push({
      day,
      dateStr,
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr,
    });
  }
  return cells;
}

