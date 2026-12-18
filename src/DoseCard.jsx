import { useState } from "react";
import { formatTime, formatDate, formatWhen } from "./format.js";
import { dateKey } from "./schedule.js";

const SNOOZE_MINUTES = [5, 10, 15, 30, 60];

function StateChip({ dose, now }) {
  const base = "rounded-full px-3 py-1 text-sm font-semibold";

  if (dose.state === "taken") {
    return <span className={`${base} bg-teal text-white`}>Taken</span>;
  }
  if (dose.state === "missed") {
    return <span className={`${base} bg-orange text-slate`}>Missed</span>;
  }
  if (dose.state === "snoozed") {
    return (
      <span className={`${base} bg-mint text-slate`}>
        Snoozed until {formatWhen(dose.snoozeUntil, now)}
      </span>
    );
  }
  if (dose.state === "due") {
    return (
      <span className={`${base} border border-orange bg-white text-slate`}>
        Due now
      </span>
    );
  }
  return <span className={`${base} bg-gray-100 text-gray-500`}>Upcoming</span>;
}

// One dose of one drug. `dose.state` says what can be done with it.
export default function DoseCard({ dose, now, onMark }) {
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);

  const canAct = dose.state === "due" || dose.state === "snoozed";

  // A snooze may never run past the moment the next dose is due
  const snoozeOptions = SNOOZE_MINUTES.filter(
    (minutes) => now.getTime() + minutes * 60 * 1000 < dose.endAt
  );

  async function mark(status, snoozeMinutes) {
    setBusy(true);
    try {
      await onMark(dose, status, snoozeMinutes);
    } catch (error) {
      console.error("Could not update dose:", error);
    } finally {
      setBusy(false);
      setPicking(false);
    }
  }

  return (
    <div className="border-t border-gray-100 py-3 first:border-t-0">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-slate">{formatTime(dose.scheduledTime)}</p>
          {dose.date !== dateKey(now) && (
            <p className="text-xs text-gray-500">{formatDate(dose.date)}</p>
          )}
        </div>
        <StateChip dose={dose} now={now} />
      </div>

      {dose.state === "upcoming" && (
        <p className="mt-1 text-xs text-gray-500">
          Opens at {formatTime(dose.scheduledTime)}. It can't be logged before then.
        </p>
      )}

      {canAct && (
        <p className="mt-1 text-xs text-gray-500">
          Take it before {formatWhen(dose.endAt, now)}, when the next dose is due.
        </p>
      )}

      {dose.state === "missed" && (
        <p className="mt-1 text-xs text-gray-500">A missed dose can't be taken late.</p>
      )}

      {canAct && !picking && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => mark("taken")}
            className="rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            Taken
          </button>

          {snoozeOptions.length > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setPicking(true)}
              className="rounded-lg border border-teal bg-white px-4 py-2 text-sm font-semibold text-teal disabled:opacity-50"
            >
              Snooze
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => mark("missed")}
            className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-slate disabled:opacity-50"
          >
            Missed
          </button>
        </div>
      )}

      {canAct && picking && (
        <div className="mt-3">
          <p className="mb-2 text-sm text-slate">Remind me again in:</p>
          <div className="flex flex-wrap gap-2">
            {snoozeOptions.map((minutes) => (
              <button
                key={minutes}
                type="button"
                disabled={busy}
                onClick={() => mark("snoozed", minutes)}
                className="rounded-lg border border-teal bg-white px-4 py-2 text-sm font-semibold text-teal disabled:opacity-50"
              >
                {minutes} min
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPicking(false)}
              className="px-3 py-2 text-sm text-gray-500"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
