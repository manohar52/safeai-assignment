import { DayPicker } from '@daypicker/react';
import '@daypicker/react/style.css';
import { useLayoutEffect, useRef, useState } from 'react';
import { formatWindow } from '../format';

// DayPicker uses local calendar days. Keep dataset dates as YYYY-MM-DD keys.
function calendarDate(key: string) {
  return new Date(key + 'T12:00:00');
}

function dateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function DatePicker({ label, value, dates, onChange }: {
  label: string;
  value: string;
  dates: string[];
  onChange: (date: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const available = new Set(dates);
  const selectedLabel = formatWindow({ start: value, end: value });

  useLayoutEffect(() => {
    const button = trigger.current;
    const calendar = popover.current;
    if (!open || !button || !calendar) return;

    const margin = 8;
    const gap = 6;

    function position() {
      if (!button || !calendar) return;
      const anchor = button.getBoundingClientRect();
      const viewport = document.documentElement;
      const width = calendar.offsetWidth;
      const height = Math.min(calendar.scrollHeight + 2, viewport.clientHeight - margin * 2);
      const below = anchor.bottom + gap;
      const above = anchor.top - gap - height;
      const top = below + height <= viewport.clientHeight - margin ? below : above;

      calendar.style.left = `${Math.max(margin, Math.min(anchor.left, viewport.clientWidth - width - margin))}px`;
      calendar.style.top = `${Math.max(margin, Math.min(top, viewport.clientHeight - height - margin))}px`;
    }

    position();
    const observer = new ResizeObserver(position);
    observer.observe(calendar);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !picker.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismissOutside);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      document.removeEventListener('pointerdown', dismissOutside);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div className="filter date-picker" ref={picker} onKeyDown={event => {
      if (open && event.key === 'Escape') close();
    }}>
      <span>{label}</span>
      <button
        className="date-trigger"
        ref={trigger}
        aria-label={`${label}, ${selectedLabel}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {selectedLabel} <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="calendar panel" ref={popover} role="group" aria-label="Available dates">
          <DayPicker
            mode="single"
            required
            autoFocus
            defaultMonth={calendarDate(value)}
            startMonth={calendarDate(dates[dates.length - 1])}
            endMonth={calendarDate(dates[0])}
            selected={calendarDate(value)}
            disabled={day => !available.has(dateKey(day))}
            onSelect={day => {
              onChange(dateKey(day));
              close();
            }}
          />
        </div>
      )}
    </div>
  );
}
