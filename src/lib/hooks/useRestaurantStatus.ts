import { useSyncExternalStore } from 'react';
import { januaryClosure } from '@/lib/data/hours';

const london = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function subscribeToClock(update: () => void) {
  // Align updates with the minute boundary, including midnight in Manchester.
  let timer: number;
  const schedule = () => {
    timer = window.setTimeout(() => {
      update();
      schedule();
    }, 60_000 - Date.now() % 60_000);
  };
  schedule();
  document.addEventListener('visibilitychange', update);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener('visibilitychange', update);
  };
}

export function useRestaurantStatus() {
  const minute = useSyncExternalStore(
    subscribeToClock,
    () => Math.floor(Date.now() / 60_000),
    () => null,
  );
  if (minute === null) return null;

  const parts = Object.fromEntries(
    london.formatToParts(minute * 60_000).map(({ type, value }) => [type, value]),
  );
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  const day = new Date(date).getUTCDay();
  const time = `${parts.hour}:${parts.minute}`;
  const weekend = [5, 6, 0].includes(day);
  const closes = weekend ? '23:00' : '22:30';
  const specialClosure = date >= januaryClosure.from && date <= januaryClosure.through;
  // After Sunday service, the next opening is Wednesday morning.
  const beforeBreak = date === '2027-01-03' && time >= closes;

  return {
    day: specialClosure ? -1 : day,
    showNewYearsEve: date >= '2026-12-28' && date <= '2026-12-31',
    showNotice: date <= januaryClosure.through,
    isOpen: !specialClosure && time >= '11:00' && time < closes,
    closingTime: weekend ? '11:00 PM' : '10:30 PM',
    nextOpening: specialClosure || beforeBreak ? '11am on Wed 6 Jan' : '11:00 AM',
  };
}
