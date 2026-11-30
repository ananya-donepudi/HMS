import React, { useState } from 'react';
import { 
  Repeat, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  User, 
  Clock, 
  Calendar, 
  CheckSquare, 
  Activity, 
  Pill, 
  ShieldAlert, 
  X,
  Stethoscope,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Drawer } from '@/src/components/ui/drawer';
import { NursePatient } from '@/src/context/NurseContext';

interface HandoverDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  patients: NursePatient[];
  initialPatientId?: string | null;
}

export function NurseHandoverDrawer({
  isOpen,
  onClose,
  patients,
  initialPatientId
}: HandoverDrawerProps) {
  const [selectedShift, setSelectedShift] = useState<'morning' | 'evening' | 'night'>('morning');
  const [incomingNurse, setIncomingNurse] = useState('RN James (Night Shift)');
  const [activePatientId, setActivePatientId] = useState<string>(
    initialPatientId || (patients.length > 0 ? patients[0].id : '')
  );
  const [isSignedOff, setIsSignedOff] = useState(false);
  const [verificationChecked, setVerificationChecked] = useState(false);

  // Update active patient when initialPatientId changes
  React.useEffect(() => {
    if (initialPatientId) {
      setActivePatientId(initialPatientId);
    } else if (patients.length > 0 && !activePatientId) {
      setActivePatientId(patients[0].id);
    }
  }, [initialPatientId, patients]);

  const activePatient = patients.find(p => p.id === activePatientId) || patients[0];

  const handleSignOff = () => {
    setIsSignedOff(true);
    setTimeout(() => {
      setIsSignedOff(false);
      onClose();
    }, 2500);
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Shift Handover Report"
      className="max-w-[768px]"
    >
      <div className="space-y-5">
        
        {/* Success Notice */}
        {isSignedOff && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold">Shift Handover Completed & Signed Off!</p>
              <p className="text-[11px] text-emerald-700 font-normal">Transferred care of assigned patients to {incomingNurse}.</p>
            </div>
          </div>
        )}

        {/* Shift Configuration Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Repeat className="w-4 h-4 text-teal-600" />
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Shift Details</span>
            </div>
            <span className="text-xs text-slate-500 font-medium">Ward 5B • 6 Assigned Beds</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Shift Period</label>
              <select 
                value={selectedShift}
                onChange={(e) => setSelectedShift(e.target.value as any)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-800 font-medium outline-none focus:border-teal-500"
              >
                <option value="morning">Morning (07:00 - 15:30)</option>
                <option value="evening">Evening (15:00 - 23:30)</option>
                <option value="night">Night (23:00 - 07:30)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Outgoing Primary Nurse</label>
              <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>RN Priya (Staff Nurse)</span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Incoming Relieving Nurse</label>
              <select 
                value={incomingNurse}
                onChange={(e) => setIncomingNurse(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-800 font-medium outline-none focus:border-teal-500"
              >
                <option>RN James (Night Shift)</option>
                <option>RN Sarah (Evening Shift)</option>
                <option>RN Anjali (Relief Nurse)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Patient Selector Tabs */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Assigned Patients ({patients.length})
            </label>
            <span className="text-[11px] text-teal-700 font-medium">Click patient to view SBAR</span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {patients.map(p => {
              const isSelected = p.id === activePatientId;
              const isCrit = p.status === 'Critical';
              return (
                <button
                  key={p.id}
                  onClick={() => setActivePatientId(p.id)}
                  className={`px-3 py-2 rounded-xl text-left border shrink-0 transition-all ${
                    isSelected 
                      ? 'bg-teal-700 text-white border-teal-800 shadow-xs' 
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${
                      isCrit ? 'bg-red-500' : 'bg-emerald-500'
                    }`} />
                    <span className="font-bold text-xs">Bed {p.bed}</span>
                  </div>
                  <p className={`text-[11px] truncate max-w-[100px] mt-0.5 ${
                    isSelected ? 'text-teal-100' : 'text-slate-500'
                  }`}>
                    {p.name}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Patient SBAR Card */}
        {activePatient && (
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
            {/* SBAR Header */}
            <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-teal-600 text-white font-bold text-[10px] px-2 py-0.5 rounded uppercase">
                    BED {activePatient.bed}
                  </span>
                  <h3 className="font-bold text-sm">{activePatient.name}</h3>
                  <span className="text-xs text-slate-400 font-mono">({activePatient.uhid})</span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  {activePatient.age} Yrs • {activePatient.gender} • Admitted: {activePatient.ipNumber} • Attending: {activePatient.attendingDoctor}
                </p>
              </div>

              <div className="flex flex-col items-end gap-1">
                {activePatient.status === 'Critical' ? (
                  <Badge variant="destructive" className="bg-red-600 text-[10px] uppercase font-bold">
                    CRITICAL
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-slate-800 text-emerald-400 border-slate-700 text-[10px] uppercase">
                    STABLE
                  </Badge>
                )}
                {activePatient.risk === 'HIGH RISK' && (
                  <span className="text-[10px] font-bold text-red-400 flex items-center">
                    <AlertTriangle className="w-3 h-3 mr-0.5" /> High Fall Risk
                  </span>
                )}
              </div>
            </div>

            {/* SBAR 4 Structured Sections */}
            <div className="p-4 space-y-3.5 text-xs">
              
              {/* S - Situation */}
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/60">
                <div className="flex items-center gap-1.5 mb-1 text-teal-800 font-bold uppercase tracking-wider text-[11px]">
                  <span className="w-4 h-4 rounded bg-teal-700 text-white flex items-center justify-center text-[10px]">S</span>
                  <span>Situation</span>
                </div>
                <p className="text-slate-700 leading-relaxed">
                  Admitted with <strong>{activePatient.diagnosis}</strong>. Current condition is <strong>{activePatient.status}</strong>. Attending physician {activePatient.attendingDoctor} completed morning ward rounds.
                </p>
              </div>

              {/* B - Background */}
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/60">
                <div className="flex items-center gap-1.5 mb-1 text-blue-800 font-bold uppercase tracking-wider text-[11px]">
                  <span className="w-4 h-4 rounded bg-blue-700 text-white flex items-center justify-center text-[10px]">B</span>
                  <span>Background</span>
                </div>
                <div className="space-y-1 text-slate-700 leading-relaxed">
                  <p>• <strong>Allergies:</strong> {activePatient.allergies.length > 0 ? activePatient.allergies.join(', ') : 'No known drug allergies'}.</p>
                  <p>• <strong>Isolation / Precautions:</strong> {activePatient.isolation} precautions ({activePatient.risk}).</p>
                  <p>• <strong>Invasive Lines:</strong> 20G IV cannula in left forearm (site healthy, VIP score 0). Foley catheter draining clear urine.</p>
                </div>
              </div>

              {/* A - Assessment */}
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/60">
                <div className="flex items-center gap-1.5 mb-1 text-amber-800 font-bold uppercase tracking-wider text-[11px]">
                  <span className="w-4 h-4 rounded bg-amber-600 text-white flex items-center justify-center text-[10px]">A</span>
                  <span>Assessment & Vitals</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-1.5 bg-white p-2.5 rounded border border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">BP</span>
                    <span className="font-bold text-slate-900">{activePatient.vitals.bp} mmHg</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Pulse</span>
                    <span className="font-bold text-slate-900">{activePatient.vitals.pulse} bpm</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">SpO₂</span>
                    <span className={`font-bold ${activePatient.vitals.spo2 < 95 ? 'text-red-600' : 'text-slate-900'}`}>{activePatient.vitals.spo2}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Temp</span>
                    <span className="font-bold text-slate-900">{activePatient.vitals.temp}°F</span>
                  </div>
                </div>
                <p className="text-slate-700 mt-1">
                  Conscious and oriented. Pain level is rated {activePatient.vitals.pain}/10. Respiration rate {activePatient.vitals.rr}/min on room air.
                </p>
              </div>

              {/* R - Recommendation */}
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/60">
                <div className="flex items-center gap-1.5 mb-1 text-rose-800 font-bold uppercase tracking-wider text-[11px]">
                  <span className="w-4 h-4 rounded bg-rose-700 text-white flex items-center justify-center text-[10px]">R</span>
                  <span>Recommendation & Action Plan</span>
                </div>
                <div className="space-y-1 text-slate-700 leading-relaxed">
                  <p>• <strong>Medications Due:</strong> {activePatient.medsDue} medications scheduled for evening administration.</p>
                  <p>• <strong>Pending Orders:</strong> Await CBC & Electrolytes report from central laboratory.</p>
                  <p>• <strong>Monitoring:</strong> Continue Q4H vital signs checks and strict Intake & Output fluid chart.</p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Verification Checkbox & Sign-Off Action */}
        <div className="pt-2 border-t border-slate-200 space-y-3">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input 
              type="checkbox"
              checked={verificationChecked}
              onChange={(e) => setVerificationChecked(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
            />
            <span className="text-xs text-slate-600 leading-snug">
              I verify that bed-to-bed handover has been communicated, all critical alerts and pending medication tasks were reviewed, and control is transferred to incoming staff.
            </span>
          </label>

          <div className="flex items-center justify-end gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={!verificationChecked || isSignedOff}
              onClick={handleSignOff}
              className="bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold px-4"
            >
              <Repeat className="w-3.5 h-3.5 mr-1.5" />
              Sign Off & Complete Handover
            </Button>
          </div>
        </div>

      </div>
    </Drawer>
  );
}
