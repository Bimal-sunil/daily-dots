export const FREQUENCY_TYPES = [
  { id: "daily", label: "EVERYDAY" },
  { id: "week_days", label: "DAYS OF WEEK" },
  { id: "month_days", label: "DAYS OF MONTH" },
  { id: "period", label: "PER PERIOD" },
];

export const WEEK_DAY_OPTIONS = [
  { value: 0, label: "SUN" },
  { value: 1, label: "MON" },
  { value: 2, label: "TUE" },
  { value: 3, label: "WED" },
  { value: 4, label: "THU" },
  { value: 5, label: "FRI" },
  { value: 6, label: "SAT" },
];

export function normalizeFrequency(freq) {
  if (!freq || !freq.type) {
    return {
      type: "daily",
      weekDays: [],
      monthDays: [],
      periodCount: 3,
      periodUnit: "week",
    };
  }
  return {
    type: freq.type || "daily",
    weekDays: Array.isArray(freq.weekDays) ? freq.weekDays : [],
    monthDays: Array.isArray(freq.monthDays) ? freq.monthDays : [],
    periodCount: Number(freq.periodCount) > 0 ? Number(freq.periodCount) : 3,
    periodUnit: freq.periodUnit === "month" ? "month" : "week",
  };
}

export function isHabitScheduledForDate(habit, dateStr) {
  const freq = normalizeFrequency(habit?.frequency);
  if (freq.type === "daily" || freq.type === "period") {
    return true;
  }
  if (!dateStr) return true;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);

  if (freq.type === "week_days") {
    return freq.weekDays.length === 0 || freq.weekDays.includes(dateObj.getDay());
  }
  if (freq.type === "month_days") {
    return freq.monthDays.length === 0 || freq.monthDays.includes(dateObj.getDate());
  }
  return true;
}

export function formatFrequencyLabel(freq) {
  const normalized = normalizeFrequency(freq);

  if (normalized.type === "daily") {
    return "EVERYDAY";
  }

  if (normalized.type === "week_days") {
    if (normalized.weekDays.length === 0 || normalized.weekDays.length === 7) {
      return "EVERYDAY";
    }
    const sorted = [...normalized.weekDays].sort((a, b) => a - b);
    return sorted
      .map((d) => WEEK_DAY_OPTIONS.find((opt) => opt.value === d)?.label || "")
      .filter(Boolean)
      .join(" · ");
  }

  if (normalized.type === "month_days") {
    if (normalized.monthDays.length === 0) {
      return "MONTHLY";
    }
    const sorted = [...normalized.monthDays].sort((a, b) => a - b);
    if (sorted.length <= 4) {
      return `DAY ${sorted.join(", ")}`;
    }
    return `${sorted.length} DAYS/MO`;
  }

  if (normalized.type === "period") {
    const unit = normalized.periodUnit === "month" ? "MONTH" : "WEEK";
    return `${normalized.periodCount}× / ${unit}`;
  }

  return "EVERYDAY";
}
