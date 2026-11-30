import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  ChevronRight, 
  AlertTriangle, 
  Activity, 
  Clock, 
  X, 
  FileText, 
  Pill, 
  ClipboardList, 
  CheckSquare, 
  FlaskConical, 
  Repeat, 
  BedDouble,
  ArrowLeft,
  CheckCircle2,
  Menu,
  Stethoscope,
  Droplets
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent } from '@/src/components/ui/card';
import { useNurse, NursePatient } from '@/src/context/NurseContext';
import { NurseHandoverDrawer } from './NurseHandoverDrawer';
import { 
  OrdersTab, 
  ProceduresTab, 
  IOTab, 
  CarePlanTab, 
  MedicationsTab 
} from './PatientDetailTabs';
import { NurseTopBarActions } from '@/src/components/layout/NurseTopBarActions';

export function NursePatients() {
  const { patients } = useNurse();
  const [searchParams, setSearchParams] = useSearchParams();
  const patientId = searchParams.get('id');
  const filterParam = searchParams.get('filter');
  const [search, setSearch] = useState('');

  const isMedsDueFilter = filterParam === 'meds-due';
  const medsDueCount = patients.filter(p => p.medsDue > 0).length;
  const [handoverDrawerOpen, setHandoverDrawerOpen] = useState(false);
  const [handoverPatientId, setHandoverPatientId] = useState<string | null>(null);

  const selectedPatient = patients.find(p => p.id === patientId);

  const filteredPatients = patients.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.bed.includes(search) ||
      p.uhid.includes(search);
    
    if (isMedsDueFilter) {
      return matchesSearch && p.medsDue > 0;
    }
    return matchesSearch;
  });

  const closeWorkspace = () => {
    const params = new URLSearchParams(searchParams);
    params.delete('id');
    setSearchParams(params);
  };

  const openWorkspace = (id: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('id', id);
    setSearchParams(params);
  };

  return (
    <div className="h-full flex relative">
      {/* Patient List (Main View) - Only shown when NO patient is selected */}
      {!selectedPatient && (
        <div className="flex-1 flex flex-col h-full bg-slate-50/50 w-full">
          <div className="p-4 border-b border-slate-200 bg-white shrink-0">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  {isMedsDueFilter ? "Patients with Medications Due" : "My Patients"}
                </h1>
                {isMedsDueFilter && (
                  <p className="text-xs text-blue-600 font-medium mt-0.5">
                    Showing only patients with medications due today
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <Button 
                  onClick={() => {
                    setHandoverPatientId(null);
                    setHandoverDrawerOpen(true);
                  }}
                  className="bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs h-7 sm:h-8 px-2.5 sm:px-3 rounded-lg flex items-center gap-1.5 shadow-2xs transition-colors"
                  title="Open Shift Handover Report"
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>Shift Handover</span>
                </Button>
                {isMedsDueFilter && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-xs h-7 text-slate-500 hover:text-slate-800 px-2"
                    onClick={() => {
                      const params = new URLSearchParams(searchParams);
                      params.delete('filter');
                      setSearchParams(params);
                    }}
                  >
                    <X className="w-3.5 h-3.5 mr-1" /> View All
                  </Button>
                )}
                <Badge variant="outline" className={isMedsDueFilter ? "bg-blue-50 text-blue-700 border-blue-200 font-bold" : "bg-slate-50"}>
                  {filteredPatients.length} {isMedsDueFilter ? 'Due' : 'Total'}
                </Badge>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex gap-2 mb-3">
              <button
                onClick={() => {
                  const params = new URLSearchParams(searchParams);
                  params.delete('filter');
                  setSearchParams(params);
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                  !isMedsDueFilter ? 'bg-teal-700 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All Patients ({patients.length})
              </button>
              <button
                onClick={() => {
                  const params = new URLSearchParams(searchParams);
                  params.set('filter', 'meds-due');
                  setSearchParams(params);
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isMedsDueFilter ? 'bg-blue-600 text-white shadow-2xs' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                <Pill className="w-3.5 h-3.5" />
                Today's Meds Due ({medsDueCount})
              </button>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search by name, bed, UHID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden p-4">
            {/* Tablet-Friendly Patient List (zero horizontal scroll) */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
              {filteredPatients.map(patient => (
                <div
                  key={patient.id}
                  onClick={() => openWorkspace(patient.id)}
                  className="p-3.5 hover:bg-teal-50/50 cursor-pointer transition-colors group flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-2 py-1 rounded-lg shrink-0 mt-0.5">
                      <span className={`w-2 h-2 rounded-full ${
                        patient.status === 'Critical' ? 'bg-red-500' :
                        patient.status === 'Needs Attention' ? 'bg-orange-500' :
                        'bg-green-500'
                      }`} />
                      <span className="font-bold text-xs text-slate-900">Bed {patient.bed}</span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <p className="font-bold text-sm text-slate-900">{patient.name}</p>
                        <span className="text-xs text-slate-500">
                          ({patient.age} {patient.gender} • {patient.uhid})
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 mt-0.5 truncate" title={patient.diagnosis}>
                        {patient.diagnosis}
                      </p>
                      <div className="flex items-center flex-wrap gap-1.5 mt-1.5 text-[11px]">
                        <span className={`px-1.5 py-0.5 rounded bg-slate-50 border border-slate-200 ${patient.vitals.spo2 < 95 ? "text-red-600 font-bold border-red-200 bg-red-50" : "text-slate-600"}`}>
                          SpO₂ {patient.vitals.spo2}%
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-600">
                          BP {patient.vitals.bp}
                        </span>
                        {patient.risk === 'HIGH RISK' ? (
                          <span className="inline-flex items-center font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                            <AlertTriangle className="w-3 h-3 mr-1" /> HIGH RISK
                          </span>
                        ) : patient.risk === 'Fall Risk' ? (
                          <span className="inline-flex items-center font-semibold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">
                            FALL RISK
                          </span>
                        ) : null}
                        {patient.medsDue > 0 && (
                          <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded font-medium border border-blue-100">
                            {patient.medsDue} Meds Due
                          </span>
                        )}
                        {patient.status === 'Critical' && (
                          <span className="text-red-700 bg-red-50 px-1.5 py-0.5 rounded font-medium border border-red-100">
                            Critical
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setHandoverPatientId(patient.id);
                        setHandoverDrawerOpen(true);
                      }}
                      className="h-7 px-2.5 text-xs border-teal-200 text-teal-700 hover:bg-teal-50 font-medium flex items-center gap-1 shadow-2xs"
                      title={`Shift Handover for ${patient.name}`}
                    >
                      <Repeat className="w-3 h-3 text-teal-600" />
                      <span>Handover</span>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-teal-600 opacity-70 group-hover:opacity-100 transition-opacity">
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Handover Drawer from Patient List */}
      <NurseHandoverDrawer
        isOpen={handoverDrawerOpen}
        onClose={() => {
          setHandoverDrawerOpen(false);
          setHandoverPatientId(null);
        }}
        patients={patients}
        initialPatientId={handoverPatientId}
      />

      {/* Patient Workspace - Full screen focus on this particular patient (no sidebar of assigned patients) */}
      {selectedPatient && (
        <div className="flex-1 flex flex-col h-full bg-white relative z-10 w-full animate-in fade-in duration-200">
          <PatientWorkspace patient={selectedPatient} onClose={closeWorkspace} />
        </div>
      )}
    </div>
  );
}

function PatientWorkspace({ patient, onClose }: { patient: NursePatient, onClose: () => void }) {
  const { openSidebar, setCodeBlueModalOpen } = useNurse();
  const [activeTab, setActiveTab] = useState('Overview');

  const tabs = [
    { id: 'Overview', label: 'Overview', icon: FileText },
    { id: 'Vitals', label: 'Vitals', icon: Activity },
    { id: 'Care Plan', label: 'Care Plan', icon: CheckSquare },
    { id: 'Medications', label: 'Medications', icon: Pill },
    { id: 'I/O', label: 'I/O', icon: Droplets },
    { id: 'Procedures', label: 'Procedures', icon: Stethoscope },
    { id: 'Nursing Notes', label: 'Nursing Notes', icon: FileText },
    { id: 'Orders', label: 'Orders', icon: ClipboardList },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Patient Header - Tablet-compressed & aligned with p-4 margins */}
      <div className="bg-slate-900 text-white px-4 py-2.5 shrink-0 shadow-sm border-b border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: Nav actions & Patient Demographics */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={openSidebar}
              className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors shrink-0"
              title="Open Navigation Menu"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors shrink-0"
              title="Back to Patients"
              aria-label="Back to Patients"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-baseline gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide text-white">{patient.name}</h2>
              <span className="text-white font-bold bg-teal-700 px-1.5 py-0.5 rounded text-[11px]">BED {patient.bed}</span>
              <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                {patient.age} {patient.gender} <span className="text-slate-600">|</span> UHID: {patient.uhid} <span className="text-slate-600">|</span> IP: {patient.ipNumber}
              </span>
            </div>
          </div>

          {/* Right: Emergency Button and Profile/Notification Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={() => setCodeBlueModalOpen(true)}
              className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider px-2.5 h-7 shadow-xs rounded-md flex items-center gap-1"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-white animate-pulse" />
              EMERGENCY
            </Button>
            <NurseTopBarActions variant="dark" />
          </div>
        </div>

        {/* Second Line: Clinical Diagnosis, Attending Doctor & Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5 pt-1.5 border-t border-slate-800 text-xs">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Dx:</span>
              <span className="text-xs font-medium text-slate-200">{patient.diagnosis}</span>
            </div>
            <div className="hidden md:flex items-center gap-1 border-l border-slate-700 pl-3">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Doctor:</span>
              <span className="text-xs font-medium text-slate-200">{patient.attendingDoctor}</span>
            </div>
          </div>

          {/* Clinical badges */}
          <div className="flex flex-wrap items-center gap-1.5">
            {patient.risk === 'HIGH RISK' && (
              <Badge variant="destructive" className="bg-red-500/90 hover:bg-red-600 border-none rounded px-1.5 py-0 text-[10px] uppercase font-bold">
                <AlertTriangle className="w-2.5 h-2.5 mr-1" /> High Risk
              </Badge>
            )}
            {patient.allergies.map((allergy, idx) => (
              <Badge key={idx} variant="destructive" className="bg-orange-500/90 hover:bg-orange-600 border-none rounded px-1.5 py-0 text-[10px] uppercase font-bold">
                <AlertTriangle className="w-2.5 h-2.5 mr-1" /> Allergy: {allergy}
              </Badge>
            ))}
            {patient.isolation !== 'None' && (
              <Badge variant="outline" className="text-yellow-400 border-yellow-400/80 rounded px-1.5 py-0 text-[10px] uppercase">
                Iso: {patient.isolation}
              </Badge>
            )}
            {patient.allergies.length === 0 && patient.isolation === 'None' && patient.risk !== 'HIGH RISK' && (
              <Badge variant="outline" className="text-emerald-400 border-emerald-500/60 rounded px-1.5 py-0 text-[10px] uppercase">
                No Known Allergies
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Workspace Tabs - Wraps cleanly on tablet without horizontal scroll */}
      <div className="bg-slate-100 border-b border-slate-200 px-4 pt-1.5 flex flex-wrap overflow-x-hidden shrink-0 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all rounded-t-md ${
                isActive 
                  ? 'bg-white text-teal-800 border-t-2 border-t-teal-600 border-l border-r border-slate-200 shadow-2xs relative top-px' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <Icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 bg-[#F8FAFC]">
        {activeTab === 'Overview' && <OverviewTab patient={patient} />}
        {activeTab === 'Vitals' && <VitalsTab patient={patient} />}
        {activeTab === 'Care Plan' && <CarePlanTab patient={patient} />}
        {activeTab === 'Medications' && <MedicationsTab patient={patient} />}
        {activeTab === 'I/O' && <IOTab patient={patient} />}
        {activeTab === 'Procedures' && <ProceduresTab patient={patient} />}
        {activeTab === 'Nursing Notes' && <NursingNotesTab patient={patient} />}
        {activeTab === 'Orders' && <OrdersTab patient={patient} />}
      </div>
    </div>
  );
}

// Sub-components for Tabs
function OverviewTab({ patient }: { patient: NursePatient }) {
  return (
    <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        
        {/* Vitals Summary */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-3.5 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/70">
            <h3 className="font-bold text-slate-900 text-xs flex items-center"><Activity className="w-3.5 h-3.5 mr-1.5 text-teal-600" /> Latest Vitals</h3>
            <span className="text-[11px] text-teal-600 font-semibold cursor-pointer hover:underline">Trend</span>
          </div>
          <div className="p-3 grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <p className="text-[10px] text-slate-500 uppercase font-semibold">BP</p>
              <p className="text-sm font-bold text-slate-900">{patient.vitals.bp}</p>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <p className="text-[10px] text-slate-500 uppercase font-semibold">Pulse</p>
              <p className="text-sm font-bold text-slate-900">{patient.vitals.pulse} <span className="text-[10px] font-normal text-slate-500">bpm</span></p>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <p className="text-[10px] text-slate-500 uppercase font-semibold">SpO₂</p>
              <p className={`text-sm font-bold ${patient.vitals.spo2 < 95 ? 'text-red-600' : 'text-slate-900'}`}>{patient.vitals.spo2}%</p>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <p className="text-[10px] text-slate-500 uppercase font-semibold">Temp</p>
              <p className={`text-sm font-bold ${patient.vitals.temp > 100 ? 'text-red-600' : 'text-slate-900'}`}>{patient.vitals.temp}°F</p>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <p className="text-[10px] text-slate-500 uppercase font-semibold">Resp</p>
              <p className="text-sm font-bold text-slate-900">{patient.vitals.rr}</p>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <p className="text-[10px] text-slate-500 uppercase font-semibold">Pain</p>
              <p className="text-sm font-bold text-slate-900">{patient.vitals.pain}/10</p>
            </div>
          </div>
        </div>

        {/* Clinical Care Schedule */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-3.5 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/70">
            <h3 className="font-bold text-slate-900 text-xs flex items-center"><Activity className="w-3.5 h-3.5 mr-1.5 text-teal-600" /> Care Administration Schedule</h3>
          </div>
          <div className="p-0">
            <ul className="divide-y divide-slate-100 text-xs">
              <li className="px-3 py-2 flex justify-between items-center hover:bg-slate-50">
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-orange-500 mr-2"></div>
                  <span className="font-medium text-slate-900">Vitals Check</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">Due 14:00</span>
              </li>
              <li className="px-3 py-2 flex justify-between items-center hover:bg-slate-50">
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
                  <span className="font-medium text-slate-900">Antibiotic (IV)</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">Due 15:00</span>
              </li>
              <li className="px-3 py-2 flex justify-between items-center hover:bg-slate-50">
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-slate-300 mr-2"></div>
                  <span className="font-medium text-slate-600">Wound dressing</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">Due 16:00</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Active Orders */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-3.5 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/70">
            <h3 className="font-bold text-slate-900 text-xs flex items-center"><ClipboardList className="w-3.5 h-3.5 mr-1.5 text-blue-600" /> Active Orders</h3>
          </div>
          <div className="p-3 space-y-2 text-xs">
            <div className="flex items-start">
              <ChevronRight className="w-3.5 h-3.5 text-teal-600 mr-1.5 shrink-0 mt-0.5" />
              <p className="text-slate-700">CBC, RFT, LFT urgently</p>
            </div>
            <div className="flex items-start">
              <ChevronRight className="w-3.5 h-3.5 text-teal-600 mr-1.5 shrink-0 mt-0.5" />
              <p className="text-slate-700">Start IV Fluids Normal Saline @ 100ml/hr</p>
            </div>
            <div className="flex items-start">
              <ChevronRight className="w-3.5 h-3.5 text-teal-600 mr-1.5 shrink-0 mt-0.5" />
              <p className="text-slate-700">Monitor BP every 4 hours</p>
            </div>
          </div>
        </div>

        {/* Safety Precautions */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-3.5 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/70">
            <h3 className="font-bold text-slate-900 text-xs flex items-center"><AlertTriangle className="w-3.5 h-3.5 mr-1.5 text-red-600" /> Safety & Precautions</h3>
          </div>
          <div className="p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-600">Allergies</span>
              <span className="text-red-600 font-bold">{patient.allergies.length > 0 ? patient.allergies.join(', ') : 'None'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-600">Fall Risk</span>
              <span className={`font-bold ${patient.risk === 'Fall Risk' || patient.risk === 'HIGH RISK' ? 'text-orange-600' : 'text-emerald-600'}`}>
                {patient.risk === 'Fall Risk' || patient.risk === 'HIGH RISK' ? 'High' : 'Low'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-600">Pressure Injury Risk</span>
              <span className="text-emerald-600 font-bold">Low</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-600">Infection Precautions</span>
              <span className="text-slate-900 font-bold">{patient.isolation}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

function VitalsTab({ patient }: { patient: NursePatient }) {
  const { addPatientVitals } = useNurse();

  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [pulse, setPulse] = useState('');
  const [spo2, setSpo2] = useState('');
  const [temp, setTemp] = useState('');
  const [rr, setRr] = useState('');
  const [pain, setPain] = useState('0');
  const [consciousness, setConsciousness] = useState('Alert');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [justSavedId, setJustSavedId] = useState<string | null>(null);

  // If patient doesn't have an initial vitalsHistory array yet, default to baseline records
  const historyList = patient.vitalsHistory && patient.vitalsHistory.length > 0
    ? patient.vitalsHistory
    : [
        {
          id: `vit-base-1-${patient.id}`,
          time: 'Today, 08:00',
          bp: patient.vitals.bp,
          pulse: patient.vitals.pulse,
          spo2: patient.vitals.spo2,
          temp: patient.vitals.temp,
          rr: patient.vitals.rr,
          pain: patient.vitals.pain,
          consciousness: 'Alert',
          nurse: 'RN Priya'
        },
        {
          id: `vit-base-2-${patient.id}`,
          time: 'Yesterday, 20:00',
          bp: '122/82',
          pulse: 84,
          spo2: 98,
          temp: 98.6,
          rr: 18,
          pain: Math.max(0, patient.vitals.pain - 1),
          consciousness: 'Alert',
          nurse: 'RN James'
        }
      ];

  const handleSaveVitals = (e: React.FormEvent) => {
    e.preventDefault();

    const bp = systolic && diastolic 
      ? `${systolic}/${diastolic}` 
      : systolic 
      ? systolic 
      : patient.vitals.bp;

    const pulseNum = pulse ? Number(pulse) : patient.vitals.pulse;
    const spo2Num = spo2 ? Number(spo2) : patient.vitals.spo2;
    const tempNum = temp ? Number(temp) : patient.vitals.temp;
    const rrNum = rr ? Number(rr) : patient.vitals.rr;
    const painNum = pain ? Number(pain) : 0;

    const newVitId = `vit-${Date.now()}`;
    setJustSavedId(newVitId);

    // Immediately save to NurseContext vitals history and latest vitals
    addPatientVitals(patient.id, {
      bp,
      pulse: pulseNum,
      spo2: spo2Num,
      temp: tempNum,
      rr: rrNum,
      pain: painNum,
      consciousness,
      nurse: 'RN Priya'
    });

    // Reset input fields
    setSystolic('');
    setDiastolic('');
    setPulse('');
    setSpo2('');
    setTemp('');
    setRr('');
    setPain('0');
    setConsciousness('Alert');

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 4000);
  };

  return (
    <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2">
      {/* Enter New Vitals Card */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-3.5 py-2 border-b border-slate-100 bg-teal-50/60 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-teal-700" />
            <h3 className="font-bold text-slate-900 text-xs">Enter New Vitals</h3>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            For <span className="font-bold text-slate-800">{patient.name}</span> (Bed {patient.bed})
          </span>
        </div>

        {saveSuccess && (
          <div className="mx-3.5 mt-2.5 p-2 bg-emerald-50 border border-emerald-200 rounded-md flex items-center justify-between text-xs text-emerald-800 font-semibold animate-in fade-in duration-200">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>New vitals recorded and immediately saved to Vitals History!</span>
            </div>
            <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Logged</span>
          </div>
        )}

        <form onSubmit={handleSaveVitals} className="p-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="space-y-1 col-span-2 sm:col-span-2">
            <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">BP (mmHg)</label>
            <div className="flex items-center gap-1">
              <input 
                type="number" 
                placeholder="120" 
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                className="w-full h-8 px-1.5 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-center bg-white" 
              />
              <span className="text-slate-400 text-xs">/</span>
              <input 
                type="number" 
                placeholder="80" 
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                className="w-full h-8 px-1.5 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-center bg-white" 
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Pulse</label>
            <input 
              type="number" 
              placeholder="bpm" 
              value={pulse}
              onChange={(e) => setPulse(e.target.value)}
              className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white" 
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">SpO₂ (%)</label>
            <input 
              type="number" 
              placeholder="%" 
              min="0"
              max="100"
              value={spo2}
              onChange={(e) => setSpo2(e.target.value)}
              className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white" 
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Temp (°F)</label>
            <input 
              type="number" 
              step="0.1"
              placeholder="°F" 
              value={temp}
              onChange={(e) => setTemp(e.target.value)}
              className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white" 
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Resp (/min)</label>
            <input 
              type="number" 
              placeholder="/min" 
              value={rr}
              onChange={(e) => setRr(e.target.value)}
              className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white" 
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Pain (0-10)</label>
            <input 
              type="number" 
              placeholder="0-10" 
              min="0" 
              max="10" 
              value={pain}
              onChange={(e) => setPain(e.target.value)}
              className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white" 
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Conscious</label>
            <select 
              value={consciousness}
              onChange={(e) => setConsciousness(e.target.value)}
              className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white"
            >
              <option value="Alert">Alert</option>
              <option value="Drowsy">Drowsy</option>
              <option value="Confused">Confused</option>
              <option value="Stupor">Stupor</option>
            </select>
          </div>

          <div className="col-span-2 sm:col-span-4 flex justify-end items-center gap-2 mt-0.5">
            <Button 
              type="submit" 
              className="bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs h-8 px-4 shadow-2xs w-full sm:w-auto"
            >
              Save Vitals
            </Button>
          </div>
        </form>
      </div>

      {/* Vitals History List - Tablet-friendly without horizontal overflow */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-3.5 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/70">
          <div>
            <h3 className="font-bold text-slate-900 text-xs">Vitals History</h3>
            <p className="text-[11px] text-slate-500">Chronological record of all vitals logged for this patient</p>
          </div>
          <Badge variant="outline" className="bg-white text-slate-700 border-slate-200 font-semibold text-[11px] px-2 py-0.5 shrink-0">
            {historyList.length} Readings
          </Badge>
        </div>

        <div className="divide-y divide-slate-100">
          {historyList.map((rec, index) => {
            const isJustSaved = rec.id === justSavedId || (index === 0 && saveSuccess);
            const isSpo2Low = rec.spo2 < 95;
            const isHighTemp = rec.temp > 100.4;
            const isHighPulse = rec.pulse > 100;
            const isHighPain = rec.pain >= 7;

            return (
              <div
                key={rec.id}
                className={`p-3 transition-colors space-y-2 ${
                  isJustSaved ? 'bg-emerald-50/80' : 'hover:bg-slate-50/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                    <span>{rec.time}</span>
                    {isJustSaved && (
                      <span className="text-[9px] bg-emerald-600 text-white font-bold px-1.5 py-0.2 rounded uppercase">
                        New
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full font-semibold bg-slate-100 border border-slate-200 text-slate-700">
                      {rec.consciousness || 'Alert'}
                    </span>
                    <span className="text-slate-500 font-medium">{rec.nurse}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center text-xs">
                  <div className="bg-slate-50 rounded px-2 py-1 border border-slate-100">
                    <span className="text-[10px] text-slate-500 block uppercase">BP</span>
                    <span className="font-semibold text-slate-800">{rec.bp}</span>
                  </div>
                  <div className="bg-slate-50 rounded px-2 py-1 border border-slate-100">
                    <span className="text-[10px] text-slate-500 block uppercase">Pulse</span>
                    <span className={isHighPulse ? 'text-red-600 font-bold' : 'font-semibold text-slate-800'}>{rec.pulse} bpm</span>
                  </div>
                  <div className="bg-slate-50 rounded px-2 py-1 border border-slate-100">
                    <span className="text-[10px] text-slate-500 block uppercase">SpO₂</span>
                    <span className={`font-bold ${isSpo2Low ? 'text-red-600' : 'text-slate-800'}`}>{rec.spo2}%</span>
                  </div>
                  <div className="bg-slate-50 rounded px-2 py-1 border border-slate-100">
                    <span className="text-[10px] text-slate-500 block uppercase">Temp</span>
                    <span className={isHighTemp ? 'text-red-600 font-bold' : 'font-semibold text-slate-800'}>{rec.temp}°F</span>
                  </div>
                  <div className="bg-slate-50 rounded px-2 py-1 border border-slate-100">
                    <span className="text-[10px] text-slate-500 block uppercase">RR</span>
                    <span className="font-semibold text-slate-800">{rec.rr}/min</span>
                  </div>
                  <div className="bg-slate-50 rounded px-2 py-1 border border-slate-100">
                    <span className="text-[10px] text-slate-500 block uppercase">Pain</span>
                    <span className={isHighPain ? 'text-red-600 font-bold' : 'font-semibold text-slate-800'}>{rec.pain}/10</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function NursingNotesTab({ patient }: { patient: NursePatient }) {
  const { addPatientNote } = useNurse();

  const [condition, setCondition] = useState('Stable');
  const [consciousness, setConsciousness] = useState('Alert');
  const [mobility, setMobility] = useState('Independent');
  const [appetite, setAppetite] = useState('Good');
  const [observations, setObservations] = useState('');
  const [planAction, setPlanAction] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [justSavedId, setJustSavedId] = useState<string | null>(null);

  const defaultNotes = [
    {
      id: `note-base-${patient.id}`,
      nurse: 'RN Priya',
      time: 'Today, 08:30 AM',
      condition: 'Stable',
      consciousness: 'Alert',
      mobility: 'Independent',
      appetite: 'Good',
      text: 'Patient rested comfortably overnight. Incision clean & dry with no oozing. Paracetamol given for mild discomfort, pain subsided to 2/10.'
    }
  ];

  const initialNotes = patient.notes && patient.notes.length > 0 ? patient.notes : defaultNotes;
  const [notesList, setNotesList] = useState(initialNotes);

  useEffect(() => {
    if (patient.notes && patient.notes.length > 0) {
      setNotesList(patient.notes);
    }
  }, [patient.notes]);

  const quickObservations = [
    "Vitals stable, resting comfortably",
    "Wound site clean, dry & intact",
    "Tolerating oral fluids well",
    "Mild pain reported, analgesic administered",
    "Assisted ambulation, gait steady"
  ];

  const handleSaveNote = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Generate clinical note text from observations, plan, or structured assessment
    const obsTrimmed = observations.trim();
    const planTrimmed = planAction.trim();
    let noteText = '';

    if (obsTrimmed && planTrimmed) {
      noteText = `${obsTrimmed} | Plan: ${planTrimmed}`;
    } else if (obsTrimmed) {
      noteText = obsTrimmed;
    } else if (planTrimmed) {
      noteText = `Plan: ${planTrimmed}`;
    } else {
      noteText = `Bedside nursing assessment: Patient condition assessed as ${condition.toLowerCase()}, conscious level: ${consciousness.toLowerCase()}, mobility: ${mobility.toLowerCase()}, appetite: ${appetite.toLowerCase()}. Vital signs stable and patient comfortable.`;
    }

    const newId = `note-${Date.now()}`;
    const newNote = {
      id: newId,
      nurse: 'RN Priya',
      time: 'Just Now',
      condition,
      consciousness,
      mobility,
      appetite,
      text: noteText
    };

    // Save to NurseContext so it persists across views and patient switches
    addPatientNote(patient.id, {
      condition,
      consciousness,
      mobility,
      appetite,
      text: noteText,
      nurse: 'RN Priya'
    });

    // Update local state immediately for instant feedback
    setNotesList(prev => [newNote, ...prev]);
    setJustSavedId(newId);
    setObservations('');
    setPlanAction('');
    setSaveSuccess(true);

    setTimeout(() => {
      setSaveSuccess(false);
    }, 4000);
  };

  return (
    <div className="space-y-3.5 animate-in fade-in slide-in-from-bottom-2">
      {/* Add Nursing Note Card */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/80 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal-600" />
            <h3 className="font-bold text-slate-900 text-xs sm:text-sm">Add Nursing Note</h3>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Documenting for <strong className="text-slate-800">{patient.name}</strong> (Bed {patient.bed})
          </span>
        </div>

        {saveSuccess && (
          <div className="mx-3.5 mt-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-md flex items-center justify-between text-xs text-emerald-800 font-semibold animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Nursing note recorded and saved to patient chart!</span>
            </div>
            <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Saved</span>
          </div>
        )}

        <form onSubmit={handleSaveNote} className="p-3.5 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Condition</label>
              <select 
                value={condition} 
                onChange={(e) => setCondition(e.target.value)}
                className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white"
              >
                <option>Stable</option>
                <option>Improving</option>
                <option>Deteriorating</option>
                <option>Critical</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Consciousness</label>
              <select 
                value={consciousness} 
                onChange={(e) => setConsciousness(e.target.value)}
                className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white"
              >
                <option>Alert</option>
                <option>Drowsy</option>
                <option>Confused</option>
                <option>Unresponsive</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Mobility</label>
              <select 
                value={mobility} 
                onChange={(e) => setMobility(e.target.value)}
                className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white"
              >
                <option>Independent</option>
                <option>Assisted</option>
                <option>Bed bound</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Appetite</label>
              <select 
                value={appetite} 
                onChange={(e) => setAppetite(e.target.value)}
                className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white"
              >
                <option>Good</option>
                <option>Fair</option>
                <option>Poor</option>
                <option>NBM (Nil by mouth)</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Observations</label>
              <span className="text-[10px] text-slate-400">Click a quick chip to insert:</span>
            </div>
            <textarea 
              rows={2} 
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              className="w-full p-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none resize-none bg-white"
              placeholder="Clinical observations, patient complaints, skin condition, wound appearance, symptoms..."
            />
            {/* Quick observation chips */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {quickObservations.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setObservations(prev => prev ? `${prev}. ${chip}` : chip);
                  }}
                  className="text-[10px] bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 border border-slate-200 hover:border-teal-300 rounded px-2 py-0.5 transition-colors cursor-pointer"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Plan / Action Taken</label>
            <textarea 
              rows={1} 
              value={planAction}
              onChange={(e) => setPlanAction(e.target.value)}
              className="w-full p-2 text-xs border border-slate-200 rounded-md focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none resize-none bg-white"
              placeholder="Nursing actions taken, doctor notified, or plan for oncoming shift..."
            />
          </div>
          
          <div className="flex justify-end pt-1">
            <Button 
              type="button" 
              onClick={() => handleSaveNote()}
              className="bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs h-8 px-5 shadow-2xs flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              SAVE NURSING NOTE
            </Button>
          </div>
        </form>
      </div>

      {/* Previous Notes Card */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-slate-100 flex justify-between items-center bg-slate-50/70">
          <div>
            <h3 className="font-bold text-slate-900 text-xs">Previous Notes</h3>
            <p className="text-[11px] text-slate-500">Historical shift notes documented for this patient</p>
          </div>
          <Badge variant="outline" className="bg-white text-slate-700 border-slate-200 font-semibold text-[11px] px-2 py-0.5">
            {notesList.length} Entries
          </Badge>
        </div>
        <div className="divide-y divide-slate-100">
          {notesList.map((note) => {
            const isJustSaved = note.id === justSavedId;

            return (
              <div 
                key={note.id} 
                className={`p-3 transition-colors ${
                  isJustSaved 
                    ? 'bg-emerald-50/80 border-l-4 border-l-emerald-600' 
                    : 'hover:bg-slate-50/60'
                }`}
              >
                <div className="flex justify-between items-start mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{note.nurse}</span>
                    <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{note.time}</span>
                    {isJustSaved && (
                      <span className="text-[9px] bg-emerald-600 text-white font-bold px-1.5 py-0.2 rounded uppercase">
                        New
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-1.5 text-[10px]">
                  <Badge variant="outline" className="bg-slate-50 text-slate-700 px-1.5 py-0 font-medium">Condition: {note.condition}</Badge>
                  <Badge variant="outline" className="bg-slate-50 text-slate-700 px-1.5 py-0 font-medium">Conscious: {note.consciousness}</Badge>
                  <Badge variant="outline" className="bg-slate-50 text-slate-700 px-1.5 py-0 font-medium">Mobility: {note.mobility}</Badge>
                  {note.appetite && (
                    <Badge variant="outline" className="bg-slate-50 text-slate-700 px-1.5 py-0 font-medium">Appetite: {note.appetite}</Badge>
                  )}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-normal">{note.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
