import { describe, expect, it } from 'vitest';
import { formatDay, formatRange, groupTickets, isPast, isValidToday, lastDay, todayISO } from './dates';
import type { Ticket } from './types';

const t = (id: string, startDate: string, o: Partial<Ticket> = {}): Ticket => ({
  id, title: id, provider: 'Test', startDate, codes: [], createdAt: 0, ...o,
});

describe('todayISO', () => {
  it('uses local date, not UTC', () => {
    expect(todayISO(new Date(2026, 11, 10, 0, 30))).toBe('2026-12-10');
  });
});

describe('lastDay', () => {
  it('falls back to startDate', () => {
    expect(lastDay(t('a', '2026-12-09'))).toBe('2026-12-09');
    expect(lastDay(t('a', '2026-12-08', { endDate: '2026-12-10' }))).toBe('2026-12-10');
  });
});

describe('isPast / isValidToday', () => {
  it('single day before today is past', () => {
    expect(isPast(t('a', '2026-12-09'), '2026-12-10')).toBe(true);
  });
  it('range ending today is not past and is valid today', () => {
    const r = t('a', '2026-12-08', { endDate: '2026-12-10' });
    expect(isPast(r, '2026-12-10')).toBe(false);
    expect(isValidToday(r, '2026-12-10')).toBe(true);
  });
  it('future start is not valid today', () => {
    expect(isValidToday(t('a', '2026-12-11'), '2026-12-10')).toBe(false);
  });
});

describe('groupTickets', () => {
  const today = '2026-12-10';
  const g = groupTickets([
    t('later-untimed', '2026-12-12'),
    t('today-untimed', '2026-12-10'),
    t('today-late', '2026-12-10', { time: '18:00' }),
    t('today-early', '2026-12-10', { time: '09:30' }),
    t('ranged', '2026-12-09', { endDate: '2026-12-11' }),
    t('old1', '2026-12-01'),
    t('old2', '2026-12-05', { endDate: '2026-12-08' }),
  ], today);

  it('groups upcoming by startDate ascending, ranged-from-yesterday included', () => {
    expect(g.upcoming.map((d) => d.date)).toEqual(['2026-12-09', '2026-12-10', '2026-12-12']);
    expect(g.upcoming[0].tickets.map((x) => x.id)).toEqual(['ranged']);
  });
  it('orders timed before untimed within a day', () => {
    expect(g.upcoming[1].tickets.map((x) => x.id)).toEqual(['today-early', 'today-late', 'today-untimed']);
  });
  it('sorts past by lastDay, newest first', () => {
    expect(g.past.map((x) => x.id)).toEqual(['old2', 'old1']);
  });
});

describe('formatDay', () => {
  it('labels today and tomorrow', () => {
    expect(formatDay('2026-12-10', '2026-12-10')).toBe('Today');
    expect(formatDay('2026-12-11', '2026-12-10')).toBe('Tomorrow');
    expect(formatDay('2026-01-01', '2025-12-31')).toBe('Tomorrow');
  });
  it('formats other days from local parts', () => {
    const s = formatDay('2026-12-15', '2026-12-10');
    expect(s).toMatch(/Dec/);
    expect(s).toMatch(/15/);
  });
  it('does not shift the day (no UTC parsing)', () => {
    expect(formatDay('2026-12-01', '2026-12-10')).toMatch(/\b1\b/);
  });
});

describe('formatRange', () => {
  it('joins short dates with an en dash', () => {
    const s = formatRange('2026-12-08', '2026-12-12');
    expect(s).toMatch(/Dec.*8.*–.*Dec.*12/);
  });
});
