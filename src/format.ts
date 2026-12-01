import type { DateWindow } from './summary';

const dates = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export const number = new Intl.NumberFormat('en-US');

export function formatWindow({ start, end }: DateWindow) {
  return dates.formatRange(new Date(start), new Date(end));
}

export function percent(value: number | null) {
  return value === null ? '—' : `${value.toFixed(2)}%`;
}
