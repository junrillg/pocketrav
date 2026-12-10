import type { Ticket } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

/** Local YYYY-MM-DD. Never use toISOString(): it is UTC and flips the day in JST. */
export const todayISO = (now: Date = new Date()): string =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

export const lastDay = (t: Ticket): string => t.endDate ?? t.startDate;

// YYYY-MM-DD compares correctly as plain strings.
export const isPast = (t: Ticket, today: string): boolean => lastDay(t) < today;

export const isValidToday = (t: Ticket, today: string): boolean =>
  t.startDate <= today && today <= lastDay(t);

// Timed tickets first in time order, untimed after; createdAt keeps ties stable.
const byTime = (a: Ticket, b: Ticket): number =>
  a.time && b.time ? a.time.localeCompare(b.time) || a.createdAt - b.createdAt
  : a.time ? -1 : b.time ? 1 : a.createdAt - b.createdAt;

export function groupTickets(tickets: Ticket[], today: string) {
  const upcoming: { date: string; tickets: Ticket[] }[] = [];
  const past: Ticket[] = [];
  for (const t of [...tickets].sort((a, b) => a.startDate.localeCompare(b.startDate) || byTime(a, b))) {
    if (isPast(t, today)) { past.push(t); continue; }
    const last = upcoming[upcoming.length - 1];
    if (last?.date === t.startDate) last.tickets.push(t);
    else upcoming.push({ date: t.startDate, tickets: [t] });
  }
  past.sort((a, b) => lastDay(b).localeCompare(lastDay(a)));
  return { upcoming, past };
}
