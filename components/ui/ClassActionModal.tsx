'use client';

import { useEffect, useState } from 'react';
import { CalendarClock, XCircle, X, AlertCircle } from 'lucide-react';
import { ScheduledClass } from '@/types';
import Button from './Button';

export type ClassAction = 'reschedule' | 'cancel';

interface ClassActionModalProps {
  action: ClassAction;
  scheduledClass: ScheduledClass;
  onClose: () => void;
  onReschedule: (scheduledAt: string, durationMinutes: number) => Promise<void>;
  onCancel: (reason: string) => Promise<void>;
}

// Format a Date as the value expected by <input type="datetime-local"> (local time)
const toLocalInputValue = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function ClassActionModal({
  action,
  scheduledClass,
  onClose,
  onReschedule,
  onCancel,
}: ClassActionModalProps) {
  const [dateTime, setDateTime] = useState(toLocalInputValue(new Date(scheduledClass.scheduled_at)));
  const [duration, setDuration] = useState(scheduledClass.duration_minutes || 60);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !submitting && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, submitting]);

  const currentDate = new Date(scheduledClass.scheduled_at);
  const currentLabel = currentDate.toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (action === 'reschedule') {
      const newDate = new Date(dateTime);
      if (Number.isNaN(newDate.getTime())) {
        setError('Please choose a valid date and time.');
        return;
      }
      if (newDate <= new Date()) {
        setError('The new time must be in the future.');
        return;
      }
      if (newDate.getTime() === currentDate.getTime() && duration === scheduledClass.duration_minutes) {
        setError('Choose a different date, time or duration.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (action === 'reschedule') {
        await onReschedule(new Date(dateTime).toISOString(), duration);
      } else {
        await onCancel(reason.trim());
      }
    } catch (err: unknown) {
      const apiError = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(apiError || `Failed to ${action} the class. Please try again.`);
      setSubmitting(false);
    }
  };

  const isReschedule = action === 'reschedule';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => !submitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="class-action-title"
        className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className={`rounded-xl p-2.5 ${isReschedule ? 'bg-blue-100' : 'bg-red-100'}`}>
              {isReschedule ? (
                <CalendarClock className="h-5 w-5 text-blue-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
            </div>
            <div className="min-w-0">
              <h2 id="class-action-title" className="text-lg font-bold text-gray-800">
                {isReschedule ? 'Reschedule Class' : 'Cancel Class'}
              </h2>
              <p className="truncate text-sm text-gray-500">{scheduledClass.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600">
            Currently scheduled: <span className="font-medium text-gray-800">{currentLabel}</span>
          </div>

          {isReschedule ? (
            <>
              <div>
                <label htmlFor="new-datetime" className="mb-1 block text-sm font-medium text-gray-700">
                  New date &amp; time
                </label>
                <input
                  id="new-datetime"
                  type="datetime-local"
                  required
                  value={dateTime}
                  min={toLocalInputValue(new Date())}
                  onChange={(e) => setDateTime(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <label htmlFor="new-duration" className="mb-1 block text-sm font-medium text-gray-700">
                  Duration
                </label>
                <select
                  id="new-duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                  {Array.from(new Set([30, 45, 60, 90, 120, scheduledClass.duration_minutes || 60]))
                    .sort((a, b) => a - b)
                    .map((m) => (
                      <option key={m} value={m}>
                        {m} minutes
                      </option>
                    ))}
                </select>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-600">
                Enrolled students will be notified that this class is cancelled. This cannot be undone.
              </p>
              <div>
                <label htmlFor="cancel-reason" className="mb-1 block text-sm font-medium text-gray-700">
                  Reason <span className="font-normal text-gray-400">(optional, shared with students)</span>
                </label>
                <textarea
                  id="cancel-reason"
                  rows={3}
                  maxLength={500}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Instructor unavailable due to illness"
                  className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
                />
              </div>
            </>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              {isReschedule ? 'Close' : 'Keep Class'}
            </Button>
            {isReschedule ? (
              <Button type="submit" variant="primary" isLoading={submitting}>
                Save New Time
              </Button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Cancelling…' : 'Cancel Class'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
