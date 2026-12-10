import type { Ticket } from './types';

export const PROVIDERS = ['Klook', 'KKday', 'Asoview', 'KidZania', 'Bus'];

export const newId = (): string => crypto.randomUUID();

export function safeLink(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const { protocol } = new URL(url);
    return protocol === 'http:' || protocol === 'https:' ? url : undefined;
  } catch {
    return undefined;
  }
}

export function validateTicket(t: Ticket): string[] {
  const errors: string[] = [];
  if (!t.title.trim()) errors.push('Add a title');
  if (!t.provider.trim()) errors.push('Add a provider');
  if (!t.startDate) errors.push('Pick a date');
  if (t.startDate && t.endDate && t.endDate < t.startDate) errors.push('End date is before the start date');
  if (t.codes.length === 0) errors.push('Add at least one code');
  if (t.link && !safeLink(t.link)) errors.push('Booking link must start with http:// or https://');
  return errors;
}
