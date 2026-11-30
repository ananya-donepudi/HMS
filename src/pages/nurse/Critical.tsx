import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AlertTriangle, 
  ArrowLeft, 
  Activity, 
  PhoneCall, 
  FileText, 
  ShieldAlert, 
  CheckCircle2, 
  Search,
  BedDouble,
  Clock
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { useNurse, NursePatient } from '@/src/context/NurseContext';

export function NurseCriticalPatients() {
  const navigate = useNavigate();
  const { patients } = useNurse();
  const [filterType, setFilterType] = useState<'All' | 'ICU' | 'Ward'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifiedPatientId, setNotifiedPatientId] = useState<string | null>(null);

  // Filter patients: in ICU or status === 'Critical'
  const criticalPatients = patients.filter(p => {
    const isICU = (p.ward && p.ward.toUpperCase().includes('ICU')) || p.bed.toUpperCase().includes('ICU');
    const isCritical = p.status === 'Critical';
    return isICU || isCritical;
  });

  const filteredPatients = criticalPatients.filter(p => {
    const isICU = (p.ward && p.ward.toUpperCase().includes('ICU')) || p.bed.toUpperCase().includes('ICU');
    if (filterType === 'ICU' && !isICU) return false;
    if (filterType === 'Ward' && isICU) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.bed.toLowerCase().includes(q) ||
        p.uhid.toLowerCase().includes(q) ||
        p.diagnosis.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleNotifyDoctor = (patientId: string) => {
    setNotifiedPatientId(patientId);
    setTimeout(() => {
      setNotifiedPatientId(null);
    }, 4000);
  };

  const icuCount = criticalPatients.filter(p => (p.ward && p.ward.toUpperCase().includes('ICU')) || p.bed.toUpperCase().includes('ICU')).length;
  const wardCriticalCount = criticalPatients.length - icuCount;

  return (
    <div className="h-full flex flex-col p-4 bg-[#F8FAFC] overflow-y-auto overflow-x-hidden space-y-4">
      {/* Top Header */}
      <div className="flex flex-col gap-3 shrink-0">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-start gap-2.5 min-w-0">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('/nurse')}
              className="border-slate-200 text-slate-700 hover:bg-slate-100 shrink-0 mt-0.5"
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Dashboard
            </Button>
            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-2">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-1.5 text-red-600 shrink-0" />
                  Critical &amp; ICU Patients
                </h1>
                <span className="bg-red-50 text-red-700 border border-red-200 font-bold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                  High Acuity
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Patients currently admitted in ICU or in Critical condition requiring high-acuity oversight.
              </p>
            </div>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-center shadow-2xs">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">Total Critical</span>
            <span className="text-lg font-bold text-slate-900 leading-tight">{criticalPatients.length}</span>
          </div>
          <div className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-center shadow-2xs">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">ICU Beds</span>
            <span className="text-lg font-bold text-slate-900 leading-tight">{icuCount}</span>
          </div>
          <div className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-center shadow-2xs">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">Ward Critical</span>
            <span className="text-lg font-bold text-slate-900 leading-tight">{wardCriticalCount}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs shrink-0">
        <div className="flex flex-wrap gap-1.5">
          <Button 
            size="sm" 
            variant={filterType === 'All' ? 'default' : 'outline'}
            className={filterType === 'All' ? 'bg-slate-900 hover:bg-slate-800 text-white text-xs h-8 font-semibold' : 'border-slate-200 text-slate-700 text-xs h-8'}
            onClick={() => setFilterType('All')}
          >
            All ({criticalPatients.length})
          </Button>
          <Button 
            size="sm" 
            variant={filterType === 'ICU' ? 'default' : 'outline'}
            className={filterType === 'ICU' ? 'bg-slate-900 hover:bg-slate-800 text-white text-xs h-8 font-semibold' : 'border-slate-200 text-slate-700 text-xs h-8'}
            onClick={() => setFilterType('ICU')}
          >
            ICU ({icuCount})
          </Button>
          <Button 
            size="sm" 
            variant={filterType === 'Ward' ? 'default' : 'outline'}
            className={filterType === 'Ward' ? 'bg-slate-900 hover:bg-slate-800 text-white text-xs h-8 font-semibold' : 'border-slate-200 text-slate-700 text-xs h-8'}
            onClick={() => setFilterType('Ward')}
          >
            Ward Critical ({wardCriticalCount})
          </Button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search patient, bed, UHID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Doctor Notified Alert Banner */}
      {notifiedPatientId && (
        <div className="mb-3 bg-red-600 text-white px-4 py-2.5 rounded-xl flex items-center justify-between text-xs font-semibold shadow-xs animate-in fade-in duration-200 shrink-0">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>High-Priority Emergency Page sent to Attending Physician & Rapid Response Team.</span>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-90">Status: Dispatched</span>
        </div>
      )}

      {/* Patient Cards List */}
      <div className="space-y-4 pr-0.5">
        {filteredPatients.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
            <CheckCircle2 className="w-10 h-10 mx-auto text-teal-500 mb-2" />
            <h3 className="font-bold text-slate-800">No Critical Patients Matching Filter</h3>
            <p className="text-xs text-slate-500 mt-1">All patients currently meet baseline stability parameters.</p>
          </div>
        ) : (
          filteredPatients.map((patient) => {
            const isICU = (patient.ward && patient.ward.toUpperCase().includes('ICU')) || patient.bed.toUpperCase().includes('ICU');
            const isNotified = notifiedPatientId === patient.id;

            return (
              /* Normal Card Container */
              <div 
                key={patient.id} 
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 shadow-2xs transition-all relative overflow-hidden"
              >
                {/* Top Bar: Bed Card (RED), Badges, Normal Name */}
                <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    {/* 1. Bed Card MUST BE RED */}
                    <div className="bg-red-600 text-white font-extrabold px-3 py-1.5 rounded-lg text-sm shadow-xs flex items-center gap-1.5">
                      <BedDouble className="w-4 h-4" />
                      <span>BED {patient.bed}</span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-slate-900 leading-none">{patient.name}</h2>
                        <span className="text-xs font-semibold text-slate-500">
                          ({patient.age}y / {patient.gender})
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        UHID: <span className="font-semibold text-slate-700">{patient.uhid}</span> | IP: {patient.ipNumber} | Ward: <span className="font-medium text-slate-800">{patient.ward || 'Ward 5B'}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="border-red-200 text-red-700 bg-red-50 font-bold text-xs uppercase px-2.5 py-0.5">
                      <AlertTriangle className="w-3 h-3 mr-1 text-red-600" />
                      {isICU ? 'ICU Admission' : 'Critical Condition'}
                    </Badge>
                    {patient.risk === 'HIGH RISK' && (
                      <Badge variant="outline" className="border-red-200 text-red-700 bg-red-50/50 font-bold text-xs uppercase">
                        High Risk
                      </Badge>
                    )}
                    {patient.isolation && patient.isolation !== 'None' && (
                      <Badge variant="outline" className="border-amber-200 text-amber-800 bg-amber-50 text-xs">
                        Isolation: {patient.isolation}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Diagnosis & Attending Physician - Normal Styling */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3 bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500 font-medium uppercase text-[10px] block">Primary Critical Diagnosis</span>
                    <span className="font-bold text-slate-900 text-sm">{patient.diagnosis}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium uppercase text-[10px] block">Attending Physician</span>
                    <span className="font-semibold text-slate-800">{patient.attendingDoctor}</span>
                  </div>
                </div>

                {/* 2. Real-time Vitals Card MUST BE RED */}
                <div className="bg-red-50/80 rounded-xl p-3 border-2 border-red-200 shadow-2xs mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-red-800 uppercase tracking-wider flex items-center">
                      <Activity className="w-3.5 h-3.5 mr-1 text-red-600" />
                      Real-time Vitals & Critical Alerts
                    </span>
                    <span className="text-[10px] text-red-700 font-semibold flex items-center gap-1">
                      <Clock className="w-3 h-3 text-red-500" /> Continuous Telemetry Active
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">
                    {/* SpO2 */}
                    <div className={`p-2 rounded-lg border ${patient.vitals.spo2 < 95 ? 'bg-red-100 border-red-300 text-red-900 font-bold' : 'bg-white border-red-100 text-slate-700'}`}>
                      <span className="text-[10px] uppercase block opacity-75">SpO₂</span>
                      <span className="text-sm font-black">{patient.vitals.spo2}%</span>
                      {patient.vitals.spo2 < 95 && <span className="text-[9px] block text-red-700 font-bold leading-tight">Hypoxia</span>}
                    </div>

                    {/* BP */}
                    <div className={`p-2 rounded-lg border ${
                      patient.vitals.bp.startsWith('8') || patient.vitals.bp.startsWith('18') || patient.vitals.bp.startsWith('100/60') 
                        ? 'bg-red-100 border-red-300 text-red-900 font-bold' 
                        : 'bg-white border-red-100 text-slate-700'
                    }`}>
                      <span className="text-[10px] uppercase block opacity-75">BP</span>
                      <span className="text-sm font-black">{patient.vitals.bp}</span>
                      <span className="text-[9px] block opacity-75 leading-tight">mmHg</span>
                    </div>

                    {/* Pulse */}
                    <div className={`p-2 rounded-lg border ${patient.vitals.pulse > 100 ? 'bg-red-100 border-red-300 text-red-900 font-bold' : 'bg-white border-red-100 text-slate-700'}`}>
                      <span className="text-[10px] uppercase block opacity-75">Pulse</span>
                      <span className="text-sm font-black">{patient.vitals.pulse}</span>
                      {patient.vitals.pulse > 100 && <span className="text-[9px] block text-red-700 font-bold leading-tight">Tachycardia</span>}
                    </div>

                    {/* Temp */}
                    <div className={`p-2 rounded-lg border ${patient.vitals.temp > 100.4 ? 'bg-red-100 border-red-300 text-red-900 font-bold' : 'bg-white border-red-100 text-slate-700'}`}>
                      <span className="text-[10px] uppercase block opacity-75">Temp</span>
                      <span className="text-sm font-black">{patient.vitals.temp}°F</span>
                      {patient.vitals.temp > 100.4 && <span className="text-[9px] block text-red-700 font-bold leading-tight">Pyrexia</span>}
                    </div>

                    {/* RR */}
                    <div className={`p-2 rounded-lg border ${patient.vitals.rr > 22 ? 'bg-red-100 border-red-300 text-red-900 font-bold' : 'bg-white border-red-100 text-slate-700'}`}>
                      <span className="text-[10px] uppercase block opacity-75">Resp Rate</span>
                      <span className="text-sm font-black">{patient.vitals.rr}/m</span>
                      {patient.vitals.rr > 22 && <span className="text-[9px] block text-red-700 font-bold leading-tight">Tachypnea</span>}
                    </div>

                    {/* Pain */}
                    <div className={`p-2 rounded-lg border ${patient.vitals.pain >= 6 ? 'bg-red-100 border-red-300 text-red-900 font-bold' : 'bg-white border-red-100 text-slate-700'}`}>
                      <span className="text-[10px] uppercase block opacity-75">Pain</span>
                      <span className="text-sm font-black">{patient.vitals.pain}/10</span>
                      {patient.vitals.pain >= 6 && <span className="text-[9px] block text-red-700 font-bold leading-tight">High Pain</span>}
                    </div>
                  </div>
                </div>

                {/* 3. Notify Physician Card MUST BE RED (Everything else normal) */}
                <div className="bg-red-50 border border-red-200 rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-red-900 font-semibold">
                    <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                    <span>Urgent Physician Protocol: Immediate escalation and telemetry tracking active</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Notify Physician Button (Red) */}
                    <Button 
                      size="sm" 
                      variant="destructive"
                      className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs h-8 shadow-xs"
                      onClick={() => handleNotifyDoctor(patient.id)}
                      disabled={isNotified}
                    >
                      <PhoneCall className="w-3.5 h-3.5 mr-1.5" />
                      {isNotified ? 'Physician Alerted (Dispatched)' : 'Notify Physician'}
                    </Button>

                    {/* Open Chart & Workspace - Normal styling */}
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="bg-white border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-xs h-8 shadow-2xs"
                      onClick={() => navigate(`/nurse/patients?id=${patient.id}`)}
                    >
                      <FileText className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                      Open Chart
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
