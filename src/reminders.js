import { todaysDoses } from "./schedule.js";

export function doseKey(dose) {
  return `${dose.drugId}|${dose.date}|${dose.scheduledTime}`;
}

// Doses whose time passed within the last few minutes and are not yet notified
export function dueDoses(drugs, now = new Date(), notified = new Set(), windowMinutes = 5) {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  return todaysDoses(drugs, now).filter((dose) => {
    const [h, m] = dose.scheduledTime.split(":").map(Number);
    const diff = nowMin - (h * 60 + m);
    return diff >= 0 && diff <= windowMinutes && !notified.has(doseKey(dose));
  });
}

export function isTaken(logs, dose) {
  return logs.some(
    (l) =>
      l.drugId === dose.drugId &&
      l.date === dose.date &&
      l.scheduledTime === dose.scheduledTime &&
      l.status === "taken"
  );
}
