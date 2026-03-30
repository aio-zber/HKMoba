import { formatDistanceToNow, format, differenceInSeconds } from 'date-fns';

export function formatElapsedSeconds(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }
  return `${pad(m)}:${pad(s)}`;
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

export function formatRelative(isoString: string): string {
  try {
    return formatDistanceToNow(new Date(isoString), { addSuffix: true });
  } catch {
    return '—';
  }
}

export function formatTime(isoString: string): string {
  try {
    return format(new Date(isoString), 'HH:mm');
  } catch {
    return '—';
  }
}

export function formatDate(isoString: string): string {
  try {
    return format(new Date(isoString), 'dd MMM yyyy');
  } catch {
    return '—';
  }
}

export function secondsBetween(start: string, end?: string): number {
  try {
    const s = new Date(start);
    const e = end ? new Date(end) : new Date();
    return Math.max(0, differenceInSeconds(e, s));
  } catch {
    return 0;
  }
}
