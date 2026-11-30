import React from 'react';
import { RefreshCw, WifiOff, Inbox } from 'lucide-react';
import { usePatient } from '@/src/context/PatientContext';

export function PatientLoadingSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="space-y-3 p-4 animate-pulse" aria-busy="true" aria-label="Loading patient data">
      <div className="h-24 rounded-2xl bg-slate-200/70" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-20 rounded-2xl bg-slate-200/60" />
        <div className="h-20 rounded-2xl bg-slate-200/60" />
      </div>
      {Array.from({ length: cards }).map((_, idx) => (
        <div key={idx} className="rounded-2xl bg-white p-4 border border-slate-200/70 space-y-2.5">
          <div className="flex justify-between">
            <div className="h-4 w-1/2 rounded bg-slate-200" />
            <div className="h-4 w-16 rounded bg-slate-200" />
          </div>
          <div className="h-3 w-3/4 rounded bg-slate-100" />
          <div className="h-10 w-full rounded-xl bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function PatientEmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="m-4 rounded-2xl bg-white border border-slate-200/80 p-8 text-center shadow-2xs">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-teal-600 px-5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function PatientErrorState({
  title = 'Unable to sync with hospital server',
  description = 'Please check your mobile connection. Cached medications and emergency contacts remain available.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  const { setViewState } = usePatient();
  return (
    <div className="m-4 rounded-2xl bg-white border border-rose-200 p-6 text-center shadow-2xs">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <WifiOff className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{description}</p>
      <button
        type="button"
        onClick={() => (onRetry ? onRetry() : setViewState('normal'))}
        className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
      >
        <RefreshCw className="h-4 w-4" />
        Try Again
      </button>
    </div>
  );
}
