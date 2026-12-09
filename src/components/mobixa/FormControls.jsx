import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

function useOutsideClose(ref, open, onClose) {
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, open, onClose]);
}

function Chevron({ open }) {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 text-forest-700 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function CustomSelect({ name, value, onChange, options, placeholder = 'Select an option' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutsideClose(ref, open, () => setOpen(false));

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={ref} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="salora-control-trigger"
      >
        <span className={`truncate ${selected ? 'text-slate-900' : 'text-slate-400'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <Chevron open={open} />
      </button>

      {open && (
        <ul role="listbox" className="salora-popover max-h-60 space-y-1 overflow-y-auto">
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`salora-option ${active ? 'salora-option-active' : ''}`}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && <Icon name="check" className="h-4 w-4 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toIsoDate(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatDisplayDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`;
}

export function CustomDatePicker({ name, value, onChange, placeholder = 'Choose a date' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutsideClose(ref, open, () => setOpen(false));

  const today = new Date();
  const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());
  const initial = value ? new Date(`${value}T00:00:00`) : today;
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function shiftMonth(delta) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  return (
    <div ref={ref} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="salora-control-trigger"
      >
        <span className={`truncate tabular-nums ${value ? 'text-slate-900' : 'text-slate-400'}`}>
          {value ? formatDisplayDate(value) : placeholder}
        </span>
        <Icon name="calendar" className="h-4 w-4 shrink-0 text-forest-700" />
      </button>

      {open && (
        <div className="salora-popover w-full max-w-full p-2.5 sm:p-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => shiftMonth(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-forest-100 text-sm font-bold text-forest-700 hover:bg-forest-50"
            >
              ‹
            </button>
            <span className="text-sm font-bold text-slate-900">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => shiftMonth(1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-forest-100 text-sm font-bold text-forest-700 hover:bg-forest-50"
            >
              ›
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase text-slate-400">
            {DAYS.map((d) => <span key={d}>{d}</span>)}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (!day) return <span key={`empty-${idx}`} />;
              const iso = toIsoDate(viewYear, viewMonth, day);
              const selected = iso === value;
              const isToday = iso === todayIso;
              return (
                <button
                  type="button"
                  key={iso}
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={`salora-cal-day ${selected ? 'salora-cal-day-selected' : isToday ? 'ring-1 ring-forest-400 text-forest-700' : ''}`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-forest-100 pt-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className="text-slate-500 hover:text-slate-800"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(todayIso);
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
                setOpen(false);
              }}
              className="text-forest-700 hover:underline"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const TIME_SLOTS = Array.from({ length: 23 }, (_, i) => {
  const totalMins = 9 * 60 + i * 30; // 09:00 to 20:00
  const h24 = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  const value = `${String(h24).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  const label = `${h12}:${String(mins).padStart(2, '0')} ${period}`;
  return { value, label };
});

export function CustomTimePicker({ name, value, onChange, placeholder = 'Choose a time' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutsideClose(ref, open, () => setOpen(false));

  const selected = TIME_SLOTS.find((s) => s.value === value);

  return (
    <div ref={ref} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="salora-control-trigger"
      >
        <span className={`truncate tabular-nums ${selected ? 'text-slate-900' : 'text-slate-400'}`}>
          {selected ? selected.label : value || placeholder}
        </span>
        <Icon name="clock" className="h-4 w-4 shrink-0 text-forest-700" />
      </button>

      {open && (
        <div className="salora-popover w-full max-w-full p-2.5 sm:p-3">
          <div className="grid max-h-56 grid-cols-2 gap-1.5 overflow-y-auto min-[380px]:grid-cols-3">
            {TIME_SLOTS.map((slot) => {
              const active = slot.value === value;
              return (
                <button
                  type="button"
                  key={slot.value}
                  onClick={() => {
                    onChange(slot.value);
                    setOpen(false);
                  }}
                  className={`salora-time-slot ${active ? 'salora-time-slot-active' : ''}`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
          {value && (
            <div className="mt-2.5 flex justify-end border-t border-forest-100 pt-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className="text-slate-500 hover:text-slate-800"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
