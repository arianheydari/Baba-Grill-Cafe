'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle, ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react';
import BookingCallPanel from '@/components/ui/BookingCallPanel';
import { BOOKINGS_PHONE_ONLY } from '@/lib/booking/mode';
import { BOOKING_OCCASIONS } from '@/lib/booking/occasions';
import {
  getAvailabilityNotesForMonth,
  getAvailabilityNotice,
  getBookableSlotsForDate,
  getDateAvailabilityStatus,
  isBookableTime,
  type AvailabilityRules,
  type DateAvailabilityStatus,
} from '@/lib/booking/availability';
import { useAvailabilityRules } from '@/lib/hooks/useAvailabilityRules';
import {
  BOOKING_FIRST_SLOT,
  findGroupForTime,
  groupBookingSlots,
  type TimeSlotGroupId,
} from '@/lib/booking/slots';
import { submitBooking } from '@/lib/booking/submitBooking';
import { useBooking } from '@/lib/hooks/useBooking';
import { useBookingClock } from '@/lib/hooks/useBookingClock';
import { contactInfo } from '@/lib/data/hours';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function getDayGrid(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const total = new Date(year, month + 1, 0).getDate();
  const grid: (number | null)[] = Array<null>(firstDay).fill(null);
  for (let d = 1; d <= total; d++) grid.push(d);
  return grid;
}

function toDateString(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatDateDisplay(dateStr: string) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  });
}

/** "11:00" → "11 am" · "08:30" → "8:30 am" — keeps copy in step with the slot schedule. */
function formatSlotDisplay(slot: string) {
  const [h, m] = slot.split(':').map(Number);
  const meridiem = h < 12 ? 'am' : 'pm';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0
    ? `${hour12} ${meridiem}`
    : `${hour12}:${String(m).padStart(2, '0')} ${meridiem}`;
}

const FIRST_SLOT_DISPLAY = formatSlotDisplay(BOOKING_FIRST_SLOT);

// ─── Types ───────────────────────────────────────────────────────────────────

interface WizardData {
  calYear: number;
  calMonth: number;
  selectedDate: string;
  selectedTime: string;
  partySize: number;
  occasions: string[];
  name: string;
  email: string;
  phone: string;
  notes: string;
  website: string;
}

function makeInitialData(): WizardData {
  const now = new Date();
  return {
    calYear: now.getFullYear(),
    calMonth: now.getMonth(),
    selectedDate: '',
    selectedTime: '',
    partySize: 2,
    occasions: [],
    name: '',
    email: '',
    phone: '',
    notes: '',
    website: '',
  };
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function CornerOrnament({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none"
      className={`absolute text-baba-gold ${className}`}>
      <path d="M1 1 L1 14 M1 1 L14 1" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

type BookingNoticeVariant = 'waiting' | 'limited' | 'closed';

function BookingNotice({
  variant,
  title,
  children,
}: {
  variant: BookingNoticeVariant;
  title: string;
  children?: React.ReactNode;
}) {
  const styles: Record<BookingNoticeVariant, string> = {
    waiting:
      'border-dashed border-baba-gold/25 bg-baba-charcoal/40 text-baba-cream/55',
    limited:
      'border-amber-400/50 bg-amber-400/10 text-amber-100/90 booking-notice-pulse-amber',
    closed:
      'border-red-400/50 bg-red-400/10 text-red-100/90 booking-notice-pulse-red',
  };

  const titleStyles: Record<BookingNoticeVariant, string> = {
    waiting: 'font-cormorant text-base italic text-baba-cream/70',
    limited: 'font-cormorant text-base italic text-amber-200',
    closed: 'font-cormorant text-base italic text-red-200',
  };

  return (
    <div
      role={variant === 'waiting' ? 'status' : 'alert'}
      className={`rounded border px-4 py-4 text-center ${styles[variant]}`}
    >
      <p className={titleStyles[variant]}>{title}</p>
      {children && (
        <p className="mt-1.5 font-inter text-xs leading-relaxed opacity-90">
          {children}
        </p>
      )}
    </div>
  );
}

function getCalendarDayClasses({
  isPast,
  isSelected,
  isToday,
  status,
}: {
  isPast: boolean;
  isSelected: boolean;
  isToday: boolean;
  status: DateAvailabilityStatus;
}): string {
  const base =
    'mx-auto flex h-7 w-7 items-center justify-center rounded-full font-inter text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-baba-gold';

  if (isSelected) {
    if (status === 'limited') {
      return `${base} bg-amber-400 font-medium text-baba-black ring-2 ring-amber-300`;
    }
    if (status === 'closed') {
      return `${base} bg-red-400 font-medium text-baba-black ring-2 ring-red-300`;
    }
    if (status === 'ended') {
      return `${base} bg-baba-cream/60 font-medium text-baba-black`;
    }
    return `${base} bg-baba-gold font-medium text-baba-black`;
  }

  if (isPast) {
    return `${base} pointer-events-none text-baba-cream/25`;
  }

  if (status === 'limited') {
    return `${base} booking-day-pulse-amber text-amber-300 ring-1 ring-amber-400/70 hover:bg-amber-400/15`;
  }

  if (status === 'closed') {
    return `${base} booking-day-pulse-red text-red-300 ring-1 ring-red-400/70 hover:bg-red-400/15`;
  }

  if (status === 'ended') {
    return `${base} text-baba-cream/35 ring-1 ring-baba-cream/15 hover:bg-baba-cream/5`;
  }

  if (isToday) {
    return `${base} text-baba-cream ring-1 ring-baba-gold/50 hover:bg-baba-gold/20`;
  }

  return `${base} text-baba-cream hover:bg-baba-gold/20`;
}

function CalendarLegend() {
  return (
    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
      <span className="flex items-center gap-1.5 font-inter text-[10px] text-baba-cream/45">
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full bg-amber-400 booking-day-pulse-amber"
        />
        Limited availability
      </span>
      <span className="flex items-center gap-1.5 font-inter text-[10px] text-baba-cream/45">
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full bg-red-400 booking-day-pulse-red"
        />
        Fully booked
      </span>
      <span className="flex items-center gap-1.5 font-inter text-[10px] text-baba-cream/45">
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full bg-baba-cream/40"
        />
        Bookings closed
      </span>
    </div>
  );
}

function TimeSlotPicker({
  rules,
  selectedDate,
  selectedTime,
  onSelectTime,
  now,
}: {
  rules: AvailabilityRules;
  selectedDate: string;
  selectedTime: string;
  onSelectTime: (time: string) => void;
  now: Date;
}) {
  const bookableSlots = useMemo(
    () => getBookableSlotsForDate(rules, selectedDate, now),
    [rules, selectedDate, now],
  );
  const groups = useMemo(
    () => groupBookingSlots(bookableSlots),
    [bookableSlots],
  );
  const [activeGroupId, setActiveGroupId] = useState<TimeSlotGroupId>('morning');

  useLayoutEffect(() => {
    if (groups.length === 0) return;
    const groupWithSelection = findGroupForTime(groups, selectedTime);
    setActiveGroupId(groupWithSelection ?? groups[0].id);
  }, [selectedDate, groups, selectedTime]);

  const activeGroup =
    groups.find((group) => group.id === activeGroupId) ?? groups[0];

  const dateStatus = selectedDate
    ? getDateAvailabilityStatus(rules, selectedDate, now)
    : 'normal';
  const dateNotice = selectedDate
    ? getAvailabilityNotice(rules, selectedDate, now)
    : null;

  if (!selectedDate) {
    return (
      <BookingNotice variant="waiting" title="Choose a date above">
        Times from {FIRST_SLOT_DISPLAY} will appear here — morning, afternoon & evening.
      </BookingNotice>
    );
  }

  if (groups.length === 0) {
    const hasEnded = dateStatus === 'ended';
    return (
      <BookingNotice
        variant={hasEnded ? 'waiting' : 'closed'}
        title={
          hasEnded
            ? 'Bookings closed for today'
            : 'No times available for this date'
        }
      >
        {dateNotice ?? 'Please choose another date or contact us for assistance.'}
      </BookingNotice>
    );
  }

  return (
    <div>
      {dateStatus === 'limited' && dateNotice && (
        <div className="mb-3">
          <BookingNotice variant="limited" title="Limited availability">
            {dateNotice}
          </BookingNotice>
        </div>
      )}
      <div
        role="tablist"
        aria-label="Time of day"
        className="mb-3 grid gap-1 rounded border border-baba-gold/20 bg-baba-black/30 p-1"
        style={{ gridTemplateColumns: `repeat(${groups.length}, minmax(0, 1fr))` }}
      >
        {groups.map((group) => {
          const isActive = activeGroupId === group.id;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`time-panel-${group.id}`}
              id={`time-tab-${group.id}`}
              onClick={() => setActiveGroupId(group.id)}
              className={[
                'rounded px-2 py-2 font-inter text-[11px] tracking-wide transition-colors duration-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-baba-gold',
                isActive
                  ? 'bg-baba-gold font-medium text-baba-black'
                  : 'text-baba-cream/65 hover:bg-baba-gold/10 hover:text-baba-cream',
              ].join(' ')}
            >
              {group.label}
            </button>
          );
        })}
      </div>

      {activeGroup && (
        <div
          id={`time-panel-${activeGroup.id}`}
          role="tabpanel"
          aria-labelledby={`time-tab-${activeGroup.id}`}
          className="grid grid-cols-4 gap-1.5"
        >
          {activeGroup.slots.map((time) => (
            <button
              key={time}
              type="button"
              onClick={() => onSelectTime(time)}
              aria-pressed={selectedTime === time}
              className={[
                'rounded border py-1.5 font-inter text-[11px] transition-colors duration-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-baba-gold',
                selectedTime === time
                  ? 'border-baba-gold bg-baba-gold font-medium text-baba-black'
                  : 'border-baba-gold/20 text-baba-cream/70 hover:border-baba-gold/60',
              ].join(' ')}
            >
              {time}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Step 1: When ────────────────────────────────────────────────────────────

function Step1When({
  rules,
  data,
  onChange,
  firstRef,
}: {
  rules: AvailabilityRules;
  data: WizardData;
  onChange: (patch: Partial<WizardData>) => void;
  firstRef: React.Ref<HTMLButtonElement>;
}) {
  const now = useBookingClock();

  const todayMidnight = useMemo(() => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [now]);

  const grid  = useMemo(() => getDayGrid(data.calYear, data.calMonth), [data.calYear, data.calMonth]);
  const availabilityNotes = useMemo(
    () => getAvailabilityNotesForMonth(rules, data.calYear, data.calMonth),
    [rules, data.calYear, data.calMonth],
  );

  useEffect(() => {
    if (
      data.selectedDate &&
      data.selectedTime &&
      !isBookableTime(rules, data.selectedDate, data.selectedTime, now)
    ) {
      onChange({ selectedTime: '' });
    }
  }, [rules, data.selectedDate, data.selectedTime, now, onChange]);

  const shiftMonth = (delta: number) => {
    let m = data.calMonth + delta;
    let y = data.calYear;
    if (m < 0)  { m = 11; y--; }
    if (m > 11) { m = 0;  y++; }
    onChange({ calMonth: m, calYear: y });
  };

  const selectDay = (day: number) => {
    const d = new Date(data.calYear, data.calMonth, day);
    if (d < todayMidnight) return;
    const selectedDate = toDateString(data.calYear, data.calMonth, day);
    const patch: Partial<WizardData> = { selectedDate };
    if (
      data.selectedTime &&
      !isBookableTime(rules, selectedDate, data.selectedTime, now)
    ) {
      patch.selectedTime = '';
    }
    onChange(patch);
  };

  return (
    <div role="group" aria-label="Step 1 of 3: When" className="space-y-5">
      {availabilityNotes.length > 0 && (
        <div className="space-y-2">
          {availabilityNotes.map((note) => (
            <BookingNotice
              key={note.date}
              variant={note.status === 'closed' ? 'closed' : 'limited'}
              title={
                note.status === 'closed'
                  ? 'Fully booked'
                  : 'Limited availability'
              }
            >
              {note.notice}
            </BookingNotice>
          ))}
        </div>
      )}

      {/* Calendar */}
      <div>
        <p className="mb-2 font-inter text-[10px] uppercase tracking-widest text-baba-cream/50">
          Select Date
        </p>

        {/* Month nav */}
        <div className="mb-2 flex items-center justify-between">
          <button ref={firstRef} type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month"
            className="flex h-7 w-7 items-center justify-center text-baba-cream/60 transition-colors hover:text-baba-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-baba-gold">
            <ChevronLeft size={14} />
          </button>
          <span className="font-inter text-xs tracking-wide text-baba-cream">
            {MONTH_NAMES[data.calMonth]} {data.calYear}
          </span>
          <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month"
            className="flex h-7 w-7 items-center justify-center text-baba-cream/60 transition-colors hover:text-baba-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-baba-gold">
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Day names */}
        <div className="mb-0.5 grid grid-cols-7 text-center">
          {DAY_INITIALS.map((d, i) => (
            <span key={i} className="font-inter text-[10px] text-baba-cream/35">{d}</span>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-y-0.5 text-center">
          {grid.map((day, i) => {
            if (!day) return <span key={`e-${i}`} />;
            const d = new Date(data.calYear, data.calMonth, day);
            const isPast     = d < todayMidnight;
            const isToday    = d.getTime() === todayMidnight.getTime();
            const dateStr    = toDateString(data.calYear, data.calMonth, day);
            const isSelected = data.selectedDate === dateStr;
            const dayStatus  = isPast
              ? 'normal'
              : getDateAvailabilityStatus(rules, dateStr, now);
            const statusLabel =
              dayStatus === 'limited'
                ? ', limited availability'
                : dayStatus === 'closed'
                ? ', fully booked'
                : dayStatus === 'ended'
                ? ', bookings closed for today'
                : '';
            return (
              <button
                key={day}
                type="button"
                onClick={() => selectDay(day)}
                disabled={isPast}
                aria-label={`${dateStr}${statusLabel}`}
                aria-pressed={isSelected}
                className={getCalendarDayClasses({
                  isPast,
                  isSelected,
                  isToday,
                  status: dayStatus,
                })}
              >
                {day}
              </button>
            );
          })}
        </div>
        <CalendarLegend />
      </div>

      {/* Time slots */}
      <div>
        <p className="mb-2 font-inter text-[10px] uppercase tracking-widest text-baba-cream/50">
          Select Time
        </p>
        <TimeSlotPicker
          rules={rules}
          selectedDate={data.selectedDate}
          selectedTime={data.selectedTime}
          onSelectTime={(selectedTime) => onChange({ selectedTime })}
          now={now}
        />
      </div>
    </div>
  );
}

// ─── Step 2: Who ─────────────────────────────────────────────────────────────

function Step2Who({
  data,
  onChange,
  firstRef,
}: {
  data: WizardData;
  onChange: (patch: Partial<WizardData>) => void;
  firstRef: React.Ref<HTMLButtonElement>;
}) {
  const toggleOccasion = (id: string) =>
    onChange({
      occasions: data.occasions.includes(id)
        ? data.occasions.filter((o) => o !== id)
        : [...data.occasions, id],
    });

  return (
    <div role="group" aria-label="Step 2 of 3: Who" className="space-y-7">
      {/* Party size stepper */}
      <div>
        <p className="mb-4 text-center font-inter text-[10px] uppercase tracking-widest text-baba-cream/50">
          Party Size
        </p>
        <div className="flex items-center justify-center gap-8">
          <button
            ref={firstRef}
            type="button"
            onClick={() => onChange({ partySize: Math.max(1, data.partySize - 1) })}
            disabled={data.partySize <= 1}
            aria-label="Decrease party size"
            className="flex h-10 w-10 items-center justify-center border border-baba-gold/40 text-baba-cream transition-colors hover:bg-baba-gold/20 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-baba-gold"
          >
            <Minus size={14} />
          </button>
          <div className="min-w-[4rem] text-center">
            <span className="font-cormorant text-5xl italic text-baba-gold">
              {data.partySize >= 12 ? '12+' : data.partySize}
            </span>
            <p className="mt-0.5 font-inter text-xs text-baba-cream/40">
              {data.partySize === 1 ? 'guest' : 'guests'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange({ partySize: Math.min(12, data.partySize + 1) })}
            disabled={data.partySize >= 12}
            aria-label="Increase party size"
            className="flex h-10 w-10 items-center justify-center border border-baba-gold/40 text-baba-cream transition-colors hover:bg-baba-gold/20 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-baba-gold"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      {/* Occasion (optional multi-select) */}
      <div>
        <p className="mb-3 font-inter text-[10px] uppercase tracking-widest text-baba-cream/50">
          Occasion{' '}
          <span className="normal-case text-baba-cream/30">(optional)</span>
        </p>
        <div className="grid grid-cols-2 gap-2">
          {BOOKING_OCCASIONS.map(({ id, label, emoji }) => {
            const active = data.occasions.includes(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => toggleOccasion(id)}
                aria-pressed={active}
                className={[
                  'flex items-center gap-2.5 border px-3 py-2.5 font-inter text-xs transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-baba-gold',
                  active
                    ? 'border-baba-gold bg-baba-gold/15 text-baba-cream'
                    : 'border-baba-gold/20 text-baba-cream/60 hover:border-baba-gold/50',
                ].join(' ')}
              >
                <span className={[
                  'flex h-4 w-4 shrink-0 items-center justify-center',
                  active ? 'bg-baba-gold' : 'border border-baba-gold/40',
                ].join(' ')}>
                  {active && <Check size={9} className="text-baba-black" />}
                </span>
                <span>{emoji ? `${emoji} ${label}` : label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Step 3: You ─────────────────────────────────────────────────────────────

function Step3You({
  formId,
  data,
  onChange,
  onSubmit,
  fieldClass,
  labelClass,
  firstRef,
}: {
  formId: string;
  data: WizardData;
  onChange: (patch: Partial<WizardData>) => void;
  onSubmit: (e: FormEvent) => void;
  fieldClass: string;
  labelClass: string;
  firstRef: React.Ref<HTMLInputElement>;
}) {
  const id = useId();

  return (
    <form id={formId} onSubmit={onSubmit} role="group" aria-label="Step 3 of 3: You" className="space-y-4">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={data.website}
        onChange={(e) => onChange({ website: e.target.value })}
        className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0"
      />
      <div>
        <label htmlFor={`${id}-name`} className={labelClass}>Full Name</label>
        <input
          ref={firstRef}
          id={`${id}-name`}
          type="text"
          required
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Your full name"
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor={`${id}-email`} className={labelClass}>Email Address</label>
        <input
          id={`${id}-email`}
          type="email"
          required
          value={data.email}
          onChange={(e) => onChange({ email: e.target.value })}
          placeholder="your@email.com"
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor={`${id}-phone`} className={labelClass}>Phone Number</label>
        <input
          id={`${id}-phone`}
          type="tel"
          required
          value={data.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
          placeholder="+44 ..."
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor={`${id}-notes`} className={labelClass}>
          Special Requests{' '}
          <span className="normal-case text-baba-cream/30">(optional)</span>
        </label>
        <textarea
          id={`${id}-notes`}
          rows={3}
          value={data.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          placeholder="Dietary requirements, allergies, occasions..."
          className={`${fieldClass} resize-none`}
        />
      </div>
    </form>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

const STEP_LABELS = ['When', 'Who', 'You'] as const;

const stepVariants = {
  enter: (dir: number) => ({ x: dir * 44, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:   (dir: number) => ({ x: dir * -44, opacity: 0 }),
};

export default function BookingModal() {
  const { isOpen, closeModal } = useBooking();
  const availabilityRules = useAvailabilityRules(isOpen && !BOOKINGS_PHONE_ONLY);

  const [step,      setStep]      = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [submitted,    setSubmitted]    = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError,  setSubmitError]  = useState<string | null>(null);
  const [data,         setData]         = useState<WizardData>(makeInitialData);

  const panelRef  = useRef<HTMLDivElement>(null);
  const step1Ref  = useRef<HTMLButtonElement>(null);
  const step2Ref  = useRef<HTMLButtonElement>(null);
  const step3Ref  = useRef<HTMLInputElement>(null);
  const callRef   = useRef<HTMLAnchorElement>(null);
  const baseId    = useId();
  const formId    = `${baseId}-form`;

  const patch = (p: Partial<WizardData>) => setData((prev) => ({ ...prev, ...p }));

  const goNext = () => {
    setDirection(1);
    setStep((s) => Math.min(3, s + 1) as 1 | 2 | 3);
  };
  const goBack = () => {
    setDirection(-1);
    setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3);
  };

  // Focus first interactive element when step changes
  useEffect(() => {
    if (!isOpen) return;
    const focusRefs = [step1Ref, step2Ref, step3Ref];
    const target = BOOKINGS_PHONE_ONLY ? callRef : focusRefs[step - 1];
    const t = window.setTimeout(() => target.current?.focus(), 340);
    return () => window.clearTimeout(t);
  }, [step, isOpen]);

  // Escape to close + scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeModal(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, closeModal]);

  // Reset all state after close animation finishes
  useEffect(() => {
    if (!isOpen) {
      const t = window.setTimeout(() => {
        setStep(1);
        setDirection(1);
        setSubmitted(false);
        setIsSubmitting(false);
        setSubmitError(null);
        setData(makeInitialData());
      }, 300);
      return () => window.clearTimeout(t);
    }
  }, [isOpen]);

  // Focus trap
  const trapFocus = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !panelRef.current) return;
    const els = panelRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    if (els.length === 0) return;
    const first = els[0];
    const last  = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await submitBooking({
        date: data.selectedDate,
        time: data.selectedTime,
        partySize: data.partySize,
        occasions: data.occasions,
        name: data.name,
        email: data.email,
        phone: data.phone,
        notes: data.notes,
        website: data.website,
      });
      setSubmitted(true);
      window.setTimeout(() => closeModal(), 3000);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again or contact us directly.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const step1Valid = !!data.selectedDate && !!data.selectedTime;

  const fieldClass =
    'w-full min-h-[44px] bg-baba-black text-baba-cream border border-baba-gold/30 px-4 py-2 font-inter text-sm placeholder:text-baba-cream/30 focus:outline-none focus:border-baba-gold transition-colors';
  const labelClass =
    'block font-inter text-xs uppercase tracking-widest text-baba-cream/60 mb-1.5';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto px-4 py-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-baba-black/95 backdrop-blur-[4px]"
            onClick={closeModal}
            aria-hidden="true"
          />

          {/* Panel */}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${baseId}-title`}
            onKeyDown={trapFocus}
            className="relative z-10 w-full max-w-lg border-2 border-baba-gold bg-baba-charcoal p-6 shadow-2xl"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          >
            <CornerOrnament className="left-1.5 top-1.5" />
            <CornerOrnament className="right-1.5 top-1.5 rotate-90" />
            <CornerOrnament className="bottom-1.5 left-1.5 -rotate-90" />
            <CornerOrnament className="bottom-1.5 right-1.5 rotate-180" />

            <button
              type="button"
              onClick={closeModal}
              aria-label="Close reservation form"
              className="absolute right-4 top-4 text-baba-cream transition-colors hover:text-baba-gold"
            >
              <X size={22} />
            </button>

            {BOOKINGS_PHONE_ONLY ? (
              /* Bookings are taken by phone — see RESTORE_ONLINE_BOOKING.md.
                 The wizard below is intact and returns when the flag flips. */
              <BookingCallPanel ref={callRef} titleId={`${baseId}-title`} />
            ) : submitted ? (
              /* ── Success state ── */
              <div className="flex flex-col items-center py-10 text-center">
                <CheckCircle className="text-baba-gold" size={56} />
                <h2 className="mt-5 font-cormorant text-3xl italic text-baba-cream">
                  Thank you, {data.name || 'Guest'}
                </h2>
                <p className="mt-2 font-inter text-sm font-medium text-baba-gold">
                  Table for {data.partySize >= 12 ? '12+' : data.partySize} ·{' '}
                  {formatDateDisplay(data.selectedDate)} at {data.selectedTime}
                </p>
                <p className="mt-3 font-inter text-sm text-baba-cream/70">
                  We&apos;ve received your reservation request. Our team will be in
                  touch shortly.
                </p>
              </div>
            ) : (
              <>
                {/* ── Header ── */}
                <div className="mb-4 text-center">
                  <p dir="rtl" lang="fa" className="font-nastaliq text-base text-baba-gold">
                    رزرو میز
                  </p>
                  <h2
                    id={`${baseId}-title`}
                    className="mt-1 font-cormorant text-3xl italic text-baba-cream"
                  >
                    Reserve Your Table
                  </h2>
                </div>

                {/* ── Progress dots ── */}
                <div className="relative mx-auto mb-6 w-52">
                  {/* Base line */}
                  <div className="absolute left-[14px] right-[14px] top-[14px] h-px bg-baba-gold/20" />
                  {/* Gold fill */}
                  <div
                    className="absolute left-[14px] top-[14px] h-px bg-baba-gold transition-all duration-400"
                    style={{
                      width:
                        step === 1 ? 0
                        : step === 2 ? 'calc(50% - 14px)'
                        : 'calc(100% - 28px)',
                    }}
                  />
                  {/* Dots */}
                  <div className="relative flex justify-between">
                    {STEP_LABELS.map((label, idx) => {
                      const num    = idx + 1;
                      const active = step === num;
                      const done   = step > num;
                      return (
                        <div key={num} className="flex flex-col items-center gap-1.5">
                          <div
                            className={[
                              'flex h-7 w-7 items-center justify-center rounded-full font-inter text-xs transition-all duration-300',
                              active || done
                                ? 'bg-baba-gold text-baba-black font-semibold'
                                : 'border border-baba-gold/30 text-baba-cream/40',
                            ].join(' ')}
                            aria-current={active ? 'step' : undefined}
                          >
                            {done ? <Check size={11} /> : num}
                          </div>
                          <span
                            className={[
                              'font-inter text-[9px] uppercase tracking-widest',
                              active ? 'text-baba-gold' : 'text-baba-cream/40',
                            ].join(' ')}
                          >
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ── Animated step content ── */}
                <div className="overflow-hidden">
                  <AnimatePresence custom={direction} mode="wait">
                    <motion.div
                      key={step}
                      custom={direction}
                      variants={stepVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                      {step === 1 && (
                        <Step1When
                          rules={availabilityRules}
                          data={data}
                          onChange={patch}
                          firstRef={step1Ref}
                        />
                      )}
                      {step === 2 && (
                        <Step2Who data={data} onChange={patch} firstRef={step2Ref} />
                      )}
                      {step === 3 && (
                        <Step3You
                          formId={formId}
                          data={data}
                          onChange={patch}
                          onSubmit={handleSubmit}
                          fieldClass={fieldClass}
                          labelClass={labelClass}
                          firstRef={step3Ref}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="mt-4 border border-red-500/40 bg-red-950/30 px-4 py-3 font-inter text-sm text-red-200/90"
                  >
                    {submitError}{' '}
                    Call{' '}
                    <a
                      href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}
                      className="text-baba-gold underline underline-offset-2"
                    >
                      {contactInfo.phone}
                    </a>{' '}
                    or email{' '}
                    <a
                      href={`mailto:${contactInfo.email}`}
                      className="text-baba-gold underline underline-offset-2"
                    >
                      {contactInfo.email}
                    </a>
                    .
                  </p>
                )}

                {/* ── Navigation buttons ── */}
                <div className={`mt-5 flex gap-3 ${step > 1 ? 'justify-between' : 'justify-end'}`}>
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={goBack}
                      className="min-h-[44px] border border-baba-gold/40 px-5 py-2 font-inter text-sm text-baba-cream/70 transition-colors hover:border-baba-gold hover:text-baba-cream focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-baba-gold"
                    >
                      ← Back
                    </button>
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={step === 1 && !step1Valid}
                      className="min-h-[44px] flex-1 bg-baba-gold py-2 font-cormorant text-xl italic text-baba-black transition-colors hover:bg-baba-gold-light disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-baba-gold focus-visible:ring-offset-2 focus-visible:ring-offset-baba-charcoal"
                    >
                      Next →
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form={formId}
                      disabled={isSubmitting}
                      aria-busy={isSubmitting}
                      className="min-h-[44px] flex-1 bg-baba-gold py-3 font-cormorant text-xl italic text-baba-black transition-colors hover:bg-baba-gold-light disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-baba-gold focus-visible:ring-offset-2 focus-visible:ring-offset-baba-charcoal"
                    >
                      {isSubmitting ? 'Reserving…' : 'Reserve Table'}
                    </button>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
