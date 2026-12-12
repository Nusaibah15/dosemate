import { dosesUpTo } from "./schedule.js";

// For each dose the latest log wins (for example snoozed, then taken)
function latestStatuses(logs) {
  const latest = {};
  for (const log of logs) {
    const key = `${log.drugId}|${log.date}|${log.scheduledTime}`;
    const time = log.loggedAt?.toMillis ? log.loggedAt.toMillis() : Date.now();
    if (!latest[key] || time >= latest[key].time) {
      latest[key] = { status: log.status, time };
    }
  }
  return latest;
}

export function adherenceStats(drugs, logs, now = new Date()) {
  const latest = latestStatuses(logs);
  let due = 0;
  let taken = 0;
  for (const drug of drugs) {
    for (const dose of dosesUpTo(drug, now)) {
      due++;
      const entry = latest[`${dose.drugId}|${dose.date}|${dose.scheduledTime}`];
      if (entry?.status === "taken") taken++;
    }
  }
  const percent = due === 0 ? null : Math.round((taken / due) * 100);
  return { due, taken, missed: due - taken, percent };
}

// Every dose due so far with its latest status, newest first.
// A dose with no log counts as missed.
export function doseHistory(drugs, logs, now = new Date()) {
  const latest = latestStatuses(logs);
  const rows = [];
  for (const drug of drugs) {
    for (const dose of dosesUpTo(drug, now)) {
      const entry = latest[`${dose.drugId}|${dose.date}|${dose.scheduledTime}`];
      rows.push({ ...dose, status: entry ? entry.status : "missed" });
    }
  }
  return rows.sort((a, b) =>
    (b.date + b.scheduledTime).localeCompare(a.date + a.scheduledTime)
  );
}
