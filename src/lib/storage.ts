import { clear, createStore, del, get, set, values, type UseStore } from 'idb-keyval';
import { isPast } from './dates';
import type { Ticket } from './types';

const open = () => createStore('pocketrav', 'tickets');
let store: UseStore = open();

/** Test hook: swap the live store (e.g. for one that fails). */
export const __setStoreForTest = (s: UseStore): void => { store = s; };

/**
 * iOS can drop a backgrounded page's IndexedDB connection; idb-keyval keeps one forever, so every
 * later call would fail until a cold start. On failure, open a fresh store and retry once.
 */
async function run<T>(op: (s: UseStore) => Promise<T>): Promise<T> {
  try {
    return await op(store);
  } catch {
    store = open();
    return op(store);
  }
}

export const listTickets = (): Promise<Ticket[]> => run((s) => values<Ticket>(s));
export const getTicket = (id: string): Promise<Ticket | undefined> => run((s) => get<Ticket>(id, s));
export const saveTicket = (t: Ticket): Promise<void> => run((s) => set(t.id, t, s));
export const deleteTicket = (id: string): Promise<void> => run((s) => del(id, s));
export const deleteAll = (): Promise<void> => run((s) => clear(s));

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
