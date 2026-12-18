import { dosesUpTo, doseKey } from "./schedule.js";

// For each dose the latest log wins (for example snoozed, then taken)
export function latestLogs(logs) {
  const latest = {};
  for (const log of logs) {
    const key = `${log.drugId}|${log.date}|${log.scheduledTime}`;
    const time = log.loggedAt?.toMillis ? log.loggedAt.toMillis() : Date.now();
    if (!latest[key] || time >= latest[key].time) {
      latest[key] = { status: log.status, snoozeUntil: log.snoozeUntil ?? null, time };
    }
  }
  return latest;
}

// Where a dose stands right now:
//   upcoming - its time has not come yet, so it cannot be logged
//   due      - open: it can be taken until the next dose is due
//   snoozed  - waiting for the snooze to end
//   taken    - logged as taken
//   missed   - logged as missed, or the next dose came and it was not taken
export function doseState(dose, entry, now = new Date()) {
  const t = now.getTime();
  if (entry?.status === "taken") return "taken";
  if (entry?.status === "missed") return "missed";
  if (t < dose.dueAt) return "upcoming";
  if (t >= dose.endAt) return "missed";
  if (entry?.status === "snoozed" && entry.snoozeUntil && t < entry.snoozeUntil) {
    return "snoozed";
  }
  return "due";
}

function percentOf(taken, due) {
  return due === 0 ? null : Math.round((taken / due) * 100);
}

// Adherence = doses taken / doses due so far x 100.
// Every dose is counted on its own, so two drugs due at the same time
// are two doses. perDrug has the same numbers for each drug.
export function adherenceStats(drugs, logs, now = new Date()) {
  const latest = latestLogs(logs);
  let due = 0;
  let taken = 0;
  const perDrug = {};
  for (const drug of drugs) {
    let drugDue = 0;
    let drugTaken = 0;
    for (const dose of dosesUpTo(drug, now)) {
      drugDue++;
      if (doseState(dose, latest[doseKey(dose)], now) === "taken") drugTaken++;
    }
    perDrug[drug.id] = {
      due: drugDue,
      taken: drugTaken,
      percent: percentOf(drugTaken, drugDue),
    };
    due += drugDue;
    taken += drugTaken;
  }
  return { due, taken, missed: due - taken, percent: percentOf(taken, due), perDrug };
}

// Every dose due so far with where it stands, newest first
export function doseHistory(drugs, logs, now = new Date()) {
  const latest = latestLogs(logs);
  const rows = [];
  for (const drug of drugs) {
    for (const dose of dosesUpTo(drug, now)) {
      rows.push({ ...dose, status: doseState(dose, latest[doseKey(dose)], now) });
    }
  }
  return rows.sort((a, b) => b.dueAt - a.dueAt);
}
