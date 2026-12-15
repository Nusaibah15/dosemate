// Local date as YYYY-MM-DD
export function dateKey(date = new Date()) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

// Dose times for a drug, spread evenly from 08:00 to 20:00
export function scheduledTimes(timesPerDay) {
  const n = Math.max(1, Math.min(Number(timesPerDay) || 1, 10));
  if (n === 1) return ["08:00"];
  const start = 8 * 60;
  const end = 20 * 60;
  const step = (end - start) / (n - 1);
  return Array.from({ length: n }, (_, i) => {
    const mins = Math.round((start + i * step) / 5) * 5;
    const h = String(Math.floor(mins / 60)).padStart(2, "0");
    const m = String(mins % 60).padStart(2, "0");
    return `${h}:${m}`;
  });
}

function parseKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Every scheduled dose of one drug that is due by `now`
export function dosesUpTo(drug, now = new Date()) {
  if (!drug.startDate) return [];
  const start = parseKey(drug.startDate);
  const doses = [];
  for (let day = 0; day < drug.durationDays; day++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + day);
    for (const time of scheduledTimes(drug.timesPerDay)) {
      const [h, m] = time.split(":").map(Number);
      const due = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m);
      if (due <= now) {
        doses.push({
          drugId: drug.id,
          drugName: drug.name,
          dosage: drug.dosage,
          date: dateKey(date),
          scheduledTime: time,
        });
      }
    }
  }
  return doses;
}

// Today's doses for all drugs, in time order
export function todaysDoses(drugs, now = new Date()) {
  const today = dateKey(now);
  const todayStart = parseKey(today);
  return drugs
    .flatMap((drug) => {
      if (!drug.startDate) return [];
      const dayIndex = Math.round((todayStart - parseKey(drug.startDate)) / 86400000);
      if (dayIndex < 0 || dayIndex >= drug.durationDays) return [];
      return scheduledTimes(drug.timesPerDay).map((time) => ({
        drugId: drug.id,
        drugName: drug.name,
        dosage: drug.dosage,
        date: today,
        scheduledTime: time,
      }));
    })
    .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
}
