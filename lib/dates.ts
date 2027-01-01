const DAY_MS = 86_400_000;

export const MONTH_NAMES_SHORT = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

export const MONTH_NAMES_LONG = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

export const WEEKDAY_NAMES_SHORT = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

// Column headers for calendars, where weeks start on Monday.
export const WEEKDAY_INITIALS = ["mo", "tu", "we", "th", "fr", "sa", "su"];

// How many days into its week a date is: Monday is 0, Sunday is 6.
// (Date.getDay() counts from Sunday instead.)
export function weekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Today in the timezone this code runs in, so only use it in the browser. On
// the server use getToday() from lib/timezone, which knows the user's timezone.
export function todayISO(): string {
  return toISODate(new Date());
}

export const TIMEZONE_COOKIE = "timezone";

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

// The calendar date (YYYY-MM-DD) a moment falls on in the given timezone.
export function dateInTimeZone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function dayNumber(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  return Date.UTC(year, month - 1, day) / DAY_MS;
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return toISODate(parseISODate(value)) === value;
}

export function relativeDayLabel(iso: string, today: string): string {
  const diff = dayNumber(today) - dayNumber(iso);
  if (diff <= 0) return "today";
  if (diff === 1) return "yesterday";
  return `${diff} days ago`;
}

// Short "how long ago" label for feeds. `now` is passed in so server and client
// render the same text.
export function timeAgoLabel(iso: string, now: string): string {
  const minutes = Math.floor(
    (new Date(now).getTime() - new Date(iso).getTime()) / 60_000,
  );
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const date = new Date(iso);
  return `${MONTH_NAMES_SHORT[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

export function dayHeading(iso: string, today: string): string {
  const diff = dayNumber(today) - dayNumber(iso);
  if (diff === 0) return "today";
  if (diff === 1) return "yesterday";

  const date = parseISODate(iso);
  const sameYear = date.getFullYear() === parseISODate(today).getFullYear();
  const year = sameYear ? "" : ` ${date.getFullYear()}`;
  return `${WEEKDAY_NAMES_SHORT[date.getDay()]} · ${MONTH_NAMES_SHORT[date.getMonth()]} ${date.getDate()}${year}`;
}

export function monthGrid(year: number, month: number): (string | null)[] {
  const dayCount = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array(
    weekdayIndex(new Date(year, month, 1)),
  ).fill(null);

  for (let day = 1; day <= dayCount; day++) {
    cells.push(toISODate(new Date(year, month, day)));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}
