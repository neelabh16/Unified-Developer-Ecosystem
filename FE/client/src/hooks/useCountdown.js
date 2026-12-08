import { useEffect, useState } from 'react';

export function resolveHackathonStatus(hackathon, nowTs = Date.now()) {
  if (!hackathon) return 'Live';
  if (hackathon.status) return hackathon.status;
  if (hackathon.startDate) {
    const startTs = new Date(hackathon.startDate).getTime();
    if (!Number.isNaN(startTs) && startTs > nowTs) return 'Upcoming';
  }
  const endVal = hackathon.endTime || hackathon.end;
  if (endVal) {
    const endTs = new Date(endVal).getTime();
    if (!Number.isNaN(endTs) && endTs <= nowTs) return 'Ended';
  }
  return 'Live';
}

function computeCountdown(endTime) {
  if (!endTime) {
    return { label: 'Live now', isLive: true, isEnded: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const target = new Date(endTime).getTime();
  if (Number.isNaN(target)) {
    return { label: 'Live now', isLive: true, isEnded: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { label: 'Ended', isLive: false, isEnded: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  const pad = (n) => String(n).padStart(2, '0');
  const label = days > 0 ? `${days}d ${hours}h ${minutes}m` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return { label, isLive: true, isEnded: false, days, hours, minutes, seconds };
}

export function useCountdown(endTime) {
  const [state, setState] = useState(() => ({
    endTime,
    value: computeCountdown(endTime),
  }));

  useEffect(() => {
    const timer = setInterval(() => {
      setState({ endTime, value: computeCountdown(endTime) });
    }, 1000);
    return () => clearInterval(timer);
  }, [endTime]);

  if (state.endTime !== endTime) {
    return computeCountdown(endTime);
  }
  return state.value;
}
