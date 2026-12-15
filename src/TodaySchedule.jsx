import { useMemo } from "react";
import { todaysDoses } from "./schedule";
import DoseCard from "./DoseCard";

export default function TodaySchedule({ drugs, doseLogs, onMark }) {
  const doses = useMemo(() => {
    return todaysDoses(drugs);
  }, [drugs]);

  function getDoseStatus(dose) {
    const log = doseLogs.find(
      (item) =>
        item.drugId === dose.drugId &&
        item.scheduledTime === dose.scheduledTime &&
        item.date === dose.date
    );

    return log?.status || "";
  }

  if (doses.length === 0) {
    return (
      <div className="rounded-xl bg-white p-6 text-center shadow-sm">
        <h3 className="font-bold text-slate">
          No doses scheduled today
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          Add a medication to start tracking your doses.
        </p>
      </div>
    );
  }

  return (
    <section>
      <h2 className="mb-4 text-xl font-bold text-slate">
        Today's schedule
      </h2>

      {doses.map((dose, index) => (
        <DoseCard
          key={`${dose.drugId}-${dose.scheduledTime}-${index}`}
          dose={dose}
          status={getDoseStatus(dose)}
          onMark={onMark}
        />
      ))}
    </section>
  );
}