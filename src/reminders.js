import { todaysDoses, doseKey } from "./schedule.js";
import { latestLogs, doseState } from "./adherence.js";

// Reminders to show right now. There are two kinds:
//   "due"    - a dose time arrived in the last few minutes
//   "snooze" - a snooze ended in the last few minutes and the dose is still open
// `notified` remembers what was already shown, so nothing repeats.
export function remindersDue(drugs, logs, now = new Date(), notified = new Set(), windowMinutes = 5) {
  const t = now.getTime();
  const windowMs = windowMinutes * 60 * 1000;
  const latest = latestLogs(logs);
  const reminders = [];

  for (const dose of todaysDoses(drugs, now)) {
    const entry = latest[doseKey(dose)];
    if (doseState(dose, entry, now) !== "due") continue;

    const key = doseKey(dose);
    if (t - dose.dueAt <= windowMs && !notified.has(key)) {
      reminders.push({ key, dose, kind: "due" });
    }

    if (entry?.status === "snoozed" && entry.snoozeUntil) {
      const sinceSnoozeEnded = t - entry.snoozeUntil;
      const snoozeKey = `${key}|${entry.snoozeUntil}`;
      if (sinceSnoozeEnded >= 0 && sinceSnoozeEnded <= windowMs && !notified.has(snoozeKey)) {
        reminders.push({ key: snoozeKey, dose, kind: "snooze" });
      }
    }
  }
  return reminders;
}
