import { useEffect, useState } from "react";
import { getDrugs, getDoseLogs } from "./db.js";
import { adherenceStats, doseHistory } from "./adherence.js";

const STATUS_STYLES = {
  taken: "bg-[#0F766E] text-white",
  missed: "bg-[#F97316] text-white",
  snoozed: "bg-white text-[#0F172A]",
};

function AdherenceBadge({ percent, taken, due }) {
  return (
    <div className="mb-4 rounded-2xl bg-[#0F766E] p-6 text-center text-white shadow">
      <p className="text-sm">Adherence</p>
      <p className="text-4xl font-bold">
        {percent === null ? "No doses due yet" : `${percent}%`}
      </p>
      {percent !== null && (
        <p className="text-sm">
          {taken} of {due} doses taken
        </p>
      )}
    </div>
  );
}

function HistoryRow({ dose }) {
  return (
    <div className="mb-2 flex items-center justify-between rounded-xl bg-[#CCFBF1] p-3">
      <div>
        <p className="font-bold text-[#0F172A]">
          {dose.drugName} <span className="font-normal">{dose.dosage}</span>
        </p>
        <p className="text-sm text-[#0F172A]">
          {dose.date} at {dose.scheduledTime}
        </p>
      </div>
      <span
        className={`rounded-full px-3 py-1 text-sm font-bold ${STATUS_STYLES[dose.status]}`}
      >
        {dose.status}
      </span>
    </div>
  );
}

export default function History({ refreshKey = 0 }) {
  const [drugs, setDrugs] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [d, l] = await Promise.all([getDrugs(), getDoseLogs()]);
        if (active) {
          setDrugs(d);
          setLogs(l);
        }
      } catch (err) {
        console.error(err);
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const stats = adherenceStats(drugs, logs);
  const rows = doseHistory(drugs, logs);

  return (
    <section className="mt-4">
      <h2 className="mb-4 text-xl font-bold text-[#0F172A]">History</h2>
      {loading && <p className="text-[#0F172A]">Loading...</p>}
      {error && <p className="mb-3 text-red-600">Error: {error}</p>}
      {!loading && !error && (
        <>
          <AdherenceBadge
            percent={stats.percent}
            taken={stats.taken}
            due={stats.due}
          />
          {rows.length === 0 && (
            <p className="text-[#0F172A]">No doses to show yet.</p>
          )}
          {rows.map((dose) => (
            <HistoryRow
              key={`${dose.drugId}-${dose.date}-${dose.scheduledTime}`}
              dose={dose}
            />
          ))}
        </>
      )}
    </section>
  );
}
