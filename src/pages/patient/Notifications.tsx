import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Pill,
  Calendar,
  FlaskConical,
  FileText,
  ChevronRight,
} from 'lucide-react';
import { usePatient, PatientNotification } from '@/src/context/PatientContext';
import {
  PatientLoadingSkeleton,
  PatientEmptyState,
  PatientErrorState,
} from '@/src/components/patient/PatientStateView';
import { cn } from '@/src/lib/utils';

export function PatientNotifications() {
  const navigate = useNavigate();
  const {
    activeMember,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    viewState,
  } = usePatient();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  if (viewState === 'loading') return <PatientLoadingSkeleton cards={4} />;
  if (viewState === 'error') return <PatientErrorState />;

  const memberNotifs = notifications.filter(n => n.memberId === activeMember.id);
  const displayed =
    filter === 'unread' ? memberNotifs.filter(n => !n.read) : memberNotifs;

  if (viewState === 'empty' || memberNotifs.length === 0) {
    return (
      <PatientEmptyState
        title="You are all caught up"
        description="Medication reminders, new lab reports, and appointment alerts will appear here."
      />
    );
  }

  const getCategoryIcon = (cat: PatientNotification['category']) => {
    switch (cat) {
      case 'medication':
        return <Pill className="h-4 w-4 text-teal-700" />;
      case 'appointment':
        return <Calendar className="h-4 w-4 text-blue-700" />;
      case 'lab':
        return <FlaskConical className="h-4 w-4 text-blue-700" />;
      default:
        return <FileText className="h-4 w-4 text-slate-700" />;
    }
  };

  return (
    <div className="p-4 space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Alerts & Reminders</h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Delivery channels: Push, In-App, and SMS
          </p>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="min-h-[40px] px-3 rounded-xl bg-teal-50 text-teal-800 text-xs font-bold flex items-center gap-1.5 hover:bg-teal-100"
        >
          <CheckCheck className="h-4 w-4" />
          Mark all read
        </button>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={cn(
            'min-h-[40px] px-4 rounded-xl text-xs font-bold border',
            filter === 'all'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200'
          )}
        >
          All ({memberNotifs.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={cn(
            'min-h-[40px] px-4 rounded-xl text-xs font-bold border',
            filter === 'unread'
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-slate-700 border-slate-200'
          )}
        >
          Unread ({memberNotifs.filter(n => !n.read).length})
        </button>
      </div>

      {displayed.length === 0 ? (
        <PatientEmptyState
          title="No unread alerts"
          description="All notifications have been reviewed."
          actionLabel="View All Alerts"
          onAction={() => setFilter('all')}
        />
      ) : (
        <div className="space-y-2.5">
          {displayed.map(item => (
            <div
              key={item.id}
              onClick={() => {
                markNotificationRead(item.id);
                if (item.actionRoute) navigate(item.actionRoute);
              }}
              className={cn(
                'rounded-2xl border p-4 cursor-pointer transition-colors space-y-2',
                item.read
                  ? 'bg-white border-slate-200/80'
                  : 'bg-blue-50/40 border-blue-200 shadow-2xs'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    {getCategoryIcon(item.category)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 leading-snug">{item.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {item.timestamp} • {item.channel}
                    </p>
                  </div>
                </div>
                {!item.read && (
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                )}
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">{item.message}</p>

              {item.actionLabel && (
                <div className="flex items-center justify-end text-xs font-bold text-teal-700 pt-1">
                  <span>{item.actionLabel}</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
