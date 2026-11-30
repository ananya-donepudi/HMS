import React, { useState } from 'react';
import { 
  ClipboardList, 
  FlaskConical, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Plus, 
  Eye, 
  X, 
  Stethoscope, 
  Activity, 
  Droplets, 
  CheckSquare, 
  Pill, 
  ChevronRight, 
  ChevronDown,
  Calendar,
  User,
  ShieldCheck,
  Check,
  FileText
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent } from '@/src/components/ui/card';
import { NursePatient } from '@/src/context/NurseContext';

// ==========================================
// 1. ORDERS TAB (including Lab Orders / Investigations)
// ==========================================
export function OrdersTab({ patient }: { patient: NursePatient }) {
  const [subTab, setSubTab] = useState<'labs' | 'physician'>('labs');
  const [sampleCollected, setSampleCollected] = useState<Record<string, boolean>>({});
  const [viewResultModal, setViewResultModal] = useState<any | null>(null);
  const [newLabModal, setNewLabModal] = useState(false);
  const [selectedNewTest, setSelectedNewTest] = useState('CBC (Complete Blood Count)');
  const [newTestPriority, setNewTestPriority] = useState<'Routine' | 'STAT Urgent'>('Routine');
  const [labTestsList, setLabTestsList] = useState([
    {
      id: 'lab-1',
      name: 'CBC (Complete Blood Count)',
      category: 'Hematology',
      orderedBy: patient.attendingDoctor,
      orderedAt: 'Today, 07:30 AM',
      priority: 'STAT Urgent',
      status: 'Sample Collected',
      specimen: 'Whole Blood (EDTA - Purple Top)',
      results: [
        { parameter: 'Hemoglobin', value: '11.8', unit: 'g/dL', normal: '12.0 - 15.5', flag: 'Low' },
        { parameter: 'WBC (Total Leucocyte Count)', value: '13,400', unit: '/mcL', normal: '4,000 - 11,000', flag: 'High' },
        { parameter: 'Platelet Count', value: '195,000', unit: '/mcL', normal: '150,000 - 450,000', flag: 'Normal' },
        { parameter: 'Hematocrit (PCV)', value: '35.2', unit: '%', normal: '36.0 - 48.0', flag: 'Low' }
      ]
    },
    {
      id: 'lab-2',
      name: 'Serum Electrolytes (Na+, K+, Cl-)',
      category: 'Biochemistry',
      orderedBy: patient.attendingDoctor,
      orderedAt: 'Today, 08:00 AM',
      priority: 'Routine',
      status: 'Results Ready',
      specimen: 'Serum (SST - Gold Top)',
      results: [
        { parameter: 'Sodium (Na+)', value: '138', unit: 'mEq/L', normal: '135 - 145', flag: 'Normal' },
        { parameter: 'Potassium (K+)', value: '4.2', unit: 'mEq/L', normal: '3.5 - 5.0', flag: 'Normal' },
        { parameter: 'Chloride (Cl-)', value: '101', unit: 'mEq/L', normal: '96 - 106', flag: 'Normal' },
        { parameter: 'Bicarbonate (HCO3)', value: '24', unit: 'mEq/L', normal: '22 - 28', flag: 'Normal' }
      ]
    },
    {
      id: 'lab-3',
      name: 'Renal Function Test (RFT / Urea & Creatinine)',
      category: 'Biochemistry',
      orderedBy: patient.attendingDoctor,
      orderedAt: 'Today, 08:15 AM',
      priority: 'Routine',
      status: 'Pending Collection',
      specimen: 'Serum (SST - Gold Top)',
      results: [
        { parameter: 'Blood Urea', value: '28', unit: 'mg/dL', normal: '15 - 40', flag: 'Normal' },
        { parameter: 'Serum Creatinine', value: '0.9', unit: 'mg/dL', normal: '0.6 - 1.2', flag: 'Normal' }
      ]
    },
    {
      id: 'lab-4',
      name: 'Urine Routine & Microscopy',
      category: 'Clinical Pathology',
      orderedBy: patient.attendingDoctor,
      orderedAt: 'Today, 09:00 AM',
      priority: 'Routine',
      status: 'Pending Collection',
      specimen: 'Midstream Urine (Sterile Container)',
      results: []
    },
    {
      id: 'lab-5',
      name: '12-Lead Electrocardiogram (ECG)',
      category: 'Cardiology Diagnostics',
      orderedBy: patient.attendingDoctor,
      orderedAt: 'Yesterday, 06:00 PM',
      priority: 'STAT Urgent',
      status: 'Results Ready',
      specimen: 'Bedside Tracing',
      results: [
        { parameter: 'Heart Rate', value: '78', unit: 'bpm', normal: '60 - 100', flag: 'Normal' },
        { parameter: 'Rhythm', value: 'Normal Sinus', unit: '', normal: 'Sinus', flag: 'Normal' },
        { parameter: 'PR Interval', value: '160', unit: 'ms', normal: '120 - 200', flag: 'Normal' },
        { parameter: 'ST Segment', value: 'Isoelectric', unit: '', normal: 'No elevation', flag: 'Normal' }
      ]
    }
  ]);

  const handleCollectSample = (testId: string) => {
    setSampleCollected(prev => ({ ...prev, [testId]: true }));
    setLabTestsList(prev => prev.map(test => 
      test.id === testId ? { ...test, status: 'Sample Collected' } : test
    ));
  };

  const handleAddLabTest = (e: React.FormEvent) => {
    e.preventDefault();
    const newTestItem = {
      id: `lab-${Date.now()}`,
      name: selectedNewTest,
      category: 'Diagnostic Investigation',
      orderedBy: 'RN Priya (On Verbal Order)',
      orderedAt: 'Just Now',
      priority: newTestPriority,
      status: 'Pending Collection',
      specimen: 'Sterile Specimen',
      results: []
    };
    setLabTestsList(prev => [newTestItem, ...prev]);
    setNewLabModal(false);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      
      {/* Sub-navigation for Orders Tab */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-teal-600" />
            Patient Orders
          </h2>
          <p className="text-xs text-slate-500">
            Physician directives, nursing interventions, and active laboratory investigations
          </p>
        </div>

        {/* Sub-tabs toggle */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('labs')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
              subTab === 'labs'
                ? 'bg-teal-700 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Lab Orders
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
              subTab === 'labs' ? 'bg-white text-teal-800' : 'bg-slate-200 text-slate-700'
            }`}>
              {labTestsList.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('physician')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
              subTab === 'physician'
                ? 'bg-teal-700 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            Physician Orders (4)
          </button>
        </div>
      </div>

      {/* SUB-VIEW 1: LAB ORDERS / INVESTIGATIONS (Requirement 1) */}
      {subTab === 'labs' && (
        <div className="space-y-4">
          
          {/* Top toolbar */}
          <div className="flex items-center justify-between bg-teal-50/70 border border-teal-200 p-3 rounded-xl">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold text-teal-900">
                Diagnostic Orders & Specimen Collection for Bed {patient.bed}
              </span>
            </div>
            <Button
              size="sm"
              onClick={() => setNewLabModal(true)}
              className="bg-teal-700 hover:bg-teal-800 text-white text-xs h-8 font-semibold shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Order Investigation
            </Button>
          </div>

          {/* New Lab Investigation Modal */}
          {newLabModal && (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-5 space-y-4 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-teal-600" />
                    New Lab Investigation Order
                  </h3>
                  <button onClick={() => setNewLabModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleAddLabTest} className="space-y-3.5 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Select Investigation</label>
                    <select
                      value={selectedNewTest}
                      onChange={(e) => setSelectedNewTest(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 font-medium outline-none focus:border-teal-500"
                    >
                      <option>CBC (Complete Blood Count)</option>
                      <option>Arterial Blood Gas (ABG)</option>
                      <option>Blood Culture & Sensitivity (Aerobic & Anaerobic)</option>
                      <option>Lipid Profile</option>
                      <option>Liver Function Test (LFT)</option>
                      <option>Serum Procalcitonin</option>
                      <option>Coagulation Profile (PT/INR, aPTT)</option>
                      <option>Troponin-I (High Sensitivity)</option>
                      <option>Chest X-Ray (Bedside Portable)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Order Priority</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setNewTestPriority('Routine')}
                        className={`flex-1 p-2 rounded-lg border font-semibold ${
                          newTestPriority === 'Routine' ? 'bg-teal-50 border-teal-500 text-teal-700' : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        Routine
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewTestPriority('STAT Urgent')}
                        className={`flex-1 p-2 rounded-lg border font-semibold ${
                          newTestPriority === 'STAT Urgent' ? 'bg-red-50 border-red-500 text-red-700' : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        STAT Urgent
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setNewLabModal(false)}>Cancel</Button>
                    <Button type="submit" size="sm" className="bg-teal-700 hover:bg-teal-800 text-white">Create Order</Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Results View Modal */}
          {viewResultModal && (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-lg w-full p-5 space-y-4 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wider">{viewResultModal.category}</span>
                    <h3 className="font-bold text-slate-900 text-base">{viewResultModal.name}</h3>
                  </div>
                  <button onClick={() => setViewResultModal(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="p-2.5 font-semibold">Parameter</th>
                        <th className="p-2.5 font-semibold">Observed Value</th>
                        <th className="p-2.5 font-semibold">Reference Range</th>
                        <th className="p-2.5 font-semibold">Flag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {viewResultModal.results.map((res: any, idx: number) => (
                        <tr key={idx} className="hover:bg-slate-50/60">
                          <td className="p-2.5 font-medium text-slate-800">{res.parameter}</td>
                          <td className="p-2.5 font-bold text-slate-900">{res.value} <span className="font-normal text-slate-500 text-[10px]">{res.unit}</span></td>
                          <td className="p-2.5 text-slate-600">{res.normal} {res.unit}</td>
                          <td className="p-2.5">
                            {res.flag === 'High' ? (
                              <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[10px]">HIGH</span>
                            ) : res.flag === 'Low' ? (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 font-bold text-[10px]">LOW</span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold text-[10px]">NORMAL</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <Button size="sm" onClick={() => setViewResultModal(null)} className="bg-teal-700 text-white text-xs">
                    Close Report
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Investigations List (Tablet-Friendly Rows) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden divide-y divide-slate-100">
            {labTestsList.map((test) => {
              const isCollected = sampleCollected[test.id] || test.status === 'Sample Collected';
              const hasResults = test.status === 'Results Ready';

              return (
                <div key={test.id} className="p-3.5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <p className="font-bold text-slate-900 text-xs">{test.name}</p>
                      <span className="text-[10px] text-slate-400 font-mono">({test.id})</span>
                      {test.priority === 'STAT Urgent' ? (
                        <span className="inline-flex items-center text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                          <AlertTriangle className="w-2.5 h-2.5 mr-1" /> STAT
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                          Routine
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600">
                      <span className="font-medium text-slate-700">{test.category}</span> • {test.specimen}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Ordered by <span className="text-slate-600 font-medium">{test.orderedBy}</span> ({test.orderedAt})
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    {hasResults ? (
                      <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-2.5 h-2.5 mr-1" /> Results Ready
                      </span>
                    ) : isCollected ? (
                      <span className="inline-flex items-center text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                        <Clock className="w-2.5 h-2.5 mr-1" /> Sample In Lab
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                        Pending Collection
                      </span>
                    )}

                    {hasResults ? (
                      <Button
                        size="sm"
                        onClick={() => setViewResultModal(test)}
                        className="h-7 text-xs bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 font-semibold px-2.5"
                      >
                        <Eye className="w-3 h-3 mr-1" /> View Results
                      </Button>
                    ) : !isCollected ? (
                      <Button
                        size="sm"
                        onClick={() => handleCollectSample(test.id)}
                        className="h-7 text-xs bg-teal-700 hover:bg-teal-800 text-white font-semibold px-2.5 shadow-2xs"
                      >
                        <Check className="w-3 h-3 mr-1" /> Collect
                      </Button>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-medium">Processing...</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: PHYSICIAN CLINICAL ORDERS */}
      {subTab === 'physician' && (
        <div className="space-y-3">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center">
              <Stethoscope className="w-4 h-4 mr-2 text-teal-600" />
              Active Doctor Standing Directives
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-slate-900">IV Fluid Infusion</p>
                  <p className="text-slate-600 mt-0.5">Start Normal Saline 0.9% 500ml @ 75 ml/hr via volumetric infusion pump. Monitor site Q2H.</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">Ordered by {patient.attendingDoctor} • Today 08:00 AM</span>
                </div>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-slate-900">Vital Signs & Oxygenation</p>
                  <p className="text-slate-600 mt-0.5">Monitor BP, Pulse, and SpO2 every 4 hours. Keep SpO2 &gt; 95% using nasal cannula 2L/min if needed.</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">Ordered by {patient.attendingDoctor} • Today 08:00 AM</span>
                </div>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-slate-900">Strict Intake & Output Recording</p>
                  <p className="text-slate-600 mt-0.5">Maintain strict fluid balance chart every 2 hours. Notify doctor if urine output &lt; 30 ml/hr for 2 consecutive hours.</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">Ordered by {patient.attendingDoctor} • Today 08:00 AM</span>
                </div>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-slate-900">Diet & Activity Protocol</p>
                  <p className="text-slate-600 mt-0.5">Soft diabetic diet with low sodium. Bed rest with bathroom privileges accompanied by nursing staff (Fall precaution).</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">Ordered by {patient.attendingDoctor} • Today 08:00 AM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// ==========================================
// 2. PROCEDURES TAB
// ==========================================
export function ProceduresTab({ patient }: { patient: NursePatient }) {
  const [procedureModal, setProcedureModal] = useState(false);
  const [selectedProc, setSelectedProc] = useState('Sterile Wound Dressing');
  const [procSite, setProcSite] = useState('Abdominal surgical incision (midline)');
  const [procNotes, setProcNotes] = useState('Incision site clean, no purulent drainage, edges approximated. Betadine cleansed and sterile gauze applied.');
  
  const [proceduresList, setProceduresList] = useState([
    {
      id: 'proc-1',
      title: 'Sterile Wound Dressing & Inspection',
      category: 'Wound Care',
      time: 'Today, 09:30 AM',
      nurse: 'RN Priya',
      site: 'Abdominal surgical incision',
      status: 'Completed',
      equipment: 'Sterile dressing pack, Betadine, Opsite, Micropore',
      observations: 'Incision intact, sutures in situ, no discharge or erythema. Dry sterile dressing secured.'
    },
    {
      id: 'proc-2',
      title: 'Peripheral IV Cannulation (20G)',
      category: 'Vascular Access',
      time: 'Yesterday, 14:00 PM',
      nurse: 'RN James',
      site: 'Left forearm (cephalic vein)',
      status: 'Completed',
      equipment: '20G IV Cannula (Pink), Extension set, Tegaderm, 5ml NS flush',
      observations: 'Single prick success, blood flashback confirmed, flushed freely without swelling. VIP Score 0.'
    },
    {
      id: 'proc-3',
      title: 'Foley Catheter Care & Drainage Flush',
      category: 'Urological Care',
      time: 'Today, 06:00 AM',
      nurse: 'RN Priya',
      site: 'Urinary Catheter 14Fr',
      status: 'Completed',
      equipment: 'Catheter hygiene pack, Chlorhexidine 0.05%, Sterile gloves',
      observations: 'Catheter bag emptied (450ml clear amber urine). Meatus cleansed with antiseptic solution.'
    },
    {
      id: 'proc-4',
      title: 'Duolin Nebulization Therapy',
      category: 'Respiratory Therapy',
      time: 'Scheduled, 14:00 PM',
      nurse: 'RN Priya (Assigned)',
      site: 'Inhalation via Nebulizer Mask',
      status: 'Scheduled',
      equipment: 'Nebulizer mask, Duolin respule 2.5ml, O2 flow 6L/min',
      observations: 'Scheduled for afternoon respiratory maintenance.'
    }
  ]);

  const handleLogProcedure = (e: React.FormEvent) => {
    e.preventDefault();
    const newProc = {
      id: `proc-${Date.now()}`,
      title: selectedProc,
      category: 'Nursing Procedure',
      time: 'Just Now',
      nurse: 'RN Priya',
      site: procSite,
      status: 'Completed',
      equipment: 'Sterile procedure pack, antiseptic solution, PPE',
      observations: procNotes
    };
    setProceduresList(prev => [newProc, ...prev]);
    setProcedureModal(false);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-teal-600" />
            Nursing Procedures & Clinical Interventions
          </h2>
          <p className="text-xs text-slate-500">
            Bedside nursing clinical procedures, aseptic techniques, and documented care logs
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setProcedureModal(true)}
          className="bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold h-8 shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5 mr-1" /> Log Procedure
        </Button>
      </div>

      {/* Log Procedure Modal */}
      {procedureModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-teal-600" />
                Record Performed Procedure
              </h3>
              <button onClick={() => setProcedureModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLogProcedure} className="space-y-3.5 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700 block">Procedure Type</label>
                  <span className="text-[10px] text-teal-600 font-semibold">Dropdown + Typable</span>
                </div>
                
                {/* Typable input with HTML5 datalist */}
                <div className="relative">
                  <input
                    type="text"
                    list="procedures-datalist"
                    value={selectedProc}
                    onChange={(e) => setSelectedProc(e.target.value)}
                    placeholder="Type or select procedure..."
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-medium text-xs outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                  />
                  <datalist id="procedures-datalist">
                    <option value="Sterile Wound Dressing & Inspection" />
                    <option value="Peripheral IV Cannulation (20G/22G)" />
                    <option value="Foley Urinary Catheterization" />
                    <option value="Nasogastric (NG) / Ryle's Tube Insertion" />
                    <option value="Duolin / Budecort Nebulization Therapy" />
                    <option value="Endotracheal / Tracheostomy Suctioning" />
                    <option value="12-Lead Electrocardiogram (ECG)" />
                    <option value="Blood Transfusion Administration" />
                    <option value="Central Venous Catheter Dressing Change" />
                    <option value="Suture / Surgical Staple Removal" />
                    <option value="Arterial Blood Gas (ABG) Puncture" />
                    <option value="Subcutaneous Enoxaparin / Insulin Administration" />
                    <option value="Bladder Irrigation / Wash" />
                  </datalist>
                </div>

                {/* Quick Select Dropdown Presets */}
                <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-slate-400 font-medium">Quick Pick:</span>
                  {[
                    'Sterile Wound Dressing',
                    'Peripheral IV Cannulation',
                    'Foley Catheterization',
                    'NG Tube Insertion',
                    'Nebulization Therapy',
                    '12-Lead ECG'
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSelectedProc(preset)}
                      className={`text-[10px] px-2 py-0.5 rounded-md border transition-colors ${
                        selectedProc === preset 
                          ? 'bg-teal-50 text-teal-700 border-teal-300 font-semibold' 
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Anatomical Site / Route</label>
                <input
                  type="text"
                  value={procSite}
                  onChange={(e) => setProcSite(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-teal-500"
                  placeholder="e.g. Right forearm, midline laparotomy incision..."
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Clinical Observations & Findings</label>
                <textarea
                  rows={3}
                  value={procNotes}
                  onChange={(e) => setProcNotes(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-teal-500 resize-none"
                  placeholder="Document aseptic technique, patient tolerance, observations..."
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setProcedureModal(false)}>Cancel</Button>
                <Button type="submit" size="sm" className="bg-teal-700 hover:bg-teal-800 text-white">Save Record</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Procedures List */}
      <div className="space-y-3">
        {proceduresList.map((proc) => {
          const isDone = proc.status === 'Completed';

          return (
            <div 
              key={proc.id} 
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs hover:border-teal-300 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100 uppercase">
                      {proc.category}
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm">{proc.title}</h4>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Site: <span className="font-medium text-slate-700">{proc.site}</span></p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">{proc.time}</span>
                  {isDone ? (
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-semibold">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Completed
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs font-semibold">
                      <Clock className="w-3 h-3 mr-1" /> Scheduled
                    </Badge>
                  )}
                </div>
              </div>

              <div className="mt-3 text-xs space-y-1.5">
                <p className="text-slate-700 leading-relaxed font-medium">
                  {proc.observations}
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-slate-500 text-[11px] border-t border-slate-50">
                  <span className="flex items-center gap-1 text-teal-800">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-600" /> Aseptic technique verified
                  </span>
                  <span>Logged by: <strong className="text-slate-700">{proc.nurse}</strong></span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

// ==========================================
// 3. I/O (INTAKE & OUTPUT) TAB
// ==========================================
export function IOTab({ patient }: { patient: NursePatient }) {
  const [entryType, setEntryType] = useState<'intake' | 'output'>('intake');
  const [category, setCategory] = useState('Normal Saline IV');
  const [amount, setAmount] = useState('250');
  const [time, setTime] = useState('11:00');
  const [successToast, setSuccessToast] = useState(false);

  const [ioLog, setIoLog] = useState([
    { id: 'io-1', time: '08:00 AM', type: 'Intake', category: 'IV Normal Saline 0.9%', amount: 500, nurse: 'RN Priya' },
    { id: 'io-2', time: '08:30 AM', type: 'Intake', category: 'Oral (Water & Juice)', amount: 200, nurse: 'RN Priya' },
    { id: 'io-3', time: '09:00 AM', type: 'Output', category: 'Urine (Foley)', amount: 450, nurse: 'RN Priya' },
    { id: 'io-4', time: '10:00 AM', type: 'Intake', category: 'Oral Tea', amount: 150, nurse: 'RN Priya' },
    { id: 'io-5', time: '10:30 AM', type: 'Output', category: 'Surgical Drain 1', amount: 80, nurse: 'RN Priya' },
    { id: 'io-6', time: '11:00 AM', type: 'Intake', category: 'IV Antibiotic Flush', amount: 100, nurse: 'RN Priya' },
    { id: 'io-7', time: '11:30 AM', type: 'Output', category: 'Urine (Foley)', amount: 220, nurse: 'RN Priya' },
  ]);

  const totalIntake = ioLog.filter(l => l.type === 'Intake').reduce((sum, item) => sum + item.amount, 0);
  const totalOutput = ioLog.filter(l => l.type === 'Output').reduce((sum, item) => sum + item.amount, 0);
  const netBalance = totalIntake - totalOutput;

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseInt(amount) || 0;
    if (parsedAmount <= 0) return;

    const newLogItem = {
      id: `io-${Date.now()}`,
      time: `${time}`,
      type: entryType === 'intake' ? 'Intake' : 'Output',
      category: category,
      amount: parsedAmount,
      nurse: 'RN Priya'
    };

    setIoLog(prev => [newLogItem, ...prev]);
    setAmount('');
    setSuccessToast(true);
    setTimeout(() => setSuccessToast(false), 3000);
  };

  return (
    <div className="space-y-3 animate-in fade-in duration-150">
      
      {/* Title */}
      <div className="pb-2 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
            <Droplets className="w-4 h-4 text-teal-600" />
            I/O Monitoring
          </h2>
          <p className="text-[11px] text-slate-500">
            24-Hour fluid balance tracking and drainage output monitoring
          </p>
        </div>

        <Badge variant="outline" className="bg-teal-50 text-teal-800 border-teal-200 self-start sm:self-auto font-bold text-[11px] px-2 py-0.5">
          Target Balance: +200 to +500 ml/24h
        </Badge>
      </div>

      {/* Top 3 Fluid Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="bg-white rounded-lg border border-blue-200 p-3 shadow-2xs">
          <div className="flex items-center justify-between text-blue-600 mb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Intake (24h)</span>
            <Droplets className="w-3.5 h-3.5" />
          </div>
          <p className="text-xl font-bold text-slate-900">{totalIntake} <span className="text-xs font-normal text-slate-500">ml</span></p>
          <p className="text-[10px] text-slate-500 mt-0.5">IV: 600 ml • Oral: 350 ml</p>
        </div>

        <div className="bg-white rounded-lg border border-amber-200 p-3 shadow-2xs">
          <div className="flex items-center justify-between text-amber-600 mb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Output (24h)</span>
            <Activity className="w-3.5 h-3.5" />
          </div>
          <p className="text-xl font-bold text-slate-900">{totalOutput} <span className="text-xs font-normal text-slate-500">ml</span></p>
          <p className="text-[10px] text-slate-500 mt-0.5">Urine: 670 ml • Drain: 80 ml</p>
        </div>

        <div className="bg-white rounded-lg border border-teal-200 p-3 shadow-2xs">
          <div className="flex items-center justify-between text-teal-600 mb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider">Net Fluid Balance</span>
            <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-teal-100 text-teal-800">
              {netBalance >= 0 ? 'Positive' : 'Negative'}
            </span>
          </div>
          <p className="text-xl font-bold text-teal-700">
            {netBalance >= 0 ? `+${netBalance}` : netBalance} <span className="text-xs font-normal text-slate-500">ml</span>
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Adequate hydration; target achieved</p>
        </div>
      </div>

      {/* Quick Entry Form */}
      <div className="bg-white rounded-lg border border-slate-200 p-3 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-teal-600" /> Record Fluid Entry
          </h3>
          {successToast && (
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
              <Check className="w-3 h-3" /> Logged successfully!
            </span>
          )}
        </div>

        <form onSubmit={handleAddEntry} className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs items-end">
          <div className="col-span-2 sm:col-span-1">
            <label className="font-semibold text-slate-700 block mb-1">Entry Type</label>
            <div className="flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
              <button
                type="button"
                onClick={() => { setEntryType('intake'); setCategory('Normal Saline IV'); }}
                className={`flex-1 py-1.5 rounded-md font-semibold text-center transition-all ${
                  entryType === 'intake' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600'
                }`}
              >
                Intake
              </button>
              <button
                type="button"
                onClick={() => { setEntryType('output'); setCategory('Urine (Foley)'); }}
                className={`flex-1 py-1.5 rounded-md font-semibold text-center transition-all ${
                  entryType === 'output' ? 'bg-amber-600 text-white shadow-2xs' : 'text-slate-600'
                }`}
              >
                Output
              </button>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label className="font-semibold text-slate-700 block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-800 font-medium outline-none focus:border-teal-500"
            >
              {entryType === 'intake' ? (
                <>
                  <option>Normal Saline IV 0.9%</option>
                  <option>Ringer Lactate IV</option>
                  <option>Dextrose 5% IV</option>
                  <option>Oral Fluids / Water</option>
                  <option>Oral Nutritional Drink / Soup</option>
                  <option>NG Tube Feed</option>
                  <option>Blood / Packed RBCs</option>
                </>
              ) : (
                <>
                  <option>Urine (Foley Catheter)</option>
                  <option>Urine (Voided)</option>
                  <option>Surgical Drain 1 (Abdominal)</option>
                  <option>NG Tube Aspirate</option>
                  <option>Vomitus</option>
                  <option>Stool (Liquid)</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Volume (ml)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 200"
              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-800 font-bold outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Time</label>
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="12:00 PM"
              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-800 font-medium outline-none focus:border-teal-500"
            />
          </div>

          <div className="col-span-2 sm:col-span-4 flex justify-end">
            <Button
              type="submit"
              className="w-full sm:w-auto px-5 bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs h-8 shadow-xs"
            >
              Add Entry
            </Button>
          </div>
        </form>
      </div>

      {/* Shift Log List - Tablet friendly without horizontal scroll */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-3 border-b border-slate-100 flex items-center justify-between gap-2 flex-wrap bg-slate-50/70">
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
            Shift I/O Log Records ({ioLog.length})
          </h3>
          <span className="text-[11px] text-slate-500">Chronological fluid inputs and outputs</span>
        </div>

        <div className="divide-y divide-slate-100">
          {ioLog.map((log) => (
            <div key={log.id} className="p-3 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0 flex-1 flex items-center gap-2.5">
                {log.type === 'Intake' ? (
                  <span className="inline-flex items-center text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full shrink-0">
                    Intake
                  </span>
                ) : (
                  <span className="inline-flex items-center text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full shrink-0">
                    Output
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{log.category}</p>
                  <p className="text-[11px] text-slate-500">{log.time} • {log.nurse}</p>
                </div>
              </div>
              <span className="font-bold text-slate-900 shrink-0">{log.amount} ml</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

// ==========================================
// 4. CARE PLAN TAB
// ==========================================
export function CarePlanTab({ patient }: { patient: NursePatient }) {
  const [goalModal, setGoalModal] = useState(false);
  const [newDiagnosis, setNewDiagnosis] = useState('Acute Pain related to surgical wound');
  const [newOutcome, setNewOutcome] = useState('Patient will verbalize pain score <= 3/10 after medication');
  const [checkedInterventions, setCheckedInterventions] = useState<Record<string, boolean>>({
    'int-1': true,
    'int-2': true,
    'int-5': true
  });

  const [carePlans, setCarePlans] = useState([
    {
      id: 'cp-1',
      diagnosis: 'Acute Pain related to surgical tissue trauma',
      category: 'Comfort / Pain Management',
      goals: 'Patient reports pain score maintained at or below 3/10 on the visual analog scale within 45 minutes of analgesic administration.',
      status: 'In Progress',
      interventions: [
        { id: 'int-1', text: 'Assess pain level, location, and characteristics every 4 hours and 30 minutes post-analgesia.' },
        { id: 'int-2', text: 'Administer IV Paracetamol and Tramadol as prescribed by physician.' },
        { id: 'int-3', text: 'Support surgical site with pillow during coughing or deep breathing exercises.' }
      ]
    },
    {
      id: 'cp-2',
      diagnosis: 'Risk for Infection related to invasive surgical wound and peripheral IV catheter',
      category: 'Infection Control',
      goals: 'Surgical wound and IV insertion site remain free from signs of infection (erythema, edema, heat, or purulent exudate) throughout stay.',
      status: 'Goal Met',
      interventions: [
        { id: 'int-4', text: 'Perform strict hand hygiene and aseptic technique during all wound dressing changes.' },
        { id: 'int-5', text: 'Inspect peripheral IV site every shift for phlebitis or extravasation; document VIP score.' },
        { id: 'int-6', text: 'Monitor core temperature every 4 hours and notify doctor if temp > 100.4°F.' }
      ]
    },
    {
      id: 'cp-3',
      diagnosis: 'Impaired Physical Mobility related to weakness and post-procedure fatigue',
      category: 'Mobility & Safety',
      goals: 'Patient will safely mobilize from bed to chair with assistance twice daily without falls or dizziness.',
      status: 'In Progress',
      interventions: [
        { id: 'int-7', text: 'Keep bed in lowest position with side rails raised and call bell within immediate reach.' },
        { id: 'int-8', text: 'Assist patient to dangle legs on bedside for 2 minutes prior to standing.' },
        { id: 'int-9', text: 'Collaborate with physiotherapy for progressive ambulation in the corridor.' }
      ]
    }
  ]);

  const toggleIntervention = (intId: string) => {
    setCheckedInterventions(prev => ({ ...prev, [intId]: !prev[intId] }));
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const newPlan = {
      id: `cp-${Date.now()}`,
      diagnosis: newDiagnosis,
      category: 'Nursing Care Plan',
      goals: newOutcome,
      status: 'In Progress',
      interventions: [
        { id: `int-${Date.now()}-1`, text: 'Perform regular assessment and clinical evaluation every shift.' },
        { id: `int-${Date.now()}-2`, text: 'Educate patient and family on care plan goals and precautions.' }
      ]
    };
    setCarePlans(prev => [newPlan, ...prev]);
    setGoalModal(false);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-teal-600" />
            Nursing Care Plan &amp; Clinical Goals
          </h2>
          <p className="text-xs text-slate-500">
            NANDA-I nursing diagnoses, expected clinical outcomes, and documented nursing interventions
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setGoalModal(true)}
          className="bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold h-8 shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5 mr-1" /> Add Care Goal
        </Button>
      </div>

      {/* Add Goal Modal */}
      {goalModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-teal-600" />
                Add Nursing Care Plan Goal
              </h3>
              <button onClick={() => setGoalModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddGoal} className="space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Nursing Diagnosis</label>
                <input
                  type="text"
                  value={newDiagnosis}
                  onChange={(e) => setNewDiagnosis(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-teal-500"
                  placeholder="e.g. Risk for fall, Impaired gas exchange..."
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Expected Outcome / Measurable Goal</label>
                <textarea
                  rows={3}
                  value={newOutcome}
                  onChange={(e) => setNewOutcome(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 outline-none focus:border-teal-500 resize-none"
                  placeholder="Target outcome with timeframe..."
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setGoalModal(false)}>Cancel</Button>
                <Button type="submit" size="sm" className="bg-teal-700 hover:bg-teal-800 text-white">Save Care Goal</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Care Plan Cards */}
      <div className="space-y-3.5">
        {carePlans.map((plan) => (
          <div 
            key={plan.id}
            className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3 hover:border-teal-200 transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100 uppercase tracking-wider">
                  {plan.category}
                </span>
                <h4 className="font-bold text-slate-900 text-sm mt-1">{plan.diagnosis}</h4>
              </div>

              <Badge 
                variant="outline"
                className={`text-xs font-semibold ${
                  plan.status === 'Goal Met' 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                    : 'bg-blue-50 text-blue-700 border-blue-200'
                }`}
              >
                {plan.status === 'Goal Met' ? '✓ Goal Met' : '⟳ In Progress'}
              </Badge>
            </div>

            <div className="p-3 bg-slate-50/70 rounded-lg border border-slate-100">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Expected Clinical Outcome
              </span>
              <p className="text-xs text-slate-800 font-medium leading-relaxed">
                {plan.goals}
              </p>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                Nursing Interventions (Check when performed)
              </span>
              <div className="space-y-2 text-xs">
                {plan.interventions.map((intItem) => {
                  const isChecked = !!checkedInterventions[intItem.id];
                  return (
                    <label 
                      key={intItem.id} 
                      className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleIntervention(intItem.id)}
                        className="mt-0.5 w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
                      />
                      <span className={`leading-snug ${isChecked ? 'text-slate-900 font-medium' : 'text-slate-600'}`}>
                        {intItem.text}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

// ==========================================
// 5. MEDICATIONS (MAR) TAB
// ==========================================
export function MedicationsTab({ patient }: { patient: NursePatient }) {
  const [adminSuccess, setAdminSuccess] = useState<string | null>(null);
  const [medsList, setMedsList] = useState([
    {
      id: 'med-1',
      name: 'Paracetamol',
      dose: '500mg',
      route: 'PO (Oral)',
      freq: 'Q6H',
      status08: 'Given (RN Priya 08:05)',
      status12: 'Scheduled',
      status16: 'Scheduled',
      status20: 'Scheduled'
    },
    {
      id: 'med-2',
      name: 'Ceftriaxone',
      dose: '1g in 100ml NS',
      route: 'IV Infusion',
      freq: 'BD (12hrly)',
      status08: 'Given (RN Priya 08:15)',
      status12: '-',
      status16: 'Due Now',
      status20: '-'
    },
    {
      id: 'med-3',
      name: 'Pantoprazole',
      dose: '40mg',
      route: 'IV Bolus',
      freq: 'OD (Morning)',
      status08: 'Given (RN Priya 07:50)',
      status12: '-',
      status16: '-',
      status20: '-'
    },
    {
      id: 'med-4',
      name: 'Ondansetron',
      dose: '4mg',
      route: 'IV Push',
      freq: 'TDS PRN',
      status08: '-',
      status12: 'Scheduled',
      status16: '-',
      status20: 'Scheduled'
    }
  ]);

  const handleAdministerDueMed = (medId: string) => {
    setMedsList(prev => prev.map(m => 
      m.id === medId ? { ...m, status16: 'Given (RN Priya Just Now)' } : m
    ));
    setAdminSuccess(medId);
    setTimeout(() => setAdminSuccess(null), 3000);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Pill className="w-5 h-5 text-teal-600" />
            Medication Administration Record (MAR)
          </h2>
          <p className="text-xs text-slate-500">
            5 Rights of Medication Administration: Right Patient, Drug, Dose, Route, Time
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs font-bold">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Allergies: {patient.allergies.length > 0 ? patient.allergies.join(', ') : 'None'}
          </Badge>
        </div>
      </div>

      {adminSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Medication safely verified &amp; administered. Electronic MAR updated!</span>
        </div>
      )}

      {/* MAR List - Tablet Friendly (zero horizontal scroll) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex justify-between items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Today's Scheduled Dosages
          </span>
          <span className="text-[11px] text-slate-500">Current Shift: Morning / Afternoon</span>
        </div>

        <div className="divide-y divide-slate-100">
          {medsList.map((med) => (
            <div key={med.id} className="p-3.5 hover:bg-slate-50/60 transition-colors space-y-2.5">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <p className="font-bold text-slate-900 text-sm">{med.name} <span className="text-xs font-semibold text-teal-700">({med.dose})</span></p>
                </div>
                <div className="text-right text-[11px]">
                  <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {med.route} • {med.freq}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {/* 08:00 Slot */}
                <div className="bg-slate-50/80 border border-slate-100 rounded-lg p-2 flex flex-col items-center justify-center gap-1">
                  <span className="text-[10px] font-bold text-slate-400">08:00</span>
                  {med.status08.startsWith('Given') ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <Check className="w-3 h-3" /> Given
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px]">{med.status08}</span>
                  )}
                </div>

                {/* 12:00 Slot */}
                <div className="bg-slate-50/80 border border-slate-100 rounded-lg p-2 flex flex-col items-center justify-center gap-1">
                  <span className="text-[10px] font-bold text-slate-400">12:00</span>
                  {med.status12 === 'Scheduled' ? (
                    <span className="inline-flex items-center text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                      Scheduled
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px]">{med.status12}</span>
                  )}
                </div>

                {/* 16:00 Slot */}
                <div className="bg-slate-50/80 border border-slate-100 rounded-lg p-2 flex flex-col items-center justify-center gap-1">
                  <span className="text-[10px] font-bold text-slate-400">16:00</span>
                  {med.status16 === 'Due Now' ? (
                    <Button
                      size="sm"
                      onClick={() => handleAdministerDueMed(med.id)}
                      className="h-6 text-[10px] bg-blue-600 hover:bg-blue-700 text-white font-bold px-2 shadow-2xs animate-pulse"
                    >
                      Due • Administer
                    </Button>
                  ) : med.status16.startsWith('Given') ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <Check className="w-3 h-3" /> Given
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px]">{med.status16}</span>
                  )}
                </div>

                {/* 20:00 Slot */}
                <div className="bg-slate-50/80 border border-slate-100 rounded-lg p-2 flex flex-col items-center justify-center gap-1">
                  <span className="text-[10px] font-bold text-slate-400">20:00</span>
                  {med.status20 === 'Scheduled' ? (
                    <span className="inline-flex items-center text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                      Scheduled
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px]">{med.status20}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
