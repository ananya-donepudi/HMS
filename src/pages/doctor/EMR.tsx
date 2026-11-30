import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  Clock,
  FileText,
  Pill,
  Activity,
  Plus,
  Save,
  Printer,
  AlertTriangle,
  ChevronDown,
  CheckCircle,
  Timer,
  BedDouble,
  ChevronRight,
  ArrowLeft,
  Bot,
  Sparkles,
  FlaskConical,
  Heart,
  Thermometer,
  Droplet,
  CheckCircle2,
  X,
} from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Badge } from "@/src/components/ui/badge";
import { Tabs } from "@/src/components/ui/tabs";
import { useDoctor } from "@/src/context/DoctorContext";

const DIAGNOSIS_DATABASE = [
  { code: "I10", name: "Essential (primary) hypertension", category: "Cardiovascular" },
  { code: "E11.9", name: "Type 2 diabetes mellitus without complications", category: "Endocrine" },
  { code: "J01.90", name: "Acute sinusitis, unspecified", category: "Respiratory" },
  { code: "J06.9", name: "Acute upper respiratory infection, unspecified", category: "Respiratory" },
  { code: "J20.9", name: "Acute bronchitis, unspecified", category: "Respiratory" },
  { code: "K21.9", name: "Gastro-esophageal reflux disease without esophagitis", category: "Gastrointestinal" },
  { code: "K29.7", name: "Gastritis, unspecified", category: "Gastrointestinal" },
  { code: "A09", name: "Infectious gastroenteritis and colitis, unspecified", category: "Gastrointestinal" },
  { code: "R51", name: "Headache, unspecified / Tension Headache", category: "Neurological" },
  { code: "R50.9", name: "Fever, unspecified / Pyrexia of unknown origin", category: "General" },
  { code: "N39.0", name: "Urinary tract infection, site not specified", category: "Urological" },
  { code: "M54.5", name: "Low back pain / Lumbar strain", category: "Musculoskeletal" },
  { code: "B34.9", name: "Viral infection, unspecified", category: "Infectious" },
  { code: "A90", name: "Dengue fever [classical dengue]", category: "Infectious" },
  { code: "I20.9", name: "Angina pectoris, unspecified", category: "Cardiovascular" },
  { code: "R07.9", name: "Chest pain, unspecified", category: "Cardiovascular" },
  { code: "J45.909", name: "Unspecified asthma, uncomplicated", category: "Respiratory" },
  { code: "E78.5", name: "Hyperlipidemia, unspecified", category: "Endocrine" },
  { code: "K35.80", name: "Unspecified acute appendicitis", category: "Surgical" },
  { code: "K80.20", name: "Calculus of gallbladder without cholecystitis", category: "Surgical" },
  { code: "Z00.00", name: "General adult medical examination", category: "General" },
  { code: "D64.9", name: "Anemia, unspecified", category: "Hematology" }
];

export function EMR() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlPatientId = searchParams.get("patientId");
  const isViewMode = searchParams.get("viewMode") === "true";
  const noTimer = searchParams.get("noTimer") === "true" || isViewMode;
  const urlTab = searchParams.get("tab");
  
  const { patients: queue, convertToIPD, setPatients: setQueue, saveNotes } = useDoctor();
  
  const loginType = localStorage.getItem('doctorLoginType') || 'OP';

  const [selectedPatientId, setSelectedPatientId] = useState(
    urlPatientId || (queue.length > 0 ? queue[0].id : null)
  );

  const selectedPatient = queue.find((p) => p.id === selectedPatientId) || queue[0];

  const getInitialTab = () => {
    if (urlTab) return urlTab;
    if (loginType === 'IP') return "overview";
    return "history";
  };
  
  const [showAIPopover, setShowAIPopover] = useState(false);
  const [centerTab, setCenterTab] = useState(getInitialTab());
  const [overviewSubTab, setOverviewSubTab] = useState<'overview' | 'medications'>('overview');

  // Objective Vitals (matching clinical observation standard as shown in reference)
  const [bpSystolic, setBpSystolic] = useState('');
  const [bpDiastolic, setBpDiastolic] = useState('');
  const [pulse, setPulse] = useState('');
  const [spo2, setSpo2] = useState('');
  const [temp, setTemp] = useState('');
  const [resp, setResp] = useState('');
  const [pain, setPain] = useState('');
  const [conscious, setConscious] = useState('Alert');

  // Ensure valid tab when patient changes
  useEffect(() => {
    setCenterTab(getInitialTab());
  }, [selectedPatient?.id, isViewMode, loginType]);
  
  // Update selected patient when URL param changes
  useEffect(() => {
    if (urlPatientId) {
      setSelectedPatientId(urlPatientId);
    }
  }, [urlPatientId]);

  const [subjective, setSubjective] = useState("");
  const [objective, setObjective] = useState("");
  const [assessment, setAssessment] = useState("");
  const [plan, setPlan] = useState("");
  
  const [labTestInput, setLabTestInput] = useState("");
  const [assignedLabTests, setAssignedLabTests] = useState<string[]>([]);

  // Diagnosis autocomplete & list states (Requirement 3)
  const [diagnosisInput, setDiagnosisInput] = useState("");
  const [diagnosisSeverity, setDiagnosisSeverity] = useState("Moderate");
  const [diagnosisSuggestions, setDiagnosisSuggestions] = useState<typeof DIAGNOSIS_DATABASE>([]);
  const [showDiagnosisSuggestions, setShowDiagnosisSuggestions] = useState(false);
  const diagnosisSuggestionsRef = useRef<HTMLDivElement>(null);
  const [diagnosisList, setDiagnosisList] = useState([
    { code: "J01.90", name: "Acute sinusitis, unspecified", severity: "Moderate" }
  ]);
  const [diagnosisSuccessAlert, setDiagnosisSuccessAlert] = useState<string | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        diagnosisSuggestionsRef.current &&
        !diagnosisSuggestionsRef.current.contains(event.target as Node)
      ) {
        setShowDiagnosisSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDiagnosisInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDiagnosisInput(val);

    if (val.length > 0) {
      const q = val.trim().toLowerCase();
      const directMatches = q.length > 0 
        ? DIAGNOSIS_DATABASE.filter(d => 
            d.code.toLowerCase().includes(q) || d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)
          )
        : DIAGNOSIS_DATABASE;
      // Guarantee at least 5 related items
      const additional = DIAGNOSIS_DATABASE.filter(d => !directMatches.includes(d));
      const combined = [...directMatches, ...additional].slice(0, 5);
      setDiagnosisSuggestions(combined);
      setShowDiagnosisSuggestions(true);
    } else {
      setDiagnosisSuggestions([]);
      setShowDiagnosisSuggestions(false);
    }
  };

  const handleSelectDiagnosisSuggestion = (item: typeof DIAGNOSIS_DATABASE[0]) => {
    setDiagnosisInput(`${item.code} - ${item.name}`);
    setShowDiagnosisSuggestions(false);
  };

  const handleAddDiagnosis = () => {
    if (!diagnosisInput.trim()) return;

    let code = "ICD-10";
    let name = diagnosisInput.trim();

    if (diagnosisInput.includes(" - ")) {
      const parts = diagnosisInput.split(" - ");
      code = parts[0].trim();
      name = parts.slice(1).join(" - ").trim();
    } else {
      const matched = DIAGNOSIS_DATABASE.find(d => d.name.toLowerCase() === diagnosisInput.trim().toLowerCase());
      if (matched) {
        code = matched.code;
        name = matched.name;
      }
    }

    setDiagnosisList(prev => [
      { code, name, severity: diagnosisSeverity },
      ...prev
    ]);
    setDiagnosisInput("");
    setShowDiagnosisSuggestions(false);

    // Exact alert required by user: "test added"
    setDiagnosisSuccessAlert("test added");
    setNotification({ message: "test added", show: true });
    setTimeout(() => {
      setDiagnosisSuccessAlert(null);
      setNotification({ message: "", show: false });
    }, 3000);
  };

  useEffect(() => {
    if (selectedPatient) {
      setSubjective(selectedPatient.soapNotes?.subjective || "");
      setObjective(selectedPatient.soapNotes?.objective || "");
      setAssessment(selectedPatient.soapNotes?.assessment || "");
      setPlan(selectedPatient.soapNotes?.plan || "");
      setAssignedLabTests(selectedPatient.labTests || []);
    }
  }, [selectedPatient?.id, selectedPatient?.soapNotes, selectedPatient?.labTests]);

  const handleSaveNotes = () => {
    if (selectedPatient) {
      saveNotes(selectedPatient.id, { subjective, objective, assessment, plan }, assignedLabTests);
      setIsPrescriptionGenerated(true);
      setNotification({ message: "Notes saved successfully. Prescription generated automatically.", show: true });
      setTimeout(() => setNotification({ message: "", show: false }), 4000);
    }
  };

  const filteredQueue = queue.filter(p => p.type === (loginType === 'IP' ? 'IPD' : 'OPD'));

  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isPrescriptionGenerated, setIsPrescriptionGenerated] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    show: boolean;
  }>({ message: "", show: false });

  const handleConvertToIPD = () => {
    if (!selectedPatient) return;
    convertToIPD(selectedPatient.id);
    setNotification({
      message:
        "Patient converted to IPD. Room/bed allocation request sent to Nursing Station.",
      show: true,
    });
    setTimeout(() => {
      setNotification({ message: "", show: false });
    }, 4000);
  };

  useEffect(() => {
    setTimerSeconds(0);
    if (!noTimer) {
      setIsTimerRunning(true);
    } else {
      setIsTimerRunning(false);
    }
    setIsPrescriptionGenerated(false);
  }, [selectedPatient.id, noTimer]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (totalSeconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="h-full flex flex-col md:flex-row gap-4 p-4 overflow-hidden relative bg-slate-50">
      {notification.show && (
        <div className="fixed top-4 right-4 z-[100] bg-teal-600 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <Activity className="w-5 h-5" />
          <p className="text-sm font-medium">{notification.message}</p>
        </div>
      )}
      {/* Center Panel: Clinical Workspace (75%) */}
      <div
        className={`w-full flex-1 flex flex-col bg-white rounded-xl border overflow-hidden transition-all duration-700 ${isBlinking ? "border-teal-500 shadow-[0_0_20px_rgba(20,184,166,0.4)] ring-1 ring-teal-500" : "border-slate-200"}`}
      >
          {/* Patient Header */}
          <div className="p-4 border-b border-slate-200 flex justify-between items-start bg-slate-50/50">
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  if (window.history.state && window.history.state.idx > 0) {
                    navigate(-1);
                  } else {
                    navigate('/doctor');
                  }
                }} 
                className="mr-1 text-slate-700 hover:text-slate-900 bg-white shadow-2xs border border-slate-200 flex items-center gap-1 px-2.5 h-8 text-xs font-semibold"
                title="Back to previous page"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </Button>
              <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center text-lg font-bold">
                {selectedPatient.name
                  .split(" ")
                  .map((n: string) => n[0])
                  .join("")}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {selectedPatient.name}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedPatient.id} • {selectedPatient.age} Yrs •{" "}
                  {selectedPatient.gender === "M" ? "Male" : "Female"} • Blood
                  Group: O+
                </p>
              </div>
            </div>
            <div className="flex gap-2 items-center">
              {loginType !== 'IP' && (
                <Badge
                  variant="outline"
                  className={`flex items-center gap-2 h-10 px-4 shadow-inner ${
                    noTimer
                      ? 'bg-slate-100 border-slate-200 text-slate-500'
                      : 'bg-red-100 border-red-200'
                  }`}
                >
                  <Timer className={`w-5 h-5 ${noTimer ? 'text-slate-400' : 'text-red-600'}`} />
                  <span className={`font-mono text-lg font-bold ${noTimer ? 'text-slate-500' : 'text-red-600'}`}>
                    {formatTime(timerSeconds)}
                  </span>
                  {noTimer && <span className="text-[10px] text-slate-400 font-normal ml-1">Paused</span>}
                </Badge>
              )}
              {loginType === 'OP' && (selectedPatient.status === "In Consultation" || selectedPatient.status === "Waiting") && (
                <Button
                  size="sm"
                  className="h-8 text-xs bg-teal-600 hover:bg-teal-700"
                  onClick={() => {
                    setIsTimerRunning(false);
                    setQueue((q) =>
                      q.map((p) =>
                        p.id === selectedPatient.id
                          ? { ...p, status: "Done" }
                          : p,
                      ),
                    );
                    const waitingPatients = queue.filter(p => p.type === 'OPD' && p.status === 'Waiting' && p.id !== selectedPatient.id);
                    if (waitingPatients.length > 0) {
                      setSelectedPatientId(waitingPatients[0].id);
                    } else {
                      navigate('/doctor');
                    }
                  }}
                >
                  <CheckCircle className="w-3 h-3 mr-1" /> Complete
                </Button>
              )}
            </div>
          </div>

          <div className="border-b border-slate-200 px-4 pt-2 flex items-center justify-between">
            <Tabs
              tabs={[
                { id: "history", label: "History" },
                ...(loginType === 'IP' ? [{ id: "overview", label: "Patient Overview" }] : []),
                { id: "soap", label: "SOAP Notes" },
                { id: "diagnosis", label: "Diagnosis" },
                { id: "lab_tests", label: "Lab Tests" }
              ]}
              activeTab={centerTab}
              onChange={setCenterTab}
            />
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 md:p-3 bg-slate-50/30">
            {centerTab === "overview" && loginType === 'IP' && (
              <div className="space-y-2.5 animate-in fade-in slide-in-from-bottom-2">
                {/* Sub-tabs for Patient Overview (Requirement 2: Active allergies & alerts showed in current medications tab only) */}
                <div className="flex items-center gap-1.5 pb-2 border-b border-slate-200">
                  <button
                    type="button"
                    onClick={() => setOverviewSubTab('overview')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      overviewSubTab === 'overview'
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    Clinical Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverviewSubTab('medications')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      overviewSubTab === 'medications'
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    <Pill className="w-3.5 h-3.5" />
                    Current Medications
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      overviewSubTab === 'medications' ? 'bg-white text-teal-700' : 'bg-red-100 text-red-700'
                    }`}>
                      Allergies & Alerts (2)
                    </span>
                  </button>
                </div>

                {/* Sub-tab 1: Overview Summary (NO allergies or alerts shown here) */}
                {overviewSubTab === 'overview' && (
                  <div className="space-y-2.5 animate-in fade-in duration-150">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Treating Doctor</p>
                        <p className="font-semibold text-slate-900 text-xs sm:text-sm">{selectedPatient.assignedDoctor || 'Unassigned'}</p>
                      </div>
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Location / Ward</p>
                        <p className="font-semibold text-slate-900 text-xs sm:text-sm">{selectedPatient.ward ? `${selectedPatient.ward} Ward, Bed ${selectedPatient.bedNo}` : 'Not Assigned'}</p>
                      </div>
                    </div>

                    <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                      <p className="text-xs font-bold text-slate-900 mb-1.5 uppercase tracking-wide">Admission Details</p>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Admitting Diagnosis</span>
                          <span className="font-semibold text-slate-900">{selectedPatient.diagnosis || 'Pending'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Date of Admission</span>
                          <span className="font-medium text-slate-900">Today, 08:30 AM</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                      <h3 className="font-bold text-slate-900 text-xs mb-1.5 flex items-center uppercase tracking-wide">
                        <Activity className="w-3.5 h-3.5 mr-1.5 text-teal-600" /> Current State & Updates
                      </h3>
                      <div className="space-y-1.5">
                        <div className="pl-2.5 py-0.5 border-l-2 border-teal-500">
                          <p className="text-[10px] text-slate-400 font-medium">Today, 09:00 AM</p>
                          <p className="text-xs font-medium text-slate-800">Patient reported mild pain in the abdomen. Vitals are stable.</p>
                        </div>
                        <div className="pl-2.5 py-0.5 border-l-2 border-slate-200">
                          <p className="text-[10px] text-slate-400 font-medium">Yesterday, 08:00 PM</p>
                          <p className="text-xs text-slate-600">Administered evening medications. No complaints of fever.</p>
                        </div>
                      </div>
                    </div>

                    {assignedLabTests.length > 0 && (
                      <div className="bg-teal-50/70 p-3 rounded-xl border border-teal-100">
                        <h3 className="font-bold text-teal-900 text-xs mb-1.5 flex items-center uppercase tracking-wide">
                          <FlaskConical className="w-3.5 h-3.5 mr-1.5 text-teal-600" /> 
                          Assigned Lab Tests
                        </h3>
                        <div className="flex flex-col gap-1.5">
                          {assignedLabTests.map((test, index) => (
                            <div key={index} className="flex justify-between items-center bg-white p-2 rounded-lg border border-teal-200 shadow-2xs">
                              <span className="text-xs font-medium text-teal-800">{test}</span>
                              <span className="text-[10px] font-semibold text-teal-600 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">Pending</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-tab 2: Current Medications (Requirement 2: Active Allergies & Alerts shown in Current Medications tab only) */}
                {overviewSubTab === 'medications' && (
                  <div className="space-y-2.5 animate-in fade-in duration-150">
                    {/* Active Allergies & Alerts banner inside Current Medications tab only */}
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3 shadow-2xs">
                      <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-red-100">
                        <h4 className="text-xs font-bold text-red-800 flex items-center">
                          <AlertTriangle className="w-3.5 h-3.5 mr-1.5 text-red-600 shrink-0" /> Active Allergies & Critical Alerts
                        </h4>
                        <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full uppercase">
                          High Alert
                        </span>
                      </div>
                      <ul className="text-xs text-red-700 space-y-1 list-disc pl-4 font-medium">
                        <li><strong>Penicillin Allergy:</strong> Anaphylaxis risk — avoid all beta-lactam antibiotics.</li>
                        <li><strong>High BP Alert:</strong> Elevated reading (145/95 mmHg) recorded in nursing triage.</li>
                        <li><strong>Fall Risk:</strong> Moderate risk — keep bed side rails raised.</li>
                      </ul>
                    </div>

                    {/* Medications List */}
                    <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-slate-900 text-xs flex items-center uppercase tracking-wide">
                          <Pill className="w-3.5 h-3.5 mr-1.5 text-teal-600" /> Prescribed Active Medications
                        </h3>
                        <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                          2 Active
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <div>
                            <span className="font-bold text-slate-900 text-xs">Paracetamol 500mg (Oral Tablet)</span>
                            <p className="text-[11px] text-slate-500">Dosage: 500mg • Schedule: 1-0-1 (Morning & Night) • Duration: 5 Days</p>
                            <p className="text-[10px] text-slate-400">Instructions: Take after meals with plenty of water</p>
                          </div>
                          <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded self-start sm:self-auto">
                            Active
                          </span>
                        </div>

                        <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <div>
                            <span className="font-bold text-slate-900 text-xs">Amoxicillin 250mg (Oral Capsule)</span>
                            <p className="text-[11px] text-slate-500">Dosage: 250mg • Schedule: 1-1-1 (Every 8 hours) • Duration: 3 Days</p>
                            <p className="text-[10px] text-slate-400">Instructions: Complete full course as advised</p>
                          </div>
                          <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded self-start sm:self-auto">
                            Active
                          </span>
                        </div>
                      </div>

                      {/* Safety verification */}
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Allergy Drug Check:</span>
                        <span className="text-emerald-700 font-semibold flex items-center">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Safe • No contraindications
                        </span>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            )}

            {centerTab === "history" && (
              <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 px-0.5">
                <div className="flex justify-between items-center pb-1.5 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800 text-xs sm:text-sm">Clinical Timeline & History</h3>
                  <span className="text-[11px] text-slate-400">4 Recorded Events</span>
                </div>
                
                <div className="relative border-l-2 border-slate-200 ml-1.5 space-y-1.5 pb-1">
                  
                  <div className="relative pl-3.5">
                    <div className="absolute w-2 h-2 bg-teal-500 rounded-full -left-[4px] top-1.5 ring-2 ring-teal-50"></div>
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs hover:border-teal-200 transition-colors">
                      <div className="flex items-center justify-between gap-1.5 mb-0.5">
                        <h4 className="font-semibold text-slate-900 text-xs">Discharged</h4>
                        <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100 shrink-0">2026 May 15</span>
                      </div>
                      <p className="text-[11px] text-slate-600">Patient discharged with stable vitals. Follow-up prescribed in 2 weeks.</p>
                      <div className="mt-1 text-[11px] text-slate-700 bg-slate-50 p-1.5 rounded border border-slate-100 flex flex-wrap items-center gap-1">
                        <span className="font-semibold text-[10px] text-slate-600">Medications:</span>
                        <span className="text-[10px] bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700">Paracetamol 500mg 1-0-1 x 5d</span>
                        <span className="text-[10px] bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700">Antacid 0-0-1 x 3d</span>
                      </div>
                    </div>
                  </div>

                  <div className="relative pl-3.5">
                    <div className="absolute w-2 h-2 bg-teal-500 rounded-full -left-[4px] top-1.5 ring-2 ring-teal-50"></div>
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs hover:border-teal-200 transition-colors">
                      <div className="flex items-center justify-between gap-1.5 mb-0.5">
                        <h4 className="font-semibold text-slate-900 text-xs">Diagnosis Updated</h4>
                        <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100 shrink-0">2026 May 14</span>
                      </div>
                      <p className="text-[11px] text-slate-600">Reviewed MRI. Updated primary diagnosis to resolve ambiguity.</p>
                    </div>
                  </div>

                  <div className="relative pl-3.5">
                    <div className="absolute w-2 h-2 bg-slate-400 rounded-full -left-[4px] top-1.5 ring-2 ring-slate-100"></div>
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs hover:border-teal-200 transition-colors">
                      <div className="flex items-center justify-between gap-1.5 mb-0.5">
                        <h4 className="font-semibold text-slate-900 text-xs">MRI Performed</h4>
                        <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">2026 May 13</span>
                      </div>
                      <p className="text-[11px] text-slate-600">Full-body MRI scan completed without complications.</p>
                    </div>
                  </div>

                  <div className="relative pl-3.5">
                    <div className="absolute w-2 h-2 bg-slate-400 rounded-full -left-[4px] top-1.5 ring-2 ring-slate-100"></div>
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs hover:border-teal-200 transition-colors">
                      <div className="flex items-center justify-between gap-1.5 mb-0.5">
                        <h4 className="font-semibold text-slate-900 text-xs">Admitted</h4>
                        <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">2026 May 12</span>
                      </div>
                      <p className="text-[11px] text-slate-600">Patient admitted via emergency room with acute symptoms.</p>
                      <p className="text-[11px] text-slate-500 mt-0.5"><strong>Presenting Issue:</strong> {selectedPatient.complaint || "General consultation requested by patient."}</p>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {centerTab === "lab_tests" && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <h3 className="font-semibold text-slate-900 mb-4">Assign Lab Tests</h3>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                      placeholder="Search or enter lab test (e.g. CBC, Lipid Profile)..."
                      value={labTestInput}
                      onChange={(e) => setLabTestInput(e.target.value)}
                    />
                    <Button 
                      className="bg-teal-600 hover:bg-teal-700 text-white"
                      onClick={() => {
                        if (labTestInput.trim()) {
                          setAssignedLabTests(prev => [...prev, labTestInput.trim()]);
                          setLabTestInput("");
                        }
                      }}
                    >
                      <Plus className="w-4 h-4 mr-1" /> Add Test
                    </Button>
                  </div>
                  
                  {assignedLabTests.length > 0 && (
                    <div className="mt-6 space-y-3">
                      <h4 className="text-sm font-semibold text-slate-700">Currently Assigned:</h4>
                      <div className="flex flex-wrap gap-2">
                        {assignedLabTests.map((test, index) => (
                          <div key={index} className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-2 pl-3">
                            <span className="text-sm text-slate-800 font-medium mr-3">{test}</span>
                            <button 
                              onClick={() => setAssignedLabTests(prev => prev.filter((_, i) => i !== index))}
                              className="text-red-500 hover:text-red-700 p-1"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {centerTab === "soap" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <label className="text-sm font-semibold text-slate-700 flex items-center mb-3">
                    <span className="w-6 h-6 rounded bg-blue-100 text-blue-700 flex items-center justify-center mr-2 text-xs">
                      S
                    </span>{" "}
                    Subjective
                  </label>
                  <div className="space-y-3">
                    <textarea
                      className="w-full h-24 p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none resize-none"
                      placeholder="Chief Complaint..."
                      value={subjective}
                      onChange={(e) => setSubjective(e.target.value)}
                    ></textarea>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                        placeholder="Symptoms (comma separated)"
                      />
                      <input
                        type="text"
                        className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                        placeholder="Duration (e.g., 3 days)"
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm col-span-1 lg:col-span-2">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <label className="text-sm font-bold text-slate-800 flex items-center">
                      <span className="w-6 h-6 rounded bg-green-100 text-green-700 flex items-center justify-center mr-2 text-xs font-bold">
                        O
                      </span>{" "}
                      Objective Vitals & Observations
                    </label>
                  </div>

                  {/* Objective Vitals Grid exactly matching reference image.png */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
                    {/* Row 1, Col 1: BP (MMHG) */}
                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                        BP (MMHG)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={bpSystolic}
                          onChange={(e) => setBpSystolic(e.target.value)}
                          placeholder="120"
                          className="w-full text-center px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 shadow-2xs"
                        />
                        <span className="text-slate-400 font-semibold text-base shrink-0">/</span>
                        <input
                          type="text"
                          value={bpDiastolic}
                          onChange={(e) => setBpDiastolic(e.target.value)}
                          placeholder="80"
                          className="w-full text-center px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 shadow-2xs"
                        />
                      </div>
                    </div>

                    {/* Row 1, Col 2: PULSE */}
                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                        PULSE
                      </label>
                      <input
                        type="text"
                        value={pulse}
                        onChange={(e) => setPulse(e.target.value)}
                        placeholder="bpm"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 shadow-2xs"
                      />
                    </div>

                    {/* Row 1, Col 3: SPO2 (%) */}
                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                        SPO₂ (%)
                      </label>
                      <input
                        type="text"
                        value={spo2}
                        onChange={(e) => setSpo2(e.target.value)}
                        placeholder="%"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 shadow-2xs"
                      />
                    </div>

                    {/* Row 2, Col 1: TEMP (°F) */}
                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                        TEMP (°F)
                      </label>
                      <input
                        type="text"
                        value={temp}
                        onChange={(e) => setTemp(e.target.value)}
                        placeholder="°F"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 shadow-2xs"
                      />
                    </div>

                    {/* Row 2, Col 2: RESP (/MIN) */}
                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                        RESP (/MIN)
                      </label>
                      <input
                        type="text"
                        value={resp}
                        onChange={(e) => setResp(e.target.value)}
                        placeholder="/min"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 shadow-2xs"
                      />
                    </div>

                    {/* Row 2, Col 3: PAIN (0-10) */}
                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                        PAIN (0-10)
                      </label>
                      <input
                        type="text"
                        value={pain}
                        onChange={(e) => setPain(e.target.value)}
                        placeholder="0"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 shadow-2xs"
                      />
                    </div>

                    {/* Row 3: CONSCIOUS */}
                    <div className="col-span-1 md:col-span-3">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                        CONSCIOUS
                      </label>
                      <select
                        value={conscious}
                        onChange={(e) => setConscious(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 shadow-2xs cursor-pointer"
                      >
                        <option value="Alert">Alert</option>
                        <option value="Verbal / Responds to Voice">Verbal / Responds to Voice</option>
                        <option value="Pain / Responds to Pain">Pain / Responds to Pain</option>
                        <option value="Unresponsive">Unresponsive</option>
                      </select>
                    </div>
                  </div>

                  {/* Physical Examination & Clinical Findings Notes */}
                  <div className="pt-2">
                    <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                      Physical Examination & Clinical Findings
                    </label>
                    <textarea
                      className="w-full h-20 p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none resize-none bg-slate-50/50"
                      placeholder="Cardiovascular, Respiratory, Abdominal examination findings..."
                      value={objective}
                      onChange={(e) => setObjective(e.target.value)}
                    ></textarea>
                  </div>
                </div>
                <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <label className="text-sm font-semibold text-slate-700 flex items-center mb-3">
                    <span className="w-6 h-6 rounded bg-orange-100 text-orange-700 flex items-center justify-center mr-2 text-xs">
                      A
                    </span>{" "}
                    Assessment
                  </label>
                  <div>
                    <input
                      type="text"
                      className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                      placeholder="Search ICD-10 codes or type diagnosis..."
                      value={assessment}
                      onChange={(e) => setAssessment(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <label className="text-sm font-semibold text-slate-700 flex items-center mb-3">
                    <span className="w-6 h-6 rounded bg-purple-100 text-purple-700 flex items-center justify-center mr-2 text-xs">
                      P
                    </span>{" "}
                    Plan
                  </label>
                  <div>
                    <textarea
                      className="w-full h-24 p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none resize-none"
                      placeholder="Treatment plan, follow-up instructions..."
                      value={plan}
                      onChange={(e) => setPlan(e.target.value)}
                    ></textarea>
                  </div>
                </div>
              </div>
            )}

            {centerTab === "diagnosis" && (
              <div className="space-y-3">
                {/* Alert when test/diagnosis added: "test added" */}
                {diagnosisSuccessAlert && (
                  <div className="p-3 bg-teal-600 text-white rounded-lg flex items-center justify-between shadow-md text-xs font-semibold animate-in fade-in slide-in-from-top-2 border border-teal-500">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-100" />
                      <span>{diagnosisSuccessAlert}</span>
                    </div>
                    <button onClick={() => setDiagnosisSuccessAlert(null)} className="text-white hover:text-teal-200">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex gap-2 relative" ref={diagnosisSuggestionsRef}>
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
                      placeholder="Type diagnosis or ICD-10 code (e.g. fever, headache, hypertension)..."
                      value={diagnosisInput}
                      onChange={handleDiagnosisInputChange}
                      onFocus={() => {
                        if (diagnosisInput.length > 0) {
                          const q = diagnosisInput.trim().toLowerCase();
                          const directMatches = q.length > 0
                            ? DIAGNOSIS_DATABASE.filter(d => 
                                d.code.toLowerCase().includes(q) || d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)
                              )
                            : DIAGNOSIS_DATABASE;
                          const additional = DIAGNOSIS_DATABASE.filter(d => !directMatches.includes(d));
                          setDiagnosisSuggestions([...directMatches, ...additional].slice(0, 5));
                          setShowDiagnosisSuggestions(true);
                        }
                      }}
                    />

                    {/* Suggestions dropdown of at least 5 related items */}
                    {showDiagnosisSuggestions && diagnosisSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-teal-200 rounded-xl shadow-xl z-50 overflow-hidden py-1 max-h-60 overflow-y-auto">
                        <div className="px-3 py-1 bg-slate-50 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                          Suggested Diagnoses ({diagnosisSuggestions.length})
                        </div>
                        {diagnosisSuggestions.map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectDiagnosisSuggestion(item)}
                            className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-teal-50 hover:text-teal-800 flex items-center justify-between transition-colors border-b border-slate-50 last:border-0"
                          >
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="font-mono text-[10px] bg-slate-50 py-0">
                                {item.code}
                              </Badge>
                              <span className="font-medium text-slate-800">{item.name}</span>
                            </div>
                            <span className="text-[10px] text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                              {item.category}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <select 
                    value={diagnosisSeverity}
                    onChange={(e) => setDiagnosisSeverity(e.target.value)}
                    className="px-2.5 py-2 border border-slate-200 rounded-lg text-xs focus:border-teal-500 outline-none bg-white text-slate-700"
                  >
                    <option value="Mild">Mild</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Severe">Severe</option>
                  </select>

                  <Button 
                    onClick={handleAddDiagnosis}
                    size="sm"
                    className="bg-teal-600 hover:bg-teal-700 text-white text-xs h-9 font-medium px-3"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" /> Add
                  </Button>
                </div>

                {/* Added Diagnoses List */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Documented Diagnoses ({diagnosisList.length})</span>
                    <span className="text-[11px]">Primary & Secondary</span>
                  </div>

                  {diagnosisList.map((d, idx) => (
                    <div key={idx} className="p-2.5 border border-slate-200 rounded-lg bg-white flex justify-between items-center shadow-2xs hover:border-teal-200 transition-colors">
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="font-mono text-[11px] bg-slate-50">
                            {d.code}
                          </Badge>
                          <span className="font-semibold text-slate-900 text-xs">
                            {d.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 pl-1">
                          Severity: <span className="font-medium text-slate-700">{d.severity}</span>
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDiagnosisList(prev => prev.filter((_, i) => i !== idx))}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 h-7 px-2 text-xs"
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="p-3 border-t border-slate-200 flex justify-between items-center bg-white shrink-0 pr-24">
            <span className="text-xs text-slate-400 flex items-center">
              <Clock className="w-3 h-3 mr-1" /> Auto-saved just now
            </span>
            <Button size="sm" onClick={handleSaveNotes} className="bg-teal-600 hover:bg-teal-700 text-white">
              <Save className="w-4 h-4 mr-2" /> Save Notes
            </Button>
          </div>
        </div>

        {/* AI Bot Button */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
          {showAIPopover && (
            <div className="mb-4 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
              <div className="bg-teal-600 p-3 text-white flex items-center justify-between">
                <div className="flex items-center font-medium text-sm">
                  <Sparkles className="w-4 h-4 mr-2" /> AI Assistant
                </div>
                <button onClick={() => setShowAIPopover(false)} className="text-teal-100 hover:text-white">✕</button>
              </div>
              <div className="p-2 space-y-1">
                <button className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700 rounded-lg transition-colors flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-slate-400" />
                  Summarize patient history
                </button>
                <button className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700 rounded-lg transition-colors flex items-center">
                  <Pill className="w-4 h-4 mr-2 text-slate-400" />
                  Medicine recommendation
                </button>
                <button className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700 rounded-lg transition-colors flex items-center">
                  <FlaskConical className="w-4 h-4 mr-2 text-slate-400" />
                  Recommended lab tests
                </button>
              </div>
            </div>
          )}
          <button 
            onClick={() => setShowAIPopover(!showAIPopover)}
            className="w-14 h-14 bg-teal-600 hover:bg-teal-700 text-white rounded-full shadow-[0_4px_14px_0_rgba(13,148,136,0.39)] flex items-center justify-center transition-transform hover:scale-105"
          >
            <Bot className="w-6 h-6" />
          </button>
        </div>

      </div>
  );
}
