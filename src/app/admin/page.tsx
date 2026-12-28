'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarX2, LogOut, Trash2 } from 'lucide-react';
import {
  AVAILABILITY_NOTICE_MAX_LENGTH,
  parseAvailabilityRules,
  type DateAvailabilityRule,
} from '@/lib/booking/availability';
import { getBookingSlotsForDate } from '@/lib/booking/slots';

const fieldClass =
  'w-full min-h-[44px] bg-baba-black text-baba-cream border border-baba-gold/30 px-4 py-2 font-inter text-sm placeholder:text-baba-cream/30 focus:outline-hidden focus:border-baba-gold transition-colors scheme-dark';
const labelClass =
  'block font-inter text-xs uppercase tracking-widest text-baba-cream/60 mb-1.5';

function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateDisplay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function defaultNotice(rule: {
  status: 'closed' | 'limited';
  lastBookableTime?: string;
}): string {
  if (rule.status === 'closed') {
    return 'We are fully booked on this date.';
  }
  return `We can only take bookings until ${rule.lastBookableTime} on this date.`;
}

function StatusBadge({ rule }: { rule: DateAvailabilityRule }) {
  if (rule.status === 'closed') {
    return (
      <span className="inline-flex items-center rounded-full border border-red-400/50 bg-red-400/10 px-2.5 py-0.5 font-inter text-[11px] text-red-200">
        Fully booked
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-amber-400/50 bg-amber-400/10 px-2.5 py-0.5 font-inter text-[11px] text-amber-100">
      Limited · until {rule.lastBookableTime}
    </span>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();

  const [rules, setRules] = useState<DateAvailabilityRule[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const savedTimer = useRef<number | null>(null);

  const [formDate, setFormDate] = useState('');
  const [formStatus, setFormStatus] = useState<'closed' | 'limited'>('closed');
  const [formTime, setFormTime] = useState('');
  const [formNotice, setFormNotice] = useState('');

  const today = toLocalDateString(new Date());
  const timeOptions = formDate ? getBookingSlotsForDate(formDate) : [];
  const todayRule = rules?.find((rule) => rule.date === today);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/admin/availability', { cache: 'no-store' })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace('/admin/login');
          return;
        }
        const body = (await response.json()) as {
          rules?: unknown;
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok) {
          setLoadError(body.error ?? 'Could not load availability.');
          return;
        }
        setRules(parseAvailabilityRules(body.rules) ?? []);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Could not reach the server. Please refresh the page.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    return () => {
      if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
    };
  }, []);

  const saveRules = useCallback(
    async (next: DateAvailabilityRule[]): Promise<boolean> => {
      setActionError(null);
      setIsSaving(true);
      try {
        const response = await fetch('/api/admin/availability', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rules: next }),
        });
        if (response.status === 401) {
          router.replace('/admin/login');
          return false;
        }
        const body = (await response.json()) as {
          rules?: unknown;
          error?: string;
        };
        if (!response.ok) {
          setActionError(body.error ?? 'Could not save changes.');
          return false;
        }
        setRules(parseAvailabilityRules(body.rules) ?? next);
        setJustSaved(true);
        if (savedTimer.current !== null) {
          window.clearTimeout(savedTimer.current);
        }
        savedTimer.current = window.setTimeout(() => setJustSaved(false), 2500);
        return true;
      } catch {
        setActionError('Could not reach the server. Please try again.');
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [router],
  );

  const upsertRule = useCallback(
    async (rule: DateAvailabilityRule): Promise<boolean> => {
      if (!rules) return false;
      const next = [
        ...rules.filter((existing) => existing.date !== rule.date),
        rule,
      ].sort((a, b) => a.date.localeCompare(b.date));
      return saveRules(next);
    },
    [rules, saveRules],
  );

  const removeRule = useCallback(
    (date: string) => {
      if (!rules) return;
      void saveRules(rules.filter((rule) => rule.date !== date));
    },
    [rules, saveRules],
  );

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (isSaving || !formDate) return;

    const notice = formNotice.trim();
    let rule: DateAvailabilityRule;
    if (formStatus === 'limited') {
      const lastBookableTime =
        formTime || timeOptions[timeOptions.length - 1] || '';
      if (!lastBookableTime) {
        setActionError('Pick a last bookable time for a limited day.');
        return;
      }
      rule = {
        date: formDate,
        status: 'limited',
        lastBookableTime,
        notice: notice || defaultNotice({ status: 'limited', lastBookableTime }),
      };
    } else {
      rule = {
        date: formDate,
        status: 'closed',
        notice: notice || defaultNotice({ status: 'closed' }),
      };
    }

    const saved = await upsertRule(rule);
    if (saved) {
      setFormDate('');
      setFormTime('');
      setFormNotice('');
      setFormStatus('closed');
    }
  };

  const markTodayFullyBooked = () => {
    void upsertRule({
      date: today,
      status: 'closed',
      notice: 'We are fully booked today. We apologise for the inconvenience.',
    });
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      router.replace('/admin/login');
    }
  };

  const upcomingRules = rules?.filter((rule) => rule.date >= today) ?? [];
  const pastRules = rules?.filter((rule) => rule.date < today) ?? [];

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 md:py-14">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-3">
        <div>
          <p className="font-inter text-[10px] uppercase tracking-widest text-baba-gold">
            Baba Cafe &amp; Grill
          </p>
          <h1 className="mt-1 font-cormorant text-3xl italic text-baba-cream sm:text-4xl">
            Booking Availability
          </h1>
          <p className="mt-2 max-w-md font-inter text-sm text-baba-cream/60">
            Mark days as fully booked or limit the last bookable time. Changes
            appear on the website immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap border border-baba-gold/40 px-3 py-2 font-inter text-sm text-baba-cream/70 transition-colors hover:border-baba-gold hover:text-baba-cream focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-baba-gold sm:px-4"
        >
          <LogOut size={14} />
          Log out
        </button>
      </div>

      {loadError && (
        <p
          role="alert"
          className="mb-6 border border-red-500/40 bg-red-950/30 px-4 py-3 font-inter text-sm text-red-200/90"
        >
          {loadError}
        </p>
      )}

      {!rules && !loadError && (
        <p className="font-inter text-sm text-baba-cream/50">Loading…</p>
      )}

      {rules && (
        <>
          {/* Quick action */}
          <div className="mb-8 border border-baba-gold/25 bg-baba-charcoal p-5">
            {todayRule?.status === 'closed' ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-inter text-sm text-baba-cream/80">
                  <span className="text-red-300">Today is marked as fully
                  booked.</span>{' '}
                  New reservations for today are blocked.
                </p>
                <button
                  type="button"
                  onClick={() => removeRule(today)}
                  disabled={isSaving}
                  className="min-h-[44px] w-full shrink-0 border border-baba-gold/40 px-4 py-2 font-inter text-sm text-baba-cream/70 transition-colors hover:border-baba-gold hover:text-baba-cream disabled:opacity-50 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-baba-gold sm:w-auto"
                >
                  Reopen today
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-inter text-sm text-baba-cream/80">
                  Busy night? Stop taking reservations for the rest of today.
                </p>
                <button
                  type="button"
                  onClick={markTodayFullyBooked}
                  disabled={isSaving}
                  className="flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 bg-baba-gold px-5 py-2 font-cormorant text-lg italic text-baba-black transition-colors hover:bg-baba-gold-light disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-baba-gold focus-visible:ring-offset-2 focus-visible:ring-offset-baba-charcoal sm:w-auto"
                >
                  <CalendarX2 size={16} />
                  Mark today fully booked
                </button>
              </div>
            )}
          </div>

          {/* Add a date */}
          <section className="mb-10 border border-baba-gold/25 bg-baba-charcoal p-5">
            <h2 className="mb-4 font-cormorant text-2xl italic text-baba-cream">
              Block out a date
            </h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rule-date" className={labelClass}>
                    Date
                  </label>
                  <input
                    id="rule-date"
                    type="date"
                    required
                    min={today}
                    value={formDate}
                    onChange={(e) => {
                      setFormDate(e.target.value);
                      setFormTime('');
                    }}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <span className={labelClass}>Availability</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        ['closed', 'Fully booked'],
                        ['limited', 'Limited'],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setFormStatus(value)}
                        aria-pressed={formStatus === value}
                        className={[
                          'min-h-[44px] border px-3 py-2 font-inter text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-baba-gold',
                          formStatus === value
                            ? 'border-baba-gold bg-baba-gold/15 text-baba-cream'
                            : 'border-baba-gold/20 text-baba-cream/60 hover:border-baba-gold/50',
                        ].join(' ')}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {formStatus === 'limited' && (
                <div>
                  <label htmlFor="rule-time" className={labelClass}>
                    Last bookable time
                  </label>
                  <select
                    id="rule-time"
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    disabled={!formDate}
                    className={fieldClass}
                  >
                    <option value="">
                      {formDate
                        ? 'Choose a time…'
                        : 'Pick a date first'}
                    </option>
                    {timeOptions.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="rule-notice" className={labelClass}>
                  Message shown to guests{' '}
                  <span className="normal-case text-baba-cream/30">
                    (optional)
                  </span>
                </label>
                <input
                  id="rule-notice"
                  type="text"
                  maxLength={AVAILABILITY_NOTICE_MAX_LENGTH}
                  value={formNotice}
                  onChange={(e) => setFormNotice(e.target.value)}
                  placeholder={
                    formStatus === 'closed'
                      ? 'e.g. We are fully booked on this date.'
                      : 'e.g. Private event — bookings until 17:00 only.'
                  }
                  className={fieldClass}
                />
              </div>

              <button
                type="submit"
                disabled={isSaving || !formDate}
                aria-busy={isSaving}
                className="min-h-[44px] w-full bg-baba-gold py-2 font-cormorant text-xl italic text-baba-black transition-colors hover:bg-baba-gold-light disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-baba-gold focus-visible:ring-offset-2 focus-visible:ring-offset-baba-charcoal"
              >
                {isSaving ? 'Saving…' : 'Save date'}
              </button>
            </form>
          </section>

          {actionError && (
            <p
              role="alert"
              className="mb-6 border border-red-500/40 bg-red-950/30 px-4 py-3 font-inter text-sm text-red-200/90"
            >
              {actionError}
            </p>
          )}
          {justSaved && !actionError && (
            <p
              role="status"
              className="mb-6 border border-baba-gold/40 bg-baba-gold/10 px-4 py-3 font-inter text-sm text-baba-gold-light"
            >
              Saved. The booking calendar is up to date.
            </p>
          )}

          {/* Managed dates */}
          <section>
            <h2 className="mb-4 font-cormorant text-2xl italic text-baba-cream">
              Managed dates
            </h2>
            {upcomingRules.length === 0 && pastRules.length === 0 && (
              <p className="font-inter text-sm text-baba-cream/50">
                No blocked or limited dates. Guests can book any open day.
              </p>
            )}
            <ul className="space-y-3">
              {upcomingRules.map((rule) => (
                <li
                  key={rule.date}
                  className="flex items-start justify-between gap-4 border border-baba-gold/20 bg-baba-charcoal px-4 py-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-inter text-sm text-baba-cream">
                        {formatDateDisplay(rule.date)}
                      </span>
                      <StatusBadge rule={rule} />
                    </div>
                    <p className="mt-1 font-inter text-xs text-baba-cream/55">
                      {rule.notice}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRule(rule.date)}
                    disabled={isSaving}
                    aria-label={`Remove rule for ${rule.date}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-baba-gold/25 text-baba-cream/50 transition-colors hover:border-red-400/60 hover:text-red-300 disabled:opacity-50 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-baba-gold"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>

            {pastRules.length > 0 && (
              <details className="mt-6">
                <summary className="cursor-pointer font-inter text-xs uppercase tracking-widest text-baba-cream/40 hover:text-baba-cream/70">
                  Past dates ({pastRules.length})
                </summary>
                <ul className="mt-3 space-y-3 opacity-60">
                  {pastRules.map((rule) => (
                    <li
                      key={rule.date}
                      className="flex items-start justify-between gap-4 border border-baba-gold/15 bg-baba-charcoal px-4 py-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-inter text-sm text-baba-cream">
                            {formatDateDisplay(rule.date)}
                          </span>
                          <StatusBadge rule={rule} />
                        </div>
                        <p className="mt-1 font-inter text-xs text-baba-cream/55">
                          {rule.notice}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeRule(rule.date)}
                        disabled={isSaving}
                        aria-label={`Remove rule for ${rule.date}`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center border border-baba-gold/25 text-baba-cream/50 transition-colors hover:border-red-400/60 hover:text-red-300 disabled:opacity-50 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-baba-gold"
                      >
                        <Trash2 size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        </>
      )}
    </main>
  );
}
