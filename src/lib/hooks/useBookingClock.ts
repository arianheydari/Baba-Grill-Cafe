import { useEffect, useState } from 'react';

/** Live clock for booking UI — ticks every minute so today's slots stay current. */
export function useBookingClock(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const sync = () => setNow(new Date());
    sync();

    let intervalId: number | undefined;
    const msToNextMinute = 60_000 - (Date.now() % 60_000);
    const timeoutId = window.setTimeout(() => {
      sync();
      intervalId = window.setInterval(sync, 60_000);
    }, msToNextMinute);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, []);

  return now;
}
