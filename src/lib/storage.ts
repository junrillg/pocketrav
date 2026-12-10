import { clear, createStore, del, get, set, values } from 'idb-keyval';
import { isPast } from './dates';
import type { Ticket } from './types';

const store = createStore('pocketrav', 'tickets');

export const listTickets = (): Promise<Ticket[]> => values<Ticket>(store);
export const getTicket = (id: string): Promise<Ticket | undefined> => get<Ticket>(id, store);
export const saveTicket = (t: Ticket): Promise<void> => set(t.id, t, store);
export const deleteTicket = (id: string): Promise<void> => del(id, store);
export const deleteAll = (): Promise<void> => clear(store);

/** Removes tickets whose last day is before `today`; returns how many. */
export async function deletePast(today: string): Promise<number> {
  const past = (await listTickets()).filter((t) => isPast(t, today));
  await Promise.all(past.map((t) => deleteTicket(t.id)));
  return past.length;
}

/** Ask iOS not to evict our data. False when unsupported or refused. */
export async function persistStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined') return false;
  return (await navigator.storage?.persist?.()) ?? false;
}
