import { useEffect, useState } from "react";

// The current time, refreshed every `ms` milliseconds, so screens notice
// when a dose opens, a window closes or a snooze ends without a reload.
export default function useNow(ms = 30000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(timer);
  }, [ms]);

  return now;
}
