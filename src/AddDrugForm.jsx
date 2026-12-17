
import { useState } from "react";
import { addDrug } from "./db";

export default function AddDrugForm({ onDrugAdded }) {
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [times, setTimes] = useState(1);
  const [duration, setDuration] = useState(1);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      await addDrug({
        name,
        dosage,
        timesPerDay: Number(times),
        durationDays: Number(duration),
      });

      setName("");
      setDosage("");
      setTimes(1);
      setDuration(1);

      if (onDrugAdded) {
        await onDrugAdded();
      }
    } catch (err) {
      console.error("Error saving drug:", err);
      setError(err.message || "Could not save medication.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white p-6 shadow"
    >
      <h2 className="mb-4 text-xl font-bold">
        Add medication
      </h2>

      {error && (
        <p className="mb-3 text-red-600">
          Error: {error}
        </p>
      )}

      <input
        className="mb-3 w-full rounded-lg border p-3"
        placeholder="Drug name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <input
        className="mb-3 w-full rounded-lg border p-3"
        placeholder="Dosage (e.g. 500 mg)"
        value={dosage}
        onChange={(e) => setDosage(e.target.value)}
        required
      />

      <label className="mb-2 block">
        Times per day
      </label>

      <input
        type="number"
        min="1"
        max="10"
        className="mb-3 w-full rounded-lg border p-3"
        value={times}
        onChange={(e) => setTimes(e.target.value)}
        required
      />

      <label className="mb-2 block">
        Duration (days)
      </label>

      <input
        type="number"
        min="1"
        className="mb-4 w-full rounded-lg border p-3"
        value={duration}
        onChange={(e) => setDuration(e.target.value)}
        required
      />

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-lg bg-teal p-3 font-bold text-white disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save medication"}
      </button>
    </form>
  );
}