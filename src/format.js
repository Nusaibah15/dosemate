import { dateKey, timeKey } from "./schedule.js";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "20:00" -> "8:00 pm"
export function formatTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

// "2026-12-17" -> "Thu 17 Dec"
export function formatDate(key) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return `${DAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

// A moment in time (milliseconds) -> "Thu 17 Dec, 3:12 pm"
export function formatDateTime(ms) {
  const date = new Date(ms);
  return `${formatDate(dateKey(date))}, ${formatTime(timeKey(date))}`;
}

// "8:00 pm" if it is today, otherwise "Fri 18 Dec, 2:00 am"
export function formatWhen(ms, now = new Date()) {
  const date = new Date(ms);
  if (dateKey(date) === dateKey(now)) return formatTime(timeKey(date));
  return formatDateTime(ms);
}

// When a drug was added, for example "Thu 17 Dec, 3:12 pm"
export function addedLabel(drug) {
  const created = drug.createdAt?.toMillis ? drug.createdAt.toMillis() : null;
  if (created) return formatDateTime(created);
  return drug.startDate ? formatDate(drug.startDate) : "";
}
