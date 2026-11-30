import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  CalendarPlus,
  CheckCircle2,
  FlaskConical,
  Navigation,
  X,
  FileText,
} from 'lucide-react';
import { usePatient, PatientAppointment } from '@/src/context/PatientContext';
import {
  PatientLoadingSkeleton,
  PatientEmptyState,
  PatientErrorState,
} from '@/src/components/patient/PatientStateView';
import { buildGoogleCalendarUrl, downloadIcsCalendarFile } from '@/src/lib/calendarUtils';
import { PatientTelemedicine } from './Telemedicine';
import { cn } from '@/src/lib/utils';

const DOCTOR_DIRECTORY = [
  { name: 'Dr. Sarah Johnson', specialty: 'Internal Medicine', campus: 'Main Campus • Wing B, Room 204', slots: ['09:30 AM', '11:00 AM', '03:30 PM'] },
  { name: 'Dr. Ravi Kumar', specialty: 'Endocrinology', campus: 'Main Campus • Wing A, Room 108', slots: ['10:00 AM', '02:00 PM', '04:30 PM'] },
  { name: 'Dr. Rajesh Iyer', specialty: 'Cardiology', campus: 'Heart Tower • Floor 3, Suite 302', slots: ['09:00 AM', '11:30 AM', '04:00 PM'] },
  { name: 'Dr. Arjun Mehta', specialty: 'Orthopedics', campus: 'East Block • Floor 1, Room 112', slots: ['10:30 AM', '01:00 PM', '05:00 PM'] },
];

const LAB_TESTS_CATALOG = [
  {
    name: 'HbA1c & Fasting Glucose',
    category: 'Diabetes Care',
    price: 590,
    fastingRequired: true,
    prepInstructions: ['Fast 10–12 hours prior (plain water allowed)', 'Take morning diabetes tablet after sample collection'],
  },
  {
    name: 'Complete Blood Count (CBC)',
    category: 'Routine Hematology',
    price: 350,
    fastingRequired: false,
    prepInstructions: ['No fasting required; stay hydrated before draw'],
  },
  {
    name: 'Comprehensive Lipid Profile',
    category: 'Heart Health',
    price: 750,
    fastingRequired: true,
    prepInstructions: ['Fast 10–12 hours before collection; avoid alcohol for 24 hours'],
  },
];

export function PatientAppointments() {
  const location = useLocation();
  const {
    activeMember,
    appointments,
    bookAppointment,
    cancelAppointment,
    rescheduleAppointment,
    confirmAppointment,
    labBookings,
    bookLabTest,
    viewState,
  } = usePatient();

  const [tab, setTab] = useState<'visits' | 'book' | 'labs'>('visits');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Upcoming' | 'Completed' | 'Cancelled'>('All');
  const [selectedDirectionsApt, setSelectedDirectionsApt] = useState<PatientAppointment | null>(null);
  const [calendarApt, setCalendarApt] = useState<PatientAppointment | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<PatientAppointment | null>(null);
  const [rescheduleSlot, setRescheduleSlot] = useState('11:30 AM');
  const [isTeleconsultOpen, setIsTeleconsultOpen] = useState(false);

  // Booking form state
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [selectedDocName, setSelectedDocName] = useState(DOCTOR_DIRECTORY[0].name);
  const [visitMode, setVisitMode] = useState<'In-Person' | 'Video'>('In-Person');
  const [visitDate, setVisitDate] = useState('2026-12-02');
  const [visitSlot, setVisitSlot] = useState('10:00 AM');
  const [newlyBookedApt, setNewlyBookedApt] = useState<PatientAppointment | null>(null);

  // Lab booking state
  const [collectionType, setCollectionType] = useState<'Home Collection' | 'Hospital Lab'>('Home Collection');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const st = location.state as { tab?: 'visits' | 'book' | 'labs' } | null;
    if (st?.tab) setTab(st.tab);
  }, [location.state]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  if (viewState === 'loading') return <PatientLoadingSkeleton cards={3} />;
  if (viewState === 'error') return <PatientErrorState />;

  const memberApts = appointments.filter(a => a.memberId === activeMember.id);
  const filteredApts = memberApts.filter(a => {
    if (statusFilter === 'All') return true;
    if (statusFilter === 'Upcoming') return a.status === 'Upcoming' || a.status === 'Rescheduled';
    return a.status === statusFilter;
  });

  const memberLabs = labBookings.filter(l => l.memberId === activeMember.id);

  if (viewState === 'empty') {
    return (
      <PatientEmptyState
        title="No scheduled appointments"
        description={`Book an in-person or video consultation for ${activeMember.name} in under a minute.`}
        actionLabel="Book New Visit"
        onAction={() => setTab('book')}
      />
    );
  }

  const specialties = ['All', ...Array.from(new Set(DOCTOR_DIRECTORY.map(d => d.specialty)))];
  const filteredDocs = DOCTOR_DIRECTORY.filter(
    d => selectedSpecialty === 'All' || d.specialty === selectedSpecialty
  );
  const chosenDoc = DOCTOR_DIRECTORY.find(d => d.name === selectedDocName) || DOCTOR_DIRECTORY[0];

  const handleConfirmBooking = () => {
    const formattedDate = new Date(`${visitDate}T00:00:00`).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const created = bookAppointment({
      memberId: activeMember.id,
      doctorName: chosenDoc.name,
      specialty: chosenDoc.specialty,
      location: visitMode === 'Video' ? 'MedCore Video Consult Room' : chosenDoc.campus,
      buildingDirections:
        visitMode === 'Video'
          ? ['Join video room 5 minutes before appointment time.']
          : ['Enter Main Reception', 'Scan ABHA / UHID QR at Kiosk', `Proceed to ${chosenDoc.campus}`],
      dateDisplay: formattedDate,
      isoDateTime: `${visitDate}T10:00:00`,
      timeDisplay: visitSlot,
      mode: visitMode,
      status: 'Upcoming',
      tokenNumber: visitMode === 'In-Person' ? Math.floor(15 + Math.random() * 12) : undefined,
      queueAhead: visitMode === 'In-Person' ? 3 : undefined,
      confirmed: true,
    });
    setNewlyBookedApt(created);
    setCalendarApt(created);
    setTab('visits');
    showToast(`Booked ${created.doctorName} on ${created.dateDisplay}`);
  };

  return (
    <div className="p-4 space-y-4 pb-8">
      {toastMsg && (
        <div className="rounded-xl bg-teal-700 text-white px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between shadow-md">
          <span>{toastMsg}</span>
          <button type="button" onClick={() => setToastMsg(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Visits, Labs & Directions</h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Consultations and diagnostic bookings for {activeMember.name}
          </p>
        </div>

        <div className="grid grid-cols-3 rounded-2xl bg-slate-200/70 p-1 gap-1">
          {[
            { id: 'visits', label: 'My Visits' },
            { id: 'book', label: 'Book Doctor' },
            { id: 'labs', label: 'Lab Tests' },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={cn(
                'min-h-[40px] rounded-xl text-xs font-bold transition-colors',
                tab === t.id ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: APPOINTMENTS LIST */}
      {tab === 'visits' && (
        <div className="space-y-3">
          {newlyBookedApt && (
            <div className="rounded-2xl bg-teal-50 border border-teal-200 p-3.5 text-xs text-teal-950 flex items-center justify-between gap-2">
              <div>
                <p className="font-bold">Appointment Confirmed ({newlyBookedApt.id})</p>
                <p className="mt-0.5">{newlyBookedApt.doctorName} • {newlyBookedApt.dateDisplay}</p>
              </div>
              <button
                type="button"
                onClick={() => setCalendarApt(newlyBookedApt)}
                className="min-h-[40px] px-3 rounded-xl bg-teal-700 text-white font-bold shrink-0"
              >
                Add to Calendar
              </button>
            </div>
          )}

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(['All', 'Upcoming', 'Completed', 'Cancelled'] as const).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={cn(
                  'min-h-[38px] px-3 rounded-xl text-xs font-bold whitespace-nowrap border',
                  statusFilter === f
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200'
                )}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredApts.map(apt => {
              const isUpcoming = apt.status === 'Upcoming' || apt.status === 'Rescheduled';
              return (
                <div
                  key={apt.id}
                  className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{apt.doctorName}</h3>
                      <p className="text-xs font-medium text-slate-600">{apt.specialty}</p>
                    </div>
                    <span
                      className={cn(
                        'text-[11px] font-bold px-2 py-0.5 rounded-md',
                        apt.status === 'Upcoming'
                          ? 'bg-teal-50 text-teal-800'
                          : apt.status === 'Rescheduled'
                          ? 'bg-blue-50 text-blue-800'
                          : apt.status === 'Completed'
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-rose-50 text-rose-700'
                      )}
                    >
                      {apt.status}
                    </span>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3 space-y-1.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2 font-bold tabular-nums text-slate-900">
                      <Clock className="h-4 w-4 text-blue-600 shrink-0" />
                      <span>
                        {apt.dateDisplay} • {apt.timeDisplay} ({apt.mode})
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-slate-600">
                      <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{apt.location}</span>
                    </div>
                    {apt.tokenNumber && isUpcoming && (
                      <p className="text-xs font-semibold text-teal-700 pt-1">
                        Token #{apt.tokenNumber} • {apt.queueAhead} patients ahead in OPD queue
                      </p>
                    )}
                    {apt.prepNote && isUpcoming && (
                      <p className="text-xs text-slate-600 pt-1">
                        <strong>Prep:</strong> {apt.prepNote}
                      </p>
                    )}
                  </div>

                  {isUpcoming ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setCalendarApt(apt)}
                          className="flex-1 min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 hover:bg-slate-50"
                        >
                          <CalendarPlus className="h-4 w-4 text-blue-600" />
                          Calendar
                        </button>
                        {apt.mode === 'Video' ? (
                          <button
                            type="button"
                            onClick={() => setIsTeleconsultOpen(true)}
                            className="flex-1 min-h-[44px] rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-blue-700"
                          >
                            <Video className="h-4 w-4" />
                            Join Call
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedDirectionsApt(apt)}
                            className="flex-1 min-h-[44px] rounded-xl bg-teal-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-teal-700"
                          >
                            <Navigation className="h-4 w-4" />
                            Directions
                          </button>
                        )}
                      </div>

                      <div className="flex gap-2">
                        {!apt.confirmed && (
                          <button
                            type="button"
                            onClick={() => {
                              confirmAppointment(apt.id);
                              showToast('Attendance confirmed with clinic');
                            }}
                            className="flex-1 min-h-[40px] rounded-xl bg-teal-50 text-teal-800 text-xs font-bold"
                          >
                            Confirm Visit
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setRescheduleTarget(apt)}
                          className="flex-1 min-h-[40px] rounded-xl bg-slate-100 text-slate-800 text-xs font-bold hover:bg-slate-200"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            cancelAppointment(apt.id);
                            showToast(`Cancelled ${apt.doctorName} visit`);
                          }}
                          className="min-h-[40px] px-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDocName(apt.doctorName);
                        setTab('book');
                      }}
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      Book Follow-up with {apt.doctorName}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: BOOK NEW APPOINTMENT */}
      {tab === 'book' && (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Schedule Consultation</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Choose department, doctor, and consultation mode
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Speciality</label>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {specialties.map(sp => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => {
                    setSelectedSpecialty(sp);
                    const first = DOCTOR_DIRECTORY.find(d => sp === 'All' || d.specialty === sp);
                    if (first) setSelectedDocName(first.name);
                  }}
                  className={cn(
                    'min-h-[38px] px-3 rounded-xl text-xs font-bold whitespace-nowrap border',
                    selectedSpecialty === sp
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  )}
                >
                  {sp}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700">Available Doctors</label>
            {filteredDocs.map(doc => (
              <button
                key={doc.name}
                type="button"
                onClick={() => setSelectedDocName(doc.name)}
                className={cn(
                  'w-full min-h-[56px] p-3 rounded-xl border text-left transition-colors',
                  selectedDocName === doc.name
                    ? 'border-teal-600 bg-teal-50/50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                )}
              >
                <p className="text-sm font-bold text-slate-900">{doc.name}</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {doc.specialty} • {doc.campus}
                </p>
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Consultation Mode</label>
            <div className="grid grid-cols-2 gap-2">
              {(['In-Person', 'Video'] as const).map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setVisitMode(mode)}
                  className={cn(
                    'min-h-[44px] rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5',
                    visitMode === mode
                      ? 'border-blue-600 bg-blue-50 text-blue-800'
                      : 'border-slate-200 text-slate-700'
                  )}
                >
                  {mode === 'Video' ? <Video className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Date</label>
              <input
                type="date"
                value={visitDate}
                onChange={e => setVisitDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-900 bg-slate-50"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Time Slot</label>
              <select
                value={visitSlot}
                onChange={e => setVisitSlot(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-900 bg-slate-50"
              >
                {chosenDoc.slots.map(s => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirmBooking}
            className="w-full min-h-[48px] rounded-xl bg-teal-600 text-white text-sm font-bold hover:bg-teal-700 flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="h-4 w-4" />
            Confirm Appointment
          </button>
        </div>
      )}

      {/* TAB 3: LAB TEST BOOKING & PREP INSTRUCTIONS */}
      {tab === 'labs' && (
        <div className="space-y-4">
          {memberLabs.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-slate-900">Scheduled Lab Tests</h2>
              {memberLabs.map(lab => (
                <div
                  key={lab.id}
                  className="rounded-2xl bg-white border border-blue-200 p-4 shadow-2xs space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{lab.testName}</p>
                      <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                        {lab.scheduledDate} • {lab.slot} ({lab.collectionType})
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md">
                      {lab.status}
                    </span>
                  </div>
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-950 space-y-1">
                    <p className="font-bold">Preparation Instructions:</p>
                    {lab.prepInstructions.map((line, i) => (
                      <p key={i}>• {line}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Book Diagnostic Test</h2>
              <div className="flex rounded-xl bg-slate-200/70 p-0.5 text-[11px] font-bold">
                {(['Home Collection', 'Hospital Lab'] as const).map(mode => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setCollectionType(mode)}
                    className={cn(
                      'px-2.5 py-1.5 rounded-lg',
                      collectionType === mode ? 'bg-white text-slate-900' : 'text-slate-600'
                    )}
                  >
                    {mode === 'Home Collection' ? 'Home' : 'Hospital'}
                  </button>
                ))}
              </div>
            </div>

            {LAB_TESTS_CATALOG.map(test => (
              <div
                key={test.name}
                className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{test.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {test.category} • {test.fastingRequired ? 'Fasting Required' : 'No Fasting'}
                    </p>
                  </div>
                  <p className="text-base font-extrabold text-slate-900 tabular-nums">₹{test.price}</p>
                </div>
                <p className="text-xs text-slate-600">Prep: {test.prepInstructions[0]}</p>
                <button
                  type="button"
                  onClick={() => {
                    bookLabTest({
                      memberId: activeMember.id,
                      testName: test.name,
                      category: test.category,
                      scheduledDate: 'Tomorrow',
                      slot: '07:30 AM - 08:30 AM',
                      collectionType,
                      fastingRequired: test.fastingRequired,
                      prepInstructions: test.prepInstructions,
                      price: test.price,
                    });
                    showToast(`Booked ${test.name} (${collectionType})`);
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 flex items-center justify-center gap-1.5"
                >
                  <FlaskConical className="h-4 w-4" />
                  Book {collectionType}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hospital Indoor Wayfinding Modal */}
      {selectedDirectionsApt && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-base font-bold text-slate-900">Hospital Wayfinding</h3>
                <p className="text-xs text-slate-600 mt-0.5">{selectedDirectionsApt.location}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDirectionsApt(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {selectedDirectionsApt.buildingDirections.map((step, i) => (
                <div key={i} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                  <span className="h-6 w-6 rounded-full bg-teal-700 text-white font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {i + 1}
                  </span>
                  <p className="text-slate-800 font-medium pt-0.5">{step}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Wheelchair assistance & patient parking available at Gate 1 OPD Atrium.
            </p>
          </div>
        </div>
      )}

      {/* Add to Calendar Sheet */}
      {calendarApt && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-base font-bold text-slate-900">Add to Calendar</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {calendarApt.doctorName} • {calendarApt.dateDisplay} at {calendarApt.timeDisplay}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCalendarApt(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  const url = buildGoogleCalendarUrl({
                    title: `Hospital Visit: ${calendarApt.doctorName} (${calendarApt.specialty})`,
                    description: `Patient: ${activeMember.name}\n${calendarApt.prepNote || ''}`,
                    location: calendarApt.location,
                    startDateIso: calendarApt.isoDateTime,
                  });
                  window.open(url, '_blank', 'noopener,noreferrer');
                  setCalendarApt(null);
                  showToast('Opened Google Calendar event');
                }}
                className="w-full min-h-[48px] rounded-xl bg-blue-600 text-white text-sm font-bold flex items-center justify-center gap-2"
              >
                <Calendar className="h-4 w-4" />
                Google Calendar (Event)
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadIcsCalendarFile(
                    {
                      title: `Hospital Visit: ${calendarApt.doctorName}`,
                      description: `Patient: ${activeMember.name}. ${calendarApt.prepNote || ''}`,
                      location: calendarApt.location,
                      startDateIso: calendarApt.isoDateTime,
                    },
                    `${calendarApt.id.toLowerCase()}.ics`
                  );
                  setCalendarApt(null);
                  showToast('Downloaded .ics file for Apple/Device Calendar');
                }}
                className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-bold flex items-center justify-center gap-2"
              >
                <FileText className="h-4 w-4 text-teal-700" />
                Apple / Device Calendar (.ics)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-900">Reschedule Visit</h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Pick a new time slot with {rescheduleTarget.doctorName} for Fri, 04 Dec 2026:
            </p>
            <div className="grid grid-cols-3 gap-2">
              {['09:30 AM', '11:30 AM', '04:00 PM'].map(slot => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setRescheduleSlot(slot)}
                  className={cn(
                    'min-h-[44px] rounded-xl border text-xs font-bold',
                    rescheduleSlot === slot
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 text-slate-700'
                  )}
                >
                  {slot}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                rescheduleAppointment(
                  rescheduleTarget.id,
                  'Fri, 04 Dec 2026',
                  rescheduleSlot,
                  '2026-12-04T11:30:00'
                );
                setRescheduleTarget(null);
                showToast(`Rescheduled to Fri, 04 Dec at ${rescheduleSlot}`);
              }}
              className="w-full min-h-[44px] rounded-xl bg-teal-600 text-white text-sm font-bold"
            >
              Confirm New Time
            </button>
          </div>
        </div>
      )}

      {isTeleconsultOpen && <PatientTelemedicine onClose={() => setIsTeleconsultOpen(false)} />}
    </div>
  );
}
