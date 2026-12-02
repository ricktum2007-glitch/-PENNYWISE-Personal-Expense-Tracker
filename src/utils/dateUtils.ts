const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Formats a Date into YYYY-MM-DD in the user's local timezone.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string strictly in the local timezone to avoid UTC off-by-one shifts.
 */
export function parseLocalDate(dateStr: string): Date {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return new Date();
  }
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
}

export function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function formatDisplayDate(dateStr: string): string {
  if (!isValidDateString(dateStr)) return dateStr;
  const date = parseLocalDate(dateStr);
  return `${date.getDate()} ${SHORT_MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatShortDate(dateStr: string): string {
  if (!isValidDateString(dateStr)) return dateStr;
  const date = parseLocalDate(dateStr);
  return `${date.getDate()} ${SHORT_MONTH_NAMES[date.getMonth()]}`;
}

export function getMonthName(month: number): string {
  return MONTH_NAMES[Math.max(0, Math.min(11, month - 1))] ?? '';
}

export function getShortMonthName(month: number): string {
  return SHORT_MONTH_NAMES[Math.max(0, Math.min(11, month - 1))] ?? '';
}

export function getMonthYearLabel(month: number, year: number): string {
  return `${getMonthName(month)} ${year}`;
}

export function getDaysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

export function getYearMonthFromDateStr(dateStr: string): { year: number; month: number; day: number } {
  const [year, month, day] = dateStr.split('-').map(Number);
  return {
    year: year || new Date().getFullYear(),
    month: month || new Date().getMonth() + 1,
    day: day || 1,
  };
}

export function shiftMonth(month: number, year: number, delta: number): { month: number; year: number } {
  const dt = new Date(year, month - 1 + delta, 1);
  return {
    month: dt.getMonth() + 1,
    year: dt.getFullYear(),
  };
}

export function shiftDateByDays(dateStr: string, daysDelta: number): string {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + daysDelta);
  return getLocalDateString(dt);
}

/**
 * Returns the Monday-to-Sunday week range containing the given local date string.
 */
export function getWeekRange(anchorDateStr: string): {
  startDate: string;
  endDate: string;
  days: { date: string; weekday: string; label: string }[];
} {
  const anchor = parseLocalDate(anchorDateStr);
  const dayOfWeek = anchor.getDay(); // 0=Sun..6=Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() + diffToMonday);

  const days: { date: string; weekday: string; label: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = getLocalDateString(d);
    days.push({
      date: dateStr,
      weekday: SHORT_WEEKDAYS[d.getDay()],
      label: `${SHORT_WEEKDAYS[d.getDay()]} ${d.getDate()}`,
    });
  }

  return {
    startDate: days[0].date,
    endDate: days[6].date,
    days,
  };
}

export function getDaysUntil(targetDateStr: string): number | null {
  if (!isValidDateString(targetDateStr)) return null;
  const today = parseLocalDate(getLocalDateString());
  const target = parseLocalDate(targetDateStr);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getCurrentMonthYear(): { month: number; year: number } {
  const now = new Date();
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
}
