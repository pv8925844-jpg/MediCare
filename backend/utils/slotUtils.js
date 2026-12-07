export const MIN_BOOKING_DATE = "2026-12-09";

export const DEFAULT_SLOT_TIMES = [
  "09:30 AM",
  "10:30 AM",
  "11:30 AM",
  "02:30 PM",
  "04:00 PM",
];

/**
 * Formats a Date instance as YYYY-MM-DD in local time.
 */
export const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Parses a YYYY-MM-DD string into a local Date at midnight.
 */
const parseLocalDate = (dateStr) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
};

/**
 * Returns tomorrow's YYYY-MM-DD date, floored at MIN_BOOKING_DATE (2026-12-09).
 */
export const getMinUpcomingDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = formatLocalDate(tomorrow);
  return tomorrowStr > MIN_BOOKING_DATE ? tomorrowStr : MIN_BOOKING_DATE;
};

/**
 * Returns a YYYY-MM-DD date offset by `offsetDays` from getMinUpcomingDate().
 */
export const getUpcomingDate = (offsetDays = 0) => {
  const base = parseLocalDate(getMinUpcomingDate());
  base.setDate(base.getDate() + offsetDays);
  return formatLocalDate(base);
};

/**
 * Generates `days` consecutive upcoming slot objects starting from getMinUpcomingDate().
 */
export const generateUpcomingSlots = (days = 10) => {
  const slots = [];
  for (let i = 0; i < days; i += 1) {
    slots.push({
      date: getUpcomingDate(i),
      times: [...DEFAULT_SLOT_TIMES],
    });
  }
  return slots;
};

/**
 * Filters stored slots to upcoming dates (>= getMinUpcomingDate()) sorted chronologically.
 * Falls back to freshly generated upcoming slots if none remain.
 */
export const normalizeUpcomingSlots = (slots, fallbackDays = 10) => {
  const minDate = getMinUpcomingDate();
  const upcoming = Array.isArray(slots)
    ? slots
        .filter((s) => s && typeof s.date === "string" && s.date >= minDate)
        .sort((a, b) => a.date.localeCompare(b.date))
    : [];

  return upcoming.length > 0 ? upcoming : generateUpcomingSlots(fallbackDays);
};
