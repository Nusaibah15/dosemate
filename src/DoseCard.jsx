export default function DoseCard({ dose, status, onMark }) {
  async function handleMark(newStatus) {
    try {
      await onMark(
        dose.drugId,
        dose.scheduledTime,
        newStatus,
        dose.drugName
      );
    } catch (error) {
      console.error("Could not update dose:", error);
    }
  }

  return (
    <div className="mb-3 rounded-xl bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-bold text-slate">
            {dose.drugName}
          </h3>

          <p className="text-sm text-slate">
            {dose.dosage}
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Scheduled: {dose.scheduledTime}
          </p>
        </div>

        {status && (
          <span className="rounded-full bg-mint px-3 py-1 text-sm font-semibold">
            {status}
          </span>
        )}
      </div>

      {!status && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => handleMark("taken")}
            className="rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-white"
          >
            Taken
          </button>

          <button
            onClick={() => handleMark("missed")}
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white"
          >
            Missed
          </button>

          <button
            onClick={() => handleMark("snoozed")}
            className="rounded-lg border border-teal px-4 py-2 text-sm font-semibold text-teal"
          >
            Snoozed
          </button>
        </div>
      )}
    </div>
  );
}
