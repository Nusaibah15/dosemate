import { useEffect, useRef, useState } from "react";
import { getDrugs, getDoseLogs } from "./db.js";
import { dueDoses, doseKey, isTaken } from "./Reminders.js";

const CHECK_EVERY_MS = 30 * 1000;

function showSystemNotification(title, body) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  try {
    new Notification(title, { body });
  } catch (err) {
    // Some phone browsers block this; the in-app banner still shows
  }
}

function ReminderBanner({ message, onDismiss }) {
  return (
    <div className="mb-3 flex items-center justify-between rounded-xl bg-[#F97316] p-3 text-white shadow">
      <p className="font-bold">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-3 rounded-lg bg-white px-3 py-1 text-sm font-bold text-[#0F172A]"
      >
        Dismiss
      </button>
    </div>
  );
}

export default function Reminders() {
  const [permission, setPermission] = useState(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission
  );
  const [banners, setBanners] = useState([]);
  const drugsRef = useRef([]);
  const notifiedRef = useRef(new Set());

  async function enableReminders() {
    if (typeof Notification === "undefined") return;
    setPermission(await Notification.requestPermission());
  }

  function dismiss(id) {
    setBanners((prev) => prev.filter((b) => b.id !== id));
  }

  useEffect(() => {
    let ticks = 0;

    async function check() {
      try {
        if (ticks % 10 === 0) drugsRef.current = await getDrugs();
        ticks++;
        const due = dueDoses(drugsRef.current, new Date(), notifiedRef.current);
        if (due.length === 0) return;
        const logs = await getDoseLogs();
        for (const dose of due) {
          notifiedRef.current.add(doseKey(dose));
          if (isTaken(logs, dose)) continue;
          const message = `Time to take ${dose.drugName} ${dose.dosage} (${dose.scheduledTime})`;
          showSystemNotification("DoseMate reminder", message);
          setBanners((prev) => [...prev, { id: doseKey(dose), message }]);
        }
      } catch (err) {
        console.error(err);
      }
    }

    check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="mb-4">
      {banners.map((b) => (
        <ReminderBanner key={b.id} message={b.message} onDismiss={() => dismiss(b.id)} />
      ))}
      {permission === "default" && (
        <button
          type="button"
          onClick={enableReminders}
          className="w-full rounded-lg bg-[#F97316] p-3 font-bold text-white"
        >
          Enable reminders
        </button>
      )}
      {permission === "denied" && (
        <p className="text-sm text-[#0F172A]">
          Notifications are blocked in your browser settings. In-app alerts still appear while this page is open.
        </p>
      )}
      <p className="mt-1 text-xs text-[#0F172A]">Reminders only work while this page is open.</p>
    </div>
  );
}
