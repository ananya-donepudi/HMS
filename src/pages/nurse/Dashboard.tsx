import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Pill, 
  Activity, 
  AlertTriangle, 
  ChevronRight, 
  Clock,
  Search,
  CheckCircle2,
  Syringe,
  Filter,
  Check
} from 'lucide-react';
import { Card, CardContent } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { useNurse, NursePatient } from '@/src/context/NurseContext';

export interface CareScheduleItem {
  id: string;
  time: string;
  bed: string;
  ward: string;
  patientId: string;
  patientName: string;
  title: string;
  doseAndRoute: string;
  category: 'Medication' | 'Care Procedure' | 'Lab Collection';
  status: 'Overdue' | 'Due Now' | 'Upcoming' | 'Administered';
  administeredAt?: string;
  priority: 'Urgent' | 'Routine' | 'STAT';
}

const initialSchedule: CareScheduleItem[] = [
  {
    id: 'SCH-01',
    time: '09:00 AM',
    bed: '502',
    ward: 'Ward 5B',
    patientId: 'P-502',
    patientName: 'Ramesh K.',
    title: 'IV Antibiotic (Ceftriaxone)',
    doseAndRoute: '1g IV in 100ml NS over 30 min',
    category: 'Medication',
    status: 'Overdue',
    priority: 'Urgent'
  },
  {
    id: 'SCH-02',
    time: '09:30 AM',
    bed: 'ICU-01',
    ward: 'ICU 1',
    patientId: 'P-ICU-101',
    patientName: 'Vikram Malhotra',
    title: 'IV Meropenem & Norepinephrine Titration',
    doseAndRoute: '1g IV Infusion + Titrate MAP > 65',
    category: 'Medication',
    status: 'Overdue',
    priority: 'STAT'
  },
  {
    id: 'SCH-03',
    time: '10:00 AM',
    bed: '501',
    ward: 'Ward 5B',
    patientId: 'P-501',
    patientName: 'Anita S.',
    title: 'Capillary Blood Glucose & Insulin Regular',
    doseAndRoute: 'CBG test + 6 Units Subcutaneous per sliding scale',
    category: 'Medication',
    status: 'Due Now',
    priority: 'Urgent'
  },
  {
    id: 'SCH-04',
    time: '10:15 AM',
    bed: 'ICU-02',
    ward: 'ICU 1',
    patientId: 'P-ICU-102',
    patientName: 'Meera Krishnan',
    title: 'IV Amiodarone Maintenance Infusion Check',
    doseAndRoute: '150 mg IV in 100ml D5W + Continuous ECG',
    category: 'Medication',
    status: 'Due Now',
    priority: 'STAT'
  },
  {
    id: 'SCH-05',
    time: '10:30 AM',
    bed: '506',
    ward: 'Ward 5B',
    patientId: 'P-506',
    patientName: 'Rahul V.',
    title: 'Blood Sample Collection for Lab Orders',
    doseAndRoute: 'Venipuncture (CBC, Troponin I, Serum K+)',
    category: 'Lab Collection',
    status: 'Upcoming',
    priority: 'Routine'
  },
  {
    id: 'SCH-06',
    time: '11:00 AM',
    bed: '503',
    ward: 'Ward 5B',
    patientId: 'P-503',
    patientName: 'Priya P.',
    title: 'Aseptic Surgical Wound Dressing Change',
    doseAndRoute: 'Clean with Betadine, apply sterile gauze dressing',
    category: 'Care Procedure',
    status: 'Upcoming',
    priority: 'Routine'
  },
  {
    id: 'SCH-07',
    time: '11:30 AM',
    bed: '504',
    ward: 'Ward 5B',
    patientId: 'P-504',
    patientName: 'Suresh Nair',
    title: 'Nebulization Therapy (Duolin)',
    doseAndRoute: '2.5ml Respule with 4L O2 flow',
    category: 'Medication',
    status: 'Upcoming',
    priority: 'Routine'
  },
  {
    id: 'SCH-08',
    time: '12:00 PM',
    bed: '505',
    ward: 'Ward 5B',
    patientId: 'P-505',
    patientName: 'Kavita Devi',
    title: 'Post-op Pain Assessment & IV Paracetamol',
    doseAndRoute: '1g IV Infusion over 15 min',
    category: 'Medication',
    status: 'Upcoming',
    priority: 'Routine'
  }
];

export function getPatientAbnormalities(patient: NursePatient): string[] {
  const abnormalities: string[] = [];
  if (patient.vitals.spo2 < 95) abnormalities.push(`Low SpO₂ (${patient.vitals.spo2}%)`);
  if (patient.vitals.temp > 100.4) abnormalities.push(`High Fever (${patient.vitals.temp}°F)`);
  if (patient.vitals.pulse > 100) abnormalities.push(`Tachycardia (${patient.vitals.pulse} bpm)`);
  else if (patient.vitals.pulse < 60) abnormalities.push(`Bradycardia (${patient.vitals.pulse} bpm)`);
  const parts = (patient.vitals.bp || '').split('/').map(Number);
  const sys = parts[0];
  const dia = parts[1];
  if (sys >= 160 || dia >= 100) abnormalities.push(`Severe Hypertension (${patient.vitals.bp})`);
  else if (sys >= 140 || dia >= 90) abnormalities.push(`Elevated BP (${patient.vitals.bp})`);
  else if (sys <= 90 || dia <= 60) abnormalities.push(`Hypotension (${patient.vitals.bp})`);
  if (patient.vitals.rr > 22) abnormalities.push(`Tachypnea (${patient.vitals.rr}/min)`);
  if (patient.vitals.pain >= 7) abnormalities.push(`Severe Pain (${patient.vitals.pain}/10)`);
  if (patient.status === 'Critical') abnormalities.push('Critical High Acuity Flag');
  return abnormalities;
}

export function NurseDashboard() {
  const navigate = useNavigate();
  const { patients, nurseProfile } = useNurse();
  const firstName = nurseProfile.fullName.trim().split(/\s+/)[0] || 'Priya';
  const [schedule, setSchedule] = useState<CareScheduleItem[]>(initialSchedule);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Overdue' | 'Due Now' | 'Upcoming' | 'Administered'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const assignedPatients = patients.length;
  const criticalPatientsCount = patients.filter(p => 
    (p.ward && p.ward.toUpperCase().includes('ICU')) || 
    p.bed.toUpperCase().includes('ICU') || 
    p.status === 'Critical'
  ).length;

  const totalMedsDue = patients.reduce((acc, p) => acc + p.medsDue, 0);

  const toggleAdminister = (id: string) => {
    setSchedule(prev => prev.map(item => {
      if (item.id === id) {
        if (item.status === 'Administered') {
          return { ...item, status: 'Due Now', administeredAt: undefined };
        } else {
          return { 
            ...item, 
            status: 'Administered', 
            administeredAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
          };
        }
      }
      return item;
    }));
  };

  const overdueCount = schedule.filter(s => s.status === 'Overdue').length;
  const dueNowCount = schedule.filter(s => s.status === 'Due Now').length;
  const administeredCount = schedule.filter(s => s.status === 'Administered').length;

  const filteredSchedule = schedule.filter(item => {
    const matchesFilter = statusFilter === 'All' || item.status === statusFilter;
    const matchesSearch = 
      item.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.bed.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.ward.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden p-4 space-y-4 w-full">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Good Morning, {firstName}</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Here is your shift overview for {nurseProfile.department} &amp; ICU units.</p>
        </div>
      </div>

      {/* KPI Cards: 3 balanced tablet cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">
        {/* 1. My Patients */}
        <Card 
          className="border-slate-200 shadow-xs rounded-xl hover:shadow-md transition-shadow cursor-pointer bg-white" 
          onClick={() => navigate('/nurse/patients')}
        >
          <CardContent className="p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">Assigned Patients</p>
              <h3 className="text-2xl font-bold text-slate-900 leading-none mt-1">{assignedPatients}</h3>
              <p className="text-[11px] text-teal-600 font-medium mt-1 flex items-center gap-0.5 truncate">
                Ward 5B &amp; ICU
                <ChevronRight className="w-3 h-3 shrink-0" />
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 2. Critical & ICU */}
        <Card 
          className="border-2 border-red-300 shadow-xs rounded-xl bg-red-50/70 hover:bg-red-100/70 transition-all cursor-pointer ring-1 ring-red-200" 
          onClick={() => navigate('/nurse/critical')}
        >
          <CardContent className="p-3.5 flex items-center gap-3 relative">
            <span className="absolute top-2.5 right-2.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600"></span>
            </span>
            <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-red-700 uppercase tracking-wider truncate">Critical / ICU</p>
              <h3 className="text-2xl font-black text-red-700 leading-none mt-1">{criticalPatientsCount}</h3>
              <p className="text-[11px] text-red-600 font-semibold mt-1 flex items-center gap-0.5 truncate">
                Intensive Care
                <ChevronRight className="w-3 h-3 shrink-0" />
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 3. Today's Meds Due */}
        <Card 
          className="border-blue-100 shadow-xs rounded-xl bg-blue-50/70 hover:bg-blue-100/70 transition-colors cursor-pointer" 
          onClick={() => navigate('/nurse/patients?filter=meds-due')}
        >
          <CardContent className="p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Pill className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider truncate">Today's Meds Due</p>
              <h3 className="text-2xl font-bold text-blue-800 leading-none mt-1">{totalMedsDue}</h3>
              <p className="text-[11px] text-blue-600 font-medium mt-1 flex items-center gap-0.5 truncate">
                {overdueCount} overdue, {dueNowCount} due
                <ChevronRight className="w-3 h-3 shrink-0" />
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Section: Today's Care & Medication Administration */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Header & Controls bar */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="w-7 h-7 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Today's Care &amp; Medications</h2>
              <Badge variant="outline" className="bg-white text-slate-700 border-slate-300 font-semibold text-[11px]">
                {filteredSchedule.length} Items
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Medications, IV fluids, lab collections, and nursing care procedures.
            </p>
          </div>

          <div className="relative w-full sm:w-56 shrink-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search patient, bed, med..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-teal-500"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="px-4 py-2.5 bg-white border-b border-slate-100 flex items-center flex-wrap gap-1.5 text-xs">
          <span className="text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          {(['All', 'Overdue', 'Due Now', 'Upcoming', 'Administered'] as const).map((tab) => {
            const count = 
              tab === 'All' ? schedule.length :
              tab === 'Overdue' ? overdueCount :
              tab === 'Due Now' ? dueNowCount :
              tab === 'Administered' ? administeredCount :
              schedule.filter(s => s.status === 'Upcoming').length;

            const isSelected = statusFilter === tab;

            return (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? tab === 'Overdue'
                      ? 'bg-red-600 text-white shadow-2xs'
                      : tab === 'Due Now'
                      ? 'bg-amber-600 text-white shadow-2xs'
                      : tab === 'Administered'
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-teal-700 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{tab}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isSelected ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tablet-Friendly Schedule Rows (zero horizontal scroll) */}
        <div className="divide-y divide-slate-100">
          {filteredSchedule.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-slate-400">
              No care items or medications match the selected criteria.
            </div>
          ) : (
            filteredSchedule.map((item) => {
              const isAdministered = item.status === 'Administered';
              const isOverdue = item.status === 'Overdue';
              const isDueNow = item.status === 'Due Now';
              const isCriticalPatient = item.ward.includes('ICU') || item.priority === 'STAT';

              return (
                <div
                  key={item.id}
                  className={`p-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isAdministered
                      ? 'bg-slate-50/50 opacity-80'
                      : isOverdue
                      ? 'bg-red-50/30 hover:bg-red-50/60'
                      : isDueNow
                      ? 'bg-amber-50/30 hover:bg-amber-50/60'
                      : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      item.category === 'Medication'
                        ? 'bg-blue-100 text-blue-700'
                        : item.category === 'Lab Collection'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-teal-100 text-teal-700'
                    }`}>
                      {item.category === 'Medication' ? (
                        <Pill className="w-4 h-4" />
                      ) : item.category === 'Lab Collection' ? (
                        <Syringe className="w-4 h-4" />
                      ) : (
                        <Activity className="w-4 h-4" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center flex-wrap gap-1.5 text-xs">
                        <span className={`inline-flex items-center gap-1 font-bold ${
                          isOverdue
                            ? 'text-red-700'
                            : isDueNow
                            ? 'text-amber-700'
                            : isAdministered
                            ? 'text-emerald-700'
                            : 'text-slate-700'
                        }`}>
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          {item.time}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                          isCriticalPatient
                            ? 'bg-red-100 text-red-800 border border-red-200'
                            : 'bg-slate-100 text-slate-800 border border-slate-200'
                        }`}>
                          Bed {item.bed}
                        </span>
                        <span className="font-semibold text-slate-900">{item.patientName}</span>
                        <span className="text-[11px] text-slate-400">({item.ward})</span>
                        {isCriticalPatient && (
                          <span className="text-[10px] text-red-600 font-bold bg-red-50 px-1.5 py-0.5 rounded">ICU</span>
                        )}
                      </div>

                      <div>
                        <p className={`text-xs font-semibold ${isAdministered ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {item.doseAndRoute}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pl-11 sm:pl-0">
                    {isAdministered ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Given {item.administeredAt}
                      </span>
                    ) : isOverdue ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-800 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full uppercase">
                        <AlertTriangle className="w-3 h-3 text-red-600" />
                        Overdue
                      </span>
                    ) : isDueNow ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full uppercase">
                        <Clock className="w-3 h-3 text-amber-600" />
                        Due Now
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                        Upcoming
                      </span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant={isAdministered ? "ghost" : isOverdue ? "destructive" : "default"}
                        className={`h-7 px-2.5 text-xs font-semibold ${
                          isAdministered
                            ? 'text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200'
                            : isOverdue
                            ? 'bg-red-600 hover:bg-red-700 text-white shadow-2xs'
                            : isDueNow
                            ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-2xs'
                            : 'bg-teal-600 hover:bg-teal-700 text-white shadow-2xs'
                        }`}
                        onClick={() => toggleAdminister(item.id)}
                      >
                        {isAdministered ? (
                          <span className="flex items-center gap-1">
                            <Check className="w-3 h-3" /> Undo
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <Check className="w-3 h-3" /> Administer
                          </span>
                        )}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs border-slate-200 text-slate-600 hover:bg-slate-100"
                        onClick={() => navigate(`/nurse/patients?id=${item.patientId}`)}
                        title="Open Patient Workspace"
                      >
                        Chart
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
