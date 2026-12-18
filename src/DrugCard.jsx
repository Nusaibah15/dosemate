import DoseCard from "./DoseCard.jsx";
import { dailyPattern } from "./schedule.js";
import { addedLabel, formatTime, formatWhen } from "./format.js";

// One box per drug: its details on top, its doses underneath
export default function DrugCard({ drug, doses, next, now, onMark }) {
  const taken = doses.filter((dose) => dose.state === "taken").length;
  const percent = doses.length === 0 ? 0 : Math.round((taken / doses.length) * 100);
  const days = Number(drug.durationDays);

  return (
    <div className="mb-4 rounded-2xl border-l-4 border-teal bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-slate">{drug.name}</h3>
          <p className="text-sm text-slate">{drug.dosage}</p>
        </div>
        {doses.length > 0 && (
          <p className="text-sm font-semibold text-teal">
            {taken} of {doses.length} taken
          </p>
        )}
      </div>

      {doses.length > 0 && (
        <div className="mt-2 h-2 rounded-full bg-mint">
          <div className="h-2 rounded-full bg-teal" style={{ width: `${percent}%` }} />
        </div>
      )}

      <p className="mt-2 text-xs text-gray-500">Added {addedLabel(drug)}</p>
      <p className="text-xs text-gray-500">
        Doses at {dailyPattern(drug).map(formatTime).join(", ")} for {days} day
        {days === 1 ? "" : "s"}
      </p>
      <p className="mb-2 text-xs text-gray-500">
        {next ? `Next dose: ${formatWhen(next.dueAt, now)}` : "Course finished"}
      </p>

      {doses.length === 0 ? (
        <p className="border-t border-gray-100 pt-3 text-sm text-gray-500">
          No doses today.
        </p>
      ) : (
        doses.map((dose) => (
          <DoseCard
            key={`${dose.date}-${dose.scheduledTime}`}
            dose={dose}
            now={now}
            onMark={onMark}
          />
        ))
      )}
    </div>
  );
}
