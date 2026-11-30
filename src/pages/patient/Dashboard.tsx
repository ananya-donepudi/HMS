import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Check,
  Clock,
  FileText,
  Pill,
  IndianRupee,
  Video,
  FlaskConical,
  MapPin,
  PhoneCall,
  ChevronRight,
  AlertCircle,
  HeartPulse,
  CalendarPlus,
  ClipboardCheck,
  X,
} from 'lucide-react';
import { usePatient, MedicationDose, PatientAppointment } from '@/src/context/PatientContext';
import {
  PatientLoadingSkeleton,
  PatientEmptyState,
  PatientErrorState,
} from '@/src/components/patient/PatientStateView';
import { buildGoogleCalendarUrl, downloadIcsCalendarFile } from '@/src/lib/calendarUtils';
import { PatientTelemedicine } from './Telemedicine';
import { cn } from '@/src/lib/utils';

export function PatientDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    activeMember,
    doses,
    toggleDoseTaken,
    resolveMissedDose,
    appointments,
    prescriptions,
    notifications,
    viewState,
  } = usePatient();

  const [isTeleconsultOpen, setIsTeleconsultOpen] = useState(false);
  const [missedDoseModal, setMissedDoseModal] = useState<MedicationDose | null>(null);
  const [calendarModalApt, setCalendarModalApt] = useState<PatientAppointment | null>(null);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [confirmationToast, setConfirmationToast] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('teleconsult') === 'true') {
      setIsTeleconsultOpen(true);
    }
  }, [searchParams]);

  const showToast = (msg: string) => {
    setConfirmationToast(msg);
    setTimeout(() => setConfirmationToast(null), 2800);
  };

  if (viewState === 'loading') return <PatientLoadingSkeleton cards={3} />;
  if (viewState === 'error') return <PatientErrorState />;
  if (viewState === 'empty') {
    return (
      <PatientEmptyState
        title="No active care tasks today"
        description={`No medications or upcoming visits are scheduled for ${activeMember.name} right now.`}
        actionLabel="Book an Appointment"
        onAction={() => navigate('/patient/appointments', { state: { tab: 'book' } })}
      />
    );
  }

  const memberDoses = doses.filter(d => d.memberId === activeMember.id);
  const takenCount = memberDoses.filter(d => d.status === 'taken').length;
  const priorityDoses = memberDoses.filter(d => d.status === 'due' || d.status === 'missed');
  const displayDoses = priorityDoses.length > 0 ? priorityDoses : memberDoses.slice(0, 2);

  const memberAppointments = appointments.filter(
    a => a.memberId === activeMember.id && (a.status === 'Upcoming' || a.status === 'Rescheduled')
  );
  const nextAppointment = memberAppointments[0];

  const lowStockMeds = prescriptions.filter(
    p => p.memberId === activeMember.id && p.status === 'Active' && p.daysRemaining <= 4
  );
  const unreadAlerts = notifications.filter(
    n => n.memberId === activeMember.id && !n.read
  );

  const handleToggleDose = (dose: MedicationDose) => {
    if (dose.status === 'missed') {
      setMissedDoseModal(dose);
      return;
    }
    toggleDoseTaken(dose.id);
    if (dose.status !== 'taken') {
      showToast(`Logged ${dose.medicineName} (${dose.timing}) as taken`);
    }
  };

  const openGoogleCalendar = (apt: PatientAppointment) => {
    const url = buildGoogleCalendarUrl({
      title: `Hospital Visit: ${apt.doctorName} (${apt.specialty})`,
      description: `Patient: ${activeMember.name} (${activeMember.uhid})\nMode: ${apt.mode}\n${apt.prepNote || ''}`,
      location: apt.location,
      startDateIso: apt.isoDateTime,
      durationMinutes: 30,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    setCalendarModalApt(null);
    showToast('Opened Google Calendar event draft');
  };

  const handleIcsDownload = (apt: PatientAppointment) => {
    downloadIcsCalendarFile(
      {
        title: `Hospital Visit: ${apt.doctorName} (${apt.specialty})`,
        description: `Patient: ${activeMember.name} (${activeMember.uhid}). ${apt.prepNote || ''}`,
        location: apt.location,
        startDateIso: apt.isoDateTime,
        durationMinutes: 30,
      },
      `${apt.id.toLowerCase()}-visit.ics`
    );
    setCalendarModalApt(null);
    showToast('Calendar invite (.ics) downloaded for Apple/Device Calendar');
  };

  return (
    <div className="p-4 space-y-4 pb-6">
      {/* Confirmation Banner */}
      {confirmationToast && (
        <div className="rounded-xl bg-teal-700 text-white px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between shadow-md">
          <span>{confirmationToast}</span>
          <button type="button" onClick={() => setConfirmationToast(null)} className="p-1">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 1. Personalized Greeting & Medication Adherence Snapshot */}
      <section className="rounded-2xl bg-gradient-to-br from-teal-700 to-blue-700 text-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-teal-100">
              {activeMember.relation === 'Self'
                ? 'Welcome back'
                : `Caregiver view for ${activeMember.relation}`}
            </p>
            <h1 className="text-xl font-bold tracking-tight mt-0.5">
              Hello, {activeMember.name.split(' ')[0]}
            </h1>
            <p className="text-xs text-blue-100 mt-1">
              Primary Doctor: {activeMember.primaryDoctor}
            </p>
          </div>
          <div className="rounded-xl bg-white/15 backdrop-blur-xs px-3 py-2 text-right shrink-0">
            <p className="text-[11px] text-teal-100 font-medium">Today’s Doses</p>
            <p className="text-lg font-extrabold tabular-nums leading-tight">
              {takenCount}/{memberDoses.length}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Priority Card: Medicines Due Now (Interactive Check-off) */}
      <section className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Today’s Medicines</h2>
            <p className="text-xs text-slate-500">
              Tap a checkbox to record when you take a dose
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/patient/medicines')}
            className="min-h-[44px] px-2 text-xs font-bold text-teal-700 flex items-center gap-0.5 hover:underline"
          >
            All ({memberDoses.length})
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {displayDoses.map(dose => {
            const isTaken = dose.status === 'taken';
            const isMissed = dose.status === 'missed';
            const isDue = dose.status === 'due';

            return (
              <div
                key={dose.id}
                className={cn(
                  'rounded-xl border p-3 flex items-center gap-3 transition-colors',
                  isMissed
                    ? 'bg-amber-50/70 border-amber-200'
                    : isDue
                    ? 'bg-blue-50/50 border-blue-200'
                    : isTaken
                    ? 'bg-slate-50 border-slate-200/70'
                    : 'bg-white border-slate-200'
                )}
              >
                <button
                  type="button"
                  onClick={() => handleToggleDose(dose)}
                  aria-label={`Mark ${dose.medicineName} as ${isTaken ? 'not taken' : 'taken'}`}
                  className={cn(
                    'h-11 w-11 rounded-xl flex items-center justify-center shrink-0 border-2 transition-colors',
                    isTaken
                      ? 'bg-teal-600 border-teal-600 text-white'
                      : isMissed
                      ? 'bg-white border-amber-500 text-amber-700'
                      : 'bg-white border-blue-500 text-transparent hover:bg-blue-50'
                  )}
                >
                  {isTaken ? <Check className="h-5 w-5 stroke-[2.5]" /> : isMissed ? <AlertCircle className="h-5 w-5" /> : <Check className="h-5 w-5" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        'text-sm font-bold truncate',
                        isTaken ? 'text-slate-500 line-through' : 'text-slate-900'
                      )}
                    >
                      {dose.medicineName} {dose.strength}
                    </p>
                    <span
                      className={cn(
                        'text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0 tabular-nums',
                        isTaken
                          ? 'bg-teal-100 text-teal-800'
                          : isMissed
                          ? 'bg-amber-100 text-amber-900'
                          : isDue
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-slate-100 text-slate-600'
                      )}
                    >
                      {isTaken ? `Taken ${dose.takenAt}` : isMissed ? 'Missed' : isDue ? 'Due Now' : dose.scheduledTime}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-teal-700 mt-0.5">
                    {dose.timing} • {dose.doseAmount}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{dose.instructions}</p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-500 pt-1">
          Self-reported tracker synced with your active hospital prescriptions. Never double a missed dose without asking your doctor.
        </p>
      </section>

      {/* 3. Next Appointment Card */}
      <section className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Next Appointment</h2>
          <button
            type="button"
            onClick={() => navigate('/patient/appointments')}
            className="min-h-[44px] px-2 text-xs font-bold text-blue-700 flex items-center gap-0.5 hover:underline"
          >
            All Visits
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {nextAppointment ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900">{nextAppointment.doctorName}</p>
                <p className="text-xs font-medium text-slate-600">{nextAppointment.specialty}</p>
              </div>
              <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2 py-1 rounded-md">
                {nextAppointment.mode}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700">
              <div className="flex items-center gap-2 font-semibold tabular-nums">
                <Clock className="h-4 w-4 text-blue-600 shrink-0" />
                <span>
                  {nextAppointment.dateDisplay} • {nextAppointment.timeDisplay}
                </span>
              </div>
              <div className="flex items-start gap-2 text-slate-600">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{nextAppointment.location}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCalendarModalApt(nextAppointment)}
                className="flex-1 min-h-[44px] rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 hover:bg-slate-100 transition-colors"
              >
                <CalendarPlus className="h-4 w-4 text-blue-600" />
                Add to Calendar
              </button>
              {nextAppointment.mode === 'Video' ? (
                <button
                  type="button"
                  onClick={() => setIsTeleconsultOpen(true)}
                  className="flex-1 min-h-[44px] rounded-xl bg-blue-600 text-xs font-bold text-white flex items-center justify-center gap-1.5 hover:bg-blue-700 transition-colors"
                >
                  <Video className="h-4 w-4" />
                  Join Video
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/patient/appointments')}
                  className="flex-1 min-h-[44px] rounded-xl bg-teal-600 text-xs font-bold text-white flex items-center justify-center gap-1.5 hover:bg-teal-700 transition-colors"
                >
                  Token #{nextAppointment.tokenNumber || 14} • Directions
                </button>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/patient/appointments', { state: { tab: 'book' } })}
            className="w-full min-h-[48px] rounded-xl border border-dashed border-slate-300 text-sm font-semibold text-blue-700 hover:bg-blue-50/40 transition-colors"
          >
            + Book a Doctor Consultation
          </button>
        )}
      </section>

      {/* 4. Important Alerts & Refill / Report Ready Banner */}
      {(lowStockMeds.length > 0 || unreadAlerts.length > 0) && (
        <section className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2.5">
          <h2 className="text-sm font-bold text-slate-900">Action Needed</h2>
          {unreadAlerts.slice(0, 2).map(alert => (
            <button
              key={alert.id}
              type="button"
              onClick={() => navigate(alert.actionRoute || '/patient/notifications')}
              className="w-full min-h-[48px] rounded-xl bg-blue-50/60 border border-blue-100 p-3 flex items-center justify-between gap-2 text-left hover:bg-blue-50 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{alert.title}</p>
                <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">{alert.message}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-blue-700 shrink-0" />
            </button>
          ))}
          {lowStockMeds.slice(0, 1).map(med => (
            <button
              key={med.id}
              type="button"
              onClick={() => navigate('/patient/medicines', { state: { subTab: 'prescriptions' } })}
              className="w-full min-h-[48px] rounded-xl bg-amber-50/70 border border-amber-200 p-3 flex items-center justify-between gap-2 text-left hover:bg-amber-50 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-amber-950 truncate">
                  {med.name} {med.strength} running low ({med.daysRemaining} days left)
                </p>
                <p className="text-xs text-amber-800 mt-0.5">
                  Tap to reorder from Hospital Pharmacy
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-amber-800 shrink-0" />
            </button>
          ))}
        </section>
      )}

      {/* 5. Compact 2x3 Care & Hospital Services Grid */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-slate-900 px-0.5">Hospital Services</h2>
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => setIsTeleconsultOpen(true)}
            className="min-h-[84px] rounded-2xl bg-white border border-slate-200/80 p-3 flex flex-col items-center justify-center gap-2 text-center hover:border-blue-300 transition-colors shadow-2xs"
          >
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Video className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-slate-800 leading-tight">Video Visit</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/patient/appointments', { state: { tab: 'labs' } })}
            className="min-h-[84px] rounded-2xl bg-white border border-slate-200/80 p-3 flex flex-col items-center justify-center gap-2 text-center hover:border-teal-300 transition-colors shadow-2xs"
          >
            <div className="h-9 w-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <FlaskConical className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-slate-800 leading-tight">Book Lab</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/patient/medicines', { state: { subTab: 'pharmacy' } })}
            className="min-h-[84px] rounded-2xl bg-white border border-slate-200/80 p-3 flex flex-col items-center justify-center gap-2 text-center hover:border-teal-300 transition-colors shadow-2xs"
          >
            <div className="h-9 w-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Pill className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-slate-800 leading-tight">Pharmacy</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/patient/records', { state: { category: 'Discharge Summaries' } })}
            className="min-h-[84px] rounded-2xl bg-white border border-slate-200/80 p-3 flex flex-col items-center justify-center gap-2 text-center hover:border-blue-300 transition-colors shadow-2xs"
          >
            <div className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-slate-800 leading-tight">Care Plan</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/patient/billing')}
            className="min-h-[84px] rounded-2xl bg-white border border-slate-200/80 p-3 flex flex-col items-center justify-center gap-2 text-center hover:border-blue-300 transition-colors shadow-2xs"
          >
            <div className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <IndianRupee className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-slate-800 leading-tight">Bills & Pay</span>
          </button>

          <button
            type="button"
            onClick={() => setEmergencyModalOpen(true)}
            className="min-h-[84px] rounded-2xl bg-rose-50 border border-rose-200 p-3 flex flex-col items-center justify-center gap-2 text-center hover:bg-rose-100 transition-colors shadow-2xs"
          >
            <div className="h-9 w-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <PhoneCall className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-rose-800 leading-tight">Emergency</span>
          </button>
        </div>
      </section>

      {/* 6. Compact Health Summary Card */}
      <section className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HeartPulse className="h-4 w-4 text-teal-700" />
            <h2 className="text-sm font-bold text-slate-900">Health Snapshot</h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/patient/records', { state: { category: 'Health Summary' } })}
            className="text-xs font-semibold text-blue-700 hover:underline"
          >
            Full Summary
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-50 p-2.5">
            <p className="text-[11px] text-slate-500">Blood Pressure</p>
            <p className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">118/76</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5">
            <p className="text-[11px] text-slate-500">HbA1c</p>
            <p className="text-sm font-bold text-teal-700 tabular-nums mt-0.5">6.4%</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5">
            <p className="text-[11px] text-slate-500">Blood Group</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{activeMember.bloodGroup}</p>
          </div>
        </div>
        <p className="text-xs text-slate-600">
          Allergies: <strong className="text-slate-800">{activeMember.allergies.join(', ')}</strong>
        </p>
      </section>

      {/* Missed Dose Clinical Safety Modal */}
      {missedDoseModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Missed Dose: {missedDoseModal.medicineName}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Scheduled for {missedDoseModal.timing} ({missedDoseModal.scheduledTime})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMissedDoseModal(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 leading-relaxed">
              <strong>Safety Notice:</strong> Do not take two doses together to make up for a missed pill. Check with your care team or hospital pharmacist if unsure.
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  resolveMissedDose(missedDoseModal.id, 'taken');
                  setMissedDoseModal(null);
                  showToast('Logged late dose intake');
                }}
                className="w-full min-h-[44px] rounded-xl bg-teal-600 text-white text-sm font-bold hover:bg-teal-700"
              >
                I Just Took It (Log Late)
              </button>
              <button
                type="button"
                onClick={() => {
                  resolveMissedDose(missedDoseModal.id, 'skipped');
                  setMissedDoseModal(null);
                  showToast('Marked skipped — next scheduled dose stays active');
                }}
                className="w-full min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200"
              >
                Skip This Dose & Keep Next Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add to Calendar Modal */}
      {calendarModalApt && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">Add Visit to Calendar</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {calendarModalApt.doctorName} • {calendarModalApt.dateDisplay} at {calendarModalApt.timeDisplay}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCalendarModalApt(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Adds a timed Calendar Event with hospital location and a 30-minute reminder.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => openGoogleCalendar(calendarModalApt)}
                className="w-full min-h-[48px] rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 flex items-center justify-center gap-2"
              >
                <Calendar className="h-4 w-4" />
                Add to Google Calendar (Event)
              </button>
              <button
                type="button"
                onClick={() => handleIcsDownload(calendarModalApt)}
                className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-bold hover:bg-slate-50 flex items-center justify-center gap-2"
              >
                <FileText className="h-4 w-4 text-teal-700" />
                Apple / Device Calendar (.ics)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Contact Sheet */}
      {emergencyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-rose-700">Emergency & Urgent Help</h3>
                <p className="text-xs text-slate-600 mt-0.5">24/7 MedCore Emergency Desk & Ambulance</p>
              </div>
              <button
                type="button"
                onClick={() => setEmergencyModalOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm">
              <a
                href="tel:108"
                className="w-full min-h-[48px] rounded-xl bg-rose-600 text-white font-bold flex items-center justify-center gap-2 hover:bg-rose-700"
              >
                <PhoneCall className="h-4 w-4" />
                Call National Ambulance (108)
              </a>
              <a
                href="tel:+918040001066"
                className="w-full min-h-[48px] rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center gap-2 hover:bg-slate-800"
              >
                <PhoneCall className="h-4 w-4" />
                Hospital ER Hotline: 080-4000-1066
              </a>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                <p className="font-bold text-slate-900">Your Personal Emergency Contact</p>
                <p className="mt-0.5">
                  {activeMember.emergencyContact.name} ({activeMember.emergencyContact.relation}) •{' '}
                  <span className="tabular-nums font-semibold">{activeMember.emergencyContact.phone}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Teleconsultation Overlay Modal */}
      {isTeleconsultOpen && (
        <PatientTelemedicine
          onClose={() => {
            setIsTeleconsultOpen(false);
            if (searchParams.get('teleconsult') === 'true') {
              const params = new URLSearchParams(searchParams);
              params.delete('teleconsult');
              setSearchParams(params);
            }
          }}
        />
      )}
    </div>
  );
}
