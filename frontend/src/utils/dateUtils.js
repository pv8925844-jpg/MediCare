export const MIN_BOOKING_FLOOR = "2026-12-09";

export const DEFAULT_SLOT_TIMES = [
  "09:30 AM",
  "10:30 AM",
  "11:30 AM",
  "02:30 PM",
  "04:00 PM",
];

/**
 * Formats a Date object as YYYY-MM-DD in local time.
 */
export function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a local Date at midnight.
 */
function parseLocalDate(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Returns tomorrow's date (YYYY-MM-DD), floored at MIN_BOOKING_FLOOR (2026-12-09).
 */
export function getMinBookingDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = formatLocalDate(tomorrow);
  return tomorrowStr > MIN_BOOKING_FLOOR ? tomorrowStr : MIN_BOOKING_FLOOR;
}

/**
 * Generates `days` upcoming YYYY-MM-DD dates starting from getMinBookingDate().
 */
export function generateUpcomingDates(days = 10) {
  const base = parseLocalDate(getMinBookingDate());
  const dates = [];
  for (let i = 0; i < days; i += 1) {
    const next = new Date(base);
    next.setDate(base.getDate() + i);
    dates.push(formatLocalDate(next));
  }
  return dates;
}

/**
 * Generates `days` upcoming slot objects ({ date, times }) starting from getMinBookingDate().
 */
export function generateUpcomingSlots(days = 10) {
  return generateUpcomingDates(days).map((date) => ({
    date,
    times: [...DEFAULT_SLOT_TIMES],
  }));
}

/**
 * Filters raw slots from the API to upcoming dates (>= getMinBookingDate()) sorted chronologically.
 * Falls back to dynamically generated upcoming slots if none remain.
 */
export function getUpcomingSlots(rawSlots, fallbackDays = 10) {
  const minDate = getMinBookingDate();
  const validSlots = Array.isArray(rawSlots)
    ? rawSlots
        .filter((s) => s && typeof s.date === "string" && s.date >= minDate)
        .sort((a, b) => a.date.localeCompare(b.date))
    : [];

  return validSlots.length > 0 ? validSlots : generateUpcomingSlots(fallbackDays);
}

/**
 * Formats a YYYY-MM-DD string into a friendly short label (e.g., "Wed, Dec 9").
 */
export function formatShortDateLabel(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}
