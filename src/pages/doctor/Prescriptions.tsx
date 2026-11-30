import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Search, Plus, Trash2, Save, Printer, Send, History, 
  FileSignature, AlertCircle, X, Check, Eye, RotateCcw, 
  ArrowLeft, Lock, Calendar, User, Clock, FileText, CheckCircle2, Sparkles
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Tabs } from '@/src/components/ui/tabs';
import { useDoctor } from '@/src/context/DoctorContext';

const MEDICINE_DATABASE = [
  // A
  "Amoxicillin 500mg", "Azithromycin 500mg", "Atorvastatin 20mg", "Amlodipine 5mg", "Augmentin 625mg",
  // B
  "Bisoprolol 5mg", "Budesonide 200mcg Inhaler", "Baclofen 10mg", "Betamethasone 0.5mg", "Bromhexine 8mg",
  // C
  "Ciprofloxacin 500mg", "Cetirizine 10mg", "Clopidogrel 75mg", "Cefixime 200mg", "Cough Syrup Dextromethorphan",
  // D
  "Doxycycline 100mg", "Diclofenac 50mg", "Domperidone 10mg", "Dexamethasone 4mg", "Duloxetine 30mg",
  // E
  "Erythromycin 250mg", "Enalapril 5mg", "Esomeprazole 40mg", "Etoricoxib 90mg", "Empagliflozin 10mg",
  // F
  "Fluconazole 150mg", "Furosemide 40mg", "Folic Acid 5mg", "Ferrous Ascorbate 100mg", "Fluticasone Nasal Spray",
  // G
  "Glimepiride 2mg", "Gabapentin 300mg", "Gliclazide 80mg", "Gatifloxacin Eye Drops", "Gelusil Antacid Suspension",
  // H
  "Hydrochlorothiazide 25mg", "Hydrocortisone 100mg", "Hyoscine Butylbromide 10mg", "Human Insulin 30/70", "Haloperidol 5mg",
  // I
  "Ibuprofen 400mg", "Ivermectin 12mg", "Iron Sucrose Injection", "Isosorbide Mononitrate 30mg", "Ipratropium Inhaler",
  // J
  "Januvia 100mg", "Jardiance 10mg", "Jalra 50mg", "Joint Care Glucosamine", "Jampress 5mg",
  // K
  "Ketorolac 10mg", "Ketoconazole 200mg", "Klacid 500mg", "K-Cit Oral Solution", "Klonopin 0.5mg",
  // L
  "Levofloxacin 500mg", "Losartan 50mg", "Lisinopril 10mg", "Levothyroxine 50mcg", "Loratadine 10mg",
  // M
  "Metformin 500mg", "Metoprolol 25mg", "Montelukast 10mg", "Metronidazole 400mg", "Methylprednisolone 16mg",
  // N
  "Norfloxacin 400mg", "Naproxen 500mg", "Nebivolol 5mg", "Nitrofurantoin 100mg", "Nifedipine 20mg",
  // O
  "Omeprazole 20mg", "Ofloxacin 200mg", "Ondansetron 4mg", "Olmesartan 20mg", "ORS Oral Rehydration Salts",
  // P
  "Paracetamol 650mg", "Pantoprazole 40mg", "Prednisolone 20mg", "Pregabalin 75mg", "Propranolol 40mg",
  // Q
  "Quetiapine 25mg", "Quinapril 10mg", "Q-Coenzyme 100mg", "Qtern 10mg", "Quick Relief Salbutamol",
  // R
  "Rabeprazole 20mg", "Rosuvastatin 10mg", "Ramipril 5mg", "Ranitidine 150mg", "Rifaximin 400mg",
  // S
  "Salbutamol Inhaler", "Sertraline 50mg", "Spironolactone 25mg", "Sitagliptin 50mg", "Sucralfate Syrup",
  // T
  "Telmisartan 40mg", "Tramadol 50mg", "Torsemide 10mg", "Thyroxine 100mcg", "Tamsulosin 0.4mg",
  // U
  "Ursodeoxycholic Acid 300mg", "Urimax 0.4mg", "Ultracet Tablet", "Urea Cream 10%", "Unasyn 375mg",
  // V
  "Vildagliptin 50mg", "Vitamin D3 60k IU", "Vitamin B Complex", "Valacyclovir 500mg", "Valsartan 80mg",
  // W
  "Warfarin 2mg", "Water for Injection 10ml", "Wound Care Povidone 5%", "Wormicide Albendazole 400mg", "Waxsol Ear Drops",
  // X
  "Xylometazoline Nasal Drops", "Xarelto 10mg", "Xanax 0.25mg", "Xyzal 5mg", "Xylocaine 2% Jelly",
  // Y
  "Yogurt Probiotics", "Yuvafem 10mcg", "Yasmin Oral Contraceptive", "Yellow Fever Vaccine", "Yodoxin 210mg",
  // Z
  "Zinc Sulphate 50mg", "Zolpidem 5mg", "Zantac 150mg", "Zithromax 500mg", "Zyloric 100mg"
];

export interface MedicineItem {
  id: number;
  name: string;
  dosage: string;
  freq: string;
  duration: string;
  route: string;
  instructions: string;
}

export interface PrescriptionRecord {
  id: string;
  date: string;
  doc: string;
  diagnosis?: string;
  doctorNotes?: string;
  medicines: MedicineItem[];
}

const INITIAL_PATIENT_HISTORIES: Record<string, PrescriptionRecord[]> = {
  // Priya Patel (UHID-1002)
  'P-1002': [
    {
      id: 'RX-1002-1',
      date: 'Oct 12, 2026',
      doc: 'Dr. Smith',
      diagnosis: 'Acute Pharyngitis & Mild Fever',
      doctorNotes: 'Avoid cold beverages. Warm water gargling with salt twice daily. Return if fever persists beyond 3 days.',
      medicines: [
        { id: 101, name: 'Paracetamol 650mg', dosage: '650mg', freq: '1-0-1', duration: '5 Days', route: 'Oral', instructions: 'After food' },
        { id: 102, name: 'Amoxicillin 500mg', dosage: '500mg', freq: '1-1-1', duration: '5 Days', route: 'Oral', instructions: 'After food' },
        { id: 103, name: 'Cetirizine 10mg', dosage: '10mg', freq: '0-0-1', duration: '3 Days', route: 'Oral', instructions: 'At bedtime' }
      ]
    },
    {
      id: 'RX-1002-2',
      date: 'Aug 05, 2026',
      doc: 'Dr. Jones',
      diagnosis: 'Dyspepsia / Acid Reflux',
      doctorNotes: 'Eat smaller, frequent meals. Avoid spicy and fried food. Elevate head of bed during sleep.',
      medicines: [
        { id: 104, name: 'Pantoprazole 40mg', dosage: '40mg', freq: '1-0-0', duration: '14 Days', route: 'Oral', instructions: 'Before breakfast' },
        { id: 105, name: 'Gelusil Antacid Suspension', dosage: '10ml', freq: 'SOS', duration: '7 Days', route: 'Oral', instructions: 'After meals when needed' }
      ]
    }
  ],
  // Rahul Sharma (UHID-1001)
  'P-1001': [
    {
      id: 'RX-1001-1',
      date: 'Sep 28, 2026',
      doc: 'Dr. Smith',
      diagnosis: 'Hypertension Stage 1 (Follow-up)',
      doctorNotes: 'Low sodium diet (<2g/day). 30 mins brisk walking daily. Monitor home BP weekly.',
      medicines: [
        { id: 201, name: 'Telmisartan 40mg', dosage: '40mg', freq: '1-0-0', duration: '30 Days', route: 'Oral', instructions: 'Morning after food' },
        { id: 202, name: 'Amlodipine 5mg', dosage: '5mg', freq: '0-0-1', duration: '30 Days', route: 'Oral', instructions: 'At night' }
      ]
    },
    {
      id: 'RX-1001-2',
      date: 'Jun 15, 2026',
      doc: 'Dr. E. Kumar',
      diagnosis: 'Tension Headache',
      doctorNotes: 'Maintain regular sleep schedule. Hydrate well.',
      medicines: [
        { id: 203, name: 'Naproxen 500mg', dosage: '500mg', freq: 'SOS', duration: '5 Days', route: 'Oral', instructions: 'After food with antacid' }
      ]
    }
  ],
  // Amit Kumar (UHID-1003)
  'P-1003': [
    {
      id: 'RX-1003-1',
      date: 'Oct 02, 2026',
      doc: 'Dr. Smith',
      diagnosis: 'Dengue Fever Recovery',
      doctorNotes: 'Strict bed rest. Adequate oral hydration with ORS and coconut water. Repeat platelet count in 48 hours.',
      medicines: [
        { id: 301, name: 'Paracetamol 650mg', dosage: '650mg', freq: '1-1-1', duration: '4 Days', route: 'Oral', instructions: 'Do not take NSAIDs / Ibuprofen' },
        { id: 302, name: 'ORS Oral Rehydration Salts', dosage: '1 Sachet', freq: '1-1-1', duration: '5 Days', route: 'Oral', instructions: 'Dissolve in 1 liter clean water' }
      ]
    }
  ],
  // Sneha Reddy (UHID-1004)
  'P-1004': [
    {
      id: 'RX-1004-1',
      date: 'Sep 10, 2026',
      doc: 'Dr. Smith',
      diagnosis: 'Acute Bronchitis & Cough',
      doctorNotes: 'Steam inhalation twice daily. Drink warm fluids.',
      medicines: [
        { id: 401, name: 'Azithromycin 500mg', dosage: '500mg', freq: '1-0-0', duration: '3 Days', route: 'Oral', instructions: '1 hour before food' },
        { id: 402, name: 'Cough Syrup Dextromethorphan', dosage: '10ml', freq: '1-0-1', duration: '5 Days', route: 'Oral', instructions: 'After food' }
      ]
    }
  ]
};

export function Prescriptions() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlPatientId = searchParams.get('patientId');
  const { patients } = useDoctor();

  const [activeTab, setActiveTab] = useState('builder');
  const [selectedPatientId, setSelectedPatientId] = useState(urlPatientId || 'P-1002');
  
  // Patient-specific histories state
  const [patientHistories, setPatientHistories] = useState<Record<string, PrescriptionRecord[]>>(INITIAL_PATIENT_HISTORIES);

  // Active builder prescription for the selected patient
  const [medicines, setMedicines] = useState<MedicineItem[]>([
    { id: 1, name: 'Paracetamol 500mg', dosage: '500mg', freq: '1-0-1', duration: '5 Days', route: 'Oral', instructions: 'After food' },
    { id: 2, name: 'Amoxicillin 250mg', dosage: '250mg', freq: '1-1-1', duration: '3 Days', route: 'Oral', instructions: 'After food' }
  ]);
  const [doctorNotes, setDoctorNotes] = useState('Drink plenty of water and complete the full course of antibiotics.');

  // Form State
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('1-0-1 (Twice a day)');
  const [durationNum, setDurationNum] = useState('5');
  const [durationUnit, setDurationUnit] = useState('Days');
  const [route, setRoute] = useState('Oral');
  const [instructions, setInstructions] = useState('After food');

  // Suggestions state (5 medicines on 1st letter)
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Alert & Feedback state
  const [emptyAlert, setEmptyAlert] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Non-editable view state for Requirement 1
  const [viewingPrescription, setViewingPrescription] = useState<PrescriptionRecord | null>(null);

  useEffect(() => {
    if (urlPatientId) {
      setSelectedPatientId(urlPatientId);
    }
  }, [urlPatientId]);

  // Click outside to dismiss suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentPatient = patients.find(p => p.id === selectedPatientId) || patients[0];
  const currentHistory = patientHistories[selectedPatientId] || [];

  // Requirement 2: When patient name is changed in the list, a NEW prescription page opens
  // and that particular patient's prescription history should only be shown.
  const handlePatientChange = (newPatientId: string) => {
    setSelectedPatientId(newPatientId);
    // Reset to a new clean prescription page for this patient
    setMedicines([]);
    setDoctorNotes('');
    setEmptyAlert(null);
    setViewingPrescription(null);
    setActiveTab('builder');
    
    const targetPatient = patients.find(p => p.id === newPatientId);
    setToastMessage(`Opened new prescription page for ${targetPatient?.name || 'patient'}.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleMedNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setMedName(val);
    if (emptyAlert) setEmptyAlert(null);

    if (val.trim().length >= 1) {
      const q = val.trim().toLowerCase();
      // Match medicines starting with query first, then containing query, exactly 5 items
      const startsWithMatches = MEDICINE_DATABASE.filter(m => m.toLowerCase().startsWith(q));
      const containsMatches = MEDICINE_DATABASE.filter(m => !m.toLowerCase().startsWith(q) && m.toLowerCase().includes(q));
      const combined = [...startsWithMatches, ...containsMatches].slice(0, 5);
      
      setSuggestions(combined);
      setShowSuggestions(combined.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (suggested: string) => {
    setMedName(suggested);
    setShowSuggestions(false);
    // Auto-extract dosage if present
    const match = suggested.match(/(\d+\s*(?:mg|mcg|g|ml|IU))/i);
    if (match) {
      setDosage(match[0]);
    }
  };

  const handleAddToPrescription = () => {
    if (!medName.trim()) {
      setEmptyAlert('an empty Prescription cannot be saved or added.');
      return;
    }

    setEmptyAlert(null);
    const newMed: MedicineItem = {
      id: Date.now(),
      name: medName.trim(),
      dosage: dosage.trim() || 'Standard Dose',
      freq: frequency.split(' ')[0],
      duration: `${durationNum} ${durationUnit}`,
      route: route,
      instructions: instructions.trim() || 'As directed',
    };

    const updatedMeds = [...medicines, newMed];
    setMedicines(updatedMeds);

    // Reflect directly in this patient's Prescription History
    const todayFormatted = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const newRecord: PrescriptionRecord = {
      id: `RX-${Date.now().toString().slice(-4)}`,
      date: todayFormatted,
      doc: 'Dr. Smith',
      diagnosis: 'Outpatient Consultation',
      doctorNotes: doctorNotes || instructions,
      medicines: updatedMeds
    };

    setPatientHistories(prev => ({
      ...prev,
      [selectedPatientId]: [newRecord, ...(prev[selectedPatientId] || [])]
    }));

    // Reset medicine input fields
    setMedName('');
    setDosage('');
    setInstructions('After food');
  };

  const removeMedicine = (id: number) => {
    setMedicines(medicines.filter(m => m.id !== id));
  };

  // Requirement 1: View button -> non-editable prescription page
  const handleViewPrescription = (record: PrescriptionRecord) => {
    setViewingPrescription(record);
  };

  // Requirement 1: Reuse button -> opens prescription and editable parts are editable
  const handleReusePrescription = (record: PrescriptionRecord) => {
    // Copy the medicines into active builder with new IDs so they are fully editable/deletable
    const editableMedicines = record.medicines.map((m, idx) => ({
      ...m,
      id: Date.now() + idx
    }));
    setMedicines(editableMedicines);
    setDoctorNotes(record.doctorNotes || '');
    setViewingPrescription(null);
    setActiveTab('builder');
    
    setToastMessage(`Prescription from ${record.date} loaded. All items are now editable.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSavePrescription = () => {
    if (medicines.length === 0) {
      setEmptyAlert('an empty Prescription cannot be saved or added.');
      return;
    }

    const todayFormatted = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const newRecord: PrescriptionRecord = {
      id: `RX-${Date.now().toString().slice(-4)}`,
      date: todayFormatted,
      doc: 'Dr. Smith',
      diagnosis: 'Consultation Complete',
      doctorNotes: doctorNotes,
      medicines: [...medicines]
    };

    setPatientHistories(prev => ({
      ...prev,
      [selectedPatientId]: [newRecord, ...(prev[selectedPatientId] || [])]
    }));

    setToastMessage(`Prescription saved to ${currentPatient?.name}'s history successfully.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className="h-full flex flex-col p-4 overflow-hidden relative">
      {/* Toast Notice */}
      {toastMessage && (
        <div className="absolute top-5 right-5 z-50 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Teal Alert Banner when empty Prescription attempted */}
      {emptyAlert && (
        <div className="mb-3 bg-teal-600 text-white px-4 py-3 rounded-xl shadow-md flex items-center justify-between border border-teal-500 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-teal-100 shrink-0" />
            <span className="text-sm font-semibold tracking-wide">
              {emptyAlert}
            </span>
          </div>
          <button 
            onClick={() => setEmptyAlert(null)}
            className="text-white hover:bg-teal-700/60 p-1 rounded-md transition-colors"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Non-Editable Prescription View Page / Modal (Requirement 1) */}
      {viewingPrescription && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95">
            {/* Read-Only Top Status Banner */}
            <div className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-semibold tracking-wide uppercase text-amber-300">
                  Read-Only Record (Non-Editable)
                </span>
                <span className="text-xs text-slate-400">• {viewingPrescription.id}</span>
              </div>
              <button 
                onClick={() => setViewingPrescription(null)}
                className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Non-Editable Prescription Document */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
                {/* Hospital Header */}
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">City Hospital Medical Center</h2>
                    <p className="text-xs text-slate-500">123 Health Avenue, Medical District • Tel: +91 80 2345 6789</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-100">
                      Prescription Slip
                    </span>
                    <p className="text-xs text-slate-400 mt-1">Date: {viewingPrescription.date}</p>
                  </div>
                </div>

                {/* Patient & Doctor Meta */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-50 rounded-lg text-xs border border-slate-100">
                  <div>
                    <span className="text-slate-400 block font-medium">Patient</span>
                    <span className="font-bold text-slate-800 text-sm">{currentPatient?.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">UHID</span>
                    <span className="font-mono text-slate-700">{currentPatient?.uhid || currentPatient?.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Age / Gender</span>
                    <span className="text-slate-700">{currentPatient?.age}y / {currentPatient?.gender === 'M' ? 'Male' : 'Female'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Consulting Doctor</span>
                    <span className="font-semibold text-slate-800">{viewingPrescription.doc}</span>
                  </div>
                </div>

                {/* Diagnosis if available */}
                {viewingPrescription.diagnosis && (
                  <div className="text-xs">
                    <span className="font-bold text-slate-700">Diagnosis: </span>
                    <span className="text-slate-600">{viewingPrescription.diagnosis}</span>
                  </div>
                )}

                {/* Medicines List - Non-Editable Table */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl font-serif font-bold text-slate-900">Rx</span>
                    <span className="text-xs text-slate-400">Prescribed Medications</span>
                  </div>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                        <tr>
                          <th className="p-2.5">#</th>
                          <th className="p-2.5">Medicine Name</th>
                          <th className="p-2.5">Dosage</th>
                          <th className="p-2.5">Frequency</th>
                          <th className="p-2.5">Duration</th>
                          <th className="p-2.5">Route</th>
                          <th className="p-2.5">Instructions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {viewingPrescription.medicines.map((m, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="p-2.5 text-slate-400">{idx + 1}</td>
                            <td className="p-2.5 font-bold text-slate-900">{m.name}</td>
                            <td className="p-2.5 font-medium text-slate-700">{m.dosage}</td>
                            <td className="p-2.5 text-slate-600">{m.freq}</td>
                            <td className="p-2.5 text-slate-600">{m.duration}</td>
                            <td className="p-2.5 text-slate-600">{m.route}</td>
                            <td className="p-2.5 text-slate-500 italic">"{m.instructions}"</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Doctor's Advice / Notes - Non-Editable */}
                <div className="p-3.5 bg-amber-50/60 border border-amber-200/80 rounded-lg">
                  <span className="text-xs font-bold text-amber-900 block mb-1">Doctor's Notes & Advice:</span>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    {viewingPrescription.doctorNotes || 'No specific diet or activity restrictions recorded.'}
                  </p>
                </div>

                {/* Digital Signature / Seal */}
                <div className="flex justify-between items-end pt-4 border-t border-slate-100 text-xs text-slate-400">
                  <div>
                    <span>System Generated Electronic Prescription</span>
                    <p className="text-[10px] text-slate-300">MedCore HMS • Verified Record</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-800 font-serif italic text-sm">{viewingPrescription.doc}</p>
                    <p className="text-[11px] text-slate-500">Authorized Medical Practitioner</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Modal Actions */}
            <div className="p-4 bg-white border-t border-slate-200 flex justify-between items-center">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setViewingPrescription(null)}
              >
                Close
              </Button>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => window.print()}
                >
                  <Printer className="w-3.5 h-3.5 mr-1.5" /> Print
                </Button>
                {/* Reuse from View Modal */}
                <Button 
                  size="sm"
                  className="bg-teal-600 hover:bg-teal-700 text-white font-semibold shadow-xs"
                  onClick={() => handleReusePrescription(viewingPrescription)}
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Reuse this Prescription
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Prescription Workspace */}
      <div className="flex-1 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        {/* Header with Back Button & Patient Switcher */}
        <div className="p-3 sm:p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (window.history.state && window.history.state.idx > 0) {
                  navigate(-1);
                } else {
                  navigate('/doctor/appointments');
                }
              }}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-teal-50 hover:border-teal-300 hover:text-teal-700 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-all shadow-2xs"
              title="Back to previous page"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-slate-900 text-base sm:text-lg">Prescription Studio</h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full">
                  Outpatient (OP)
                </span>
              </div>
              <p className="text-xs text-slate-500">Formulate, review, and issue official e-prescriptions.</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 w-full sm:w-auto bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
            <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xs shrink-0">
              <User className="w-4 h-4" />
            </div>
            <select 
              value={selectedPatientId}
              onChange={(e) => handlePatientChange(e.target.value)}
              className="flex-1 sm:flex-initial px-2 py-1 text-xs sm:text-sm font-semibold text-slate-800 outline-none bg-transparent min-w-[200px]"
            >
              {patients.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} • {p.age}y/{p.gender} • {p.uhid || p.id}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-slate-200 px-4 pt-2 bg-slate-50/30">
          <Tabs 
            tabs={[
              { id: 'builder', label: 'Prescription Builder' },
              { id: 'history', label: `Prescription History (${currentHistory.length})` }
            ]} 
            activeTab={activeTab} 
            onChange={setActiveTab} 
          />
        </div>

        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
          {activeTab === 'builder' && (
            <>
              {/* Left Panel: Medicine Builder */}
              <div className="w-full lg:w-3/5 flex flex-col border-r border-slate-200 overflow-hidden">
                {/* Quick Medicine Shortcuts */}
                <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/50 flex items-center gap-1.5 overflow-x-auto custom-scrollbar shrink-0">
                  <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap flex items-center gap-1 mr-1">
                    <Sparkles className="w-3 h-3 text-teal-600" /> Quick Add:
                  </span>
                  {[
                    { name: 'Paracetamol 650mg', dose: '650mg', freq: '1-0-1 (Twice a day)' },
                    { name: 'Pantoprazole 40mg', dose: '40mg', freq: '1-0-0 (Morning)' },
                    { name: 'Amoxicillin 500mg', dose: '500mg', freq: '1-1-1 (Thrice a day)' },
                    { name: 'Cetirizine 10mg', dose: '10mg', freq: '0-0-1 (Night)' },
                    { name: 'ORS Sachet', dose: '1 Sachet', freq: '1-1-1 (Thrice a day)' },
                    { name: 'Azithromycin 500mg', dose: '500mg', freq: '1-0-0 (Morning)' }
                  ].map((quick, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setMedName(quick.name);
                        setDosage(quick.dose);
                        setFrequency(quick.freq);
                      }}
                      className="text-[11px] font-medium bg-white hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200 transition-colors whitespace-nowrap shadow-2xs"
                    >
                      + {quick.name}
                    </button>
                  ))}
                </div>
                <div className="p-3 border-b border-slate-100 flex gap-2 bg-slate-50/40">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search medicine database..." 
                      className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none bg-white"
                    />
                  </div>
                  <Button variant="outline" size="sm"><Plus className="w-3.5 h-3.5 mr-1" /> Custom</Button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {/* Add Medicine Form */}
                  <div className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-4 shadow-2xs">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-bold text-slate-900">Add Medicine</h3>
                      <span className="text-[11px] text-slate-400">Type 1st letter for 5 smart suggestions</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Medicine Name with 5 Suggestions on 1st letter */}
                      <div className="space-y-1.5 relative" ref={suggestionsRef}>
                        <label className="text-xs font-semibold text-slate-700">
                          Medicine Name <span className="text-teal-600 font-bold">*</span>
                        </label>
                        <input 
                          type="text" 
                          value={medName}
                          onChange={handleMedNameChange}
                          onFocus={() => {
                            if (medName.trim().length >= 1 && suggestions.length > 0) {
                              setShowSuggestions(true);
                            }
                          }}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white" 
                          placeholder="Type 1st letter (e.g. P, A, C)..." 
                        />

                        {/* Floating Suggestion Box: Shows 5 medicines as soon as 1st letter is typed */}
                        {showSuggestions && suggestions.length > 0 && (
                          <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-teal-200 rounded-xl shadow-xl z-50 overflow-hidden py-1">
                            <div className="px-3 py-1 bg-slate-50 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                              Suggested Medicines ({suggestions.length})
                            </div>
                            {suggestions.map((item, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleSelectSuggestion(item)}
                                className="w-full text-left px-3.5 py-2 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-800 flex items-center justify-between transition-colors border-b border-slate-50 last:border-0"
                              >
                                <span className="font-medium">{item}</span>
                                <span className="text-[10px] text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">Select</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">Dosage</label>
                        <input 
                          type="text" 
                          value={dosage}
                          onChange={(e) => setDosage(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-500 bg-white" 
                          placeholder="e.g. 500mg, 10ml" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">Frequency</label>
                        <select 
                          value={frequency}
                          onChange={(e) => setFrequency(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-teal-500"
                        >
                          <option>1-0-1 (Twice a day)</option>
                          <option>1-1-1 (Thrice a day)</option>
                          <option>1-0-0 (Morning)</option>
                          <option>0-0-1 (Night)</option>
                          <option>SOS (As needed)</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">Duration</label>
                        <div className="flex gap-2">
                          <input 
                            type="number" 
                            value={durationNum}
                            onChange={(e) => setDurationNum(e.target.value)}
                            className="w-16 px-2 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-teal-500" 
                            placeholder="5" 
                          />
                          <select 
                            value={durationUnit}
                            onChange={(e) => setDurationUnit(e.target.value)}
                            className="flex-1 px-2 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-teal-500"
                          >
                            <option>Days</option>
                            <option>Weeks</option>
                            <option>Months</option>
                          </select>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">Route</label>
                        <select 
                          value={route}
                          onChange={(e) => setRoute(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-teal-500"
                        >
                          <option>Oral</option>
                          <option>Injection</option>
                          <option>Topical</option>
                          <option>Drops</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">Instructions</label>
                      <input 
                        type="text" 
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-500 bg-white" 
                        placeholder="e.g. After food, with warm water" 
                      />
                    </div>
                    <Button 
                      onClick={handleAddToPrescription}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold h-10 shadow-xs"
                    >
                      <Plus className="w-4 h-4 mr-2" /> Add to Prescription
                    </Button>
                  </div>

                  {/* Added Medicines List (Fully editable: delete or review) */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-bold text-slate-900">
                        Prescribed Medicines ({medicines.length})
                      </h3>
                      {medicines.length === 0 && (
                        <span className="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          Empty Prescription
                        </span>
                      )}
                    </div>
                    
                    {medicines.length === 0 ? (
                      <div className="p-8 border-2 border-dashed border-slate-200 rounded-xl text-center bg-slate-50/50">
                        <FileSignature className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm font-medium text-slate-600">No medicines added yet</p>
                        <p className="text-xs text-slate-400 mt-0.5">Use the form above or reuse a past prescription from History.</p>
                      </div>
                    ) : (
                      medicines.map((med) => (
                        <div key={med.id} className="p-3 border border-slate-200 rounded-lg bg-white flex justify-between items-start group hover:border-teal-200 transition-colors shadow-2xs">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-bold text-slate-900 text-sm">{med.name}</span>
                              <Badge variant="outline" className="text-[10px] bg-slate-50">{med.dosage}</Badge>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                              {med.freq} • {med.duration} • {med.route}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 italic">"{med.instructions}"</p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-slate-400 hover:text-red-600 hover:bg-red-50 h-8 w-8" 
                            onClick={() => removeMedicine(med.id)}
                            title="Remove medicine"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Right Panel: Prescription Summary Preview */}
              <div className="w-full lg:w-2/5 flex flex-col bg-slate-50/50 border-t lg:border-t-0">
                <div className="p-4 border-b border-slate-200 bg-white">
                  <h3 className="font-semibold text-slate-900 flex items-center text-sm">
                    <FileSignature className="w-4 h-4 mr-2 text-teal-600" /> Prescription Summary Preview
                  </h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-5">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
                    <div className="text-center border-b border-slate-100 pb-3">
                      <h2 className="text-lg font-bold text-slate-900">City Hospital</h2>
                      <p className="text-xs text-slate-500">123 Health Avenue, Medical District</p>
                    </div>
                    
                    <div className="flex justify-between text-xs border-b border-slate-100 pb-3">
                      <div>
                        <p><span className="text-slate-400">Patient:</span> <span className="font-bold text-slate-900">{currentPatient?.name}</span></p>
                        <p><span className="text-slate-400">UHID:</span> <span className="font-mono text-slate-700">{currentPatient?.uhid || currentPatient?.id}</span></p>
                      </div>
                      <div className="text-right">
                        <p><span className="text-slate-400">Doctor:</span> <span className="font-medium text-slate-900">Dr. Smith</span></p>
                        <p><span className="text-slate-400">Date:</span> <span className="font-medium text-slate-900">Today</span></p>
                      </div>
                    </div>

                    <div className="space-y-3 min-h-[160px]">
                      <h3 className="text-2xl font-serif text-slate-900">Rx</h3>
                      {medicines.length === 0 ? (
                        <p className="text-xs text-slate-400 italic pl-4">No medicines in current prescription.</p>
                      ) : (
                        <div className="space-y-3 pl-3">
                          {medicines.map((med, i) => (
                            <div key={med.id} className="text-xs">
                              <p className="font-bold text-slate-900">{i + 1}. {med.name} {med.dosage}</p>
                              <p className="text-slate-600 pl-4 mt-0.5">{med.freq} — {med.duration} ({med.route})</p>
                              <p className="text-slate-500 pl-4 text-[11px] italic">"{med.instructions}"</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Editable Doctor Notes */}
                    <div className="space-y-1.5 pt-3 border-t border-slate-100">
                      <label className="text-xs font-semibold text-slate-700">Doctor's Notes / Advice (Editable)</label>
                      <textarea 
                        className="w-full h-20 p-2.5 border border-slate-200 rounded-lg text-xs outline-none resize-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-slate-50/50" 
                        placeholder="Dietary precautions, follow-up instructions..."
                        value={doctorNotes}
                        onChange={(e) => setDoctorNotes(e.target.value)}
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div className="p-4 border-t border-slate-200 bg-white grid grid-cols-2 gap-3">
                  <Button variant="outline" className="w-full text-xs h-9" onClick={() => window.print()}>
                    <Printer className="w-3.5 h-3.5 mr-1.5" /> Print
                  </Button>
                  <Button className="w-full bg-slate-800 hover:bg-slate-900 text-white text-xs h-9" onClick={() => {
                    setToastMessage('Prescription transmitted directly to Hospital Pharmacy.');
                    setTimeout(() => setToastMessage(null), 3000);
                  }}>
                    <Send className="w-3.5 h-3.5 mr-1.5" /> Send to Pharmacy
                  </Button>
                  <Button 
                    className="w-full col-span-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs h-9 shadow-xs"
                    onClick={handleSavePrescription}
                  >
                    <Save className="w-3.5 h-3.5 mr-1.5" /> Save Prescription to History
                  </Button>
                </div>
              </div>
            </>
          )}

          {/* Prescription History Tab (Requirement 1 & 2) */}
          {activeTab === 'history' && (
            <div className="flex-1 overflow-y-auto p-4">
              <div className="max-w-4xl mx-auto space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-2 border-b border-slate-200">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      Prescription History for {currentPatient?.name}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Showing records exclusive to {currentPatient?.uhid || currentPatient?.id}
                    </p>
                  </div>
                  <Badge variant="secondary" className="bg-teal-50 text-teal-700 border border-teal-200 font-semibold text-xs">
                    {currentHistory.length} Past Prescriptions
                  </Badge>
                </div>

                {currentHistory.length === 0 ? (
                  <div className="p-8 text-center bg-white border border-slate-200 rounded-xl space-y-1.5">
                    <History className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-semibold text-slate-800 text-sm">No prior prescriptions found</p>
                    <p className="text-xs text-slate-400">
                      No prescription records exist for {currentPatient?.name}. Create one in the Builder.
                    </p>
                    <div className="pt-1.5">
                      <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white text-xs" onClick={() => setActiveTab('builder')}>
                        <Plus className="w-3.5 h-3.5 mr-1" /> Create Prescription
                      </Button>
                    </div>
                  </div>
                ) : (
                  currentHistory.map((rx) => (
                    <div 
                      key={rx.id} 
                      className="p-3 border border-slate-200 rounded-lg bg-white flex flex-col sm:flex-row justify-between sm:items-center gap-2.5 hover:border-teal-300 transition-colors shadow-2xs"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs">{rx.date}</span>
                          <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">
                            {rx.id}
                          </span>
                          <Badge variant="secondary" className="text-[10px] py-0">{rx.doc}</Badge>
                        </div>
                        
                        {rx.diagnosis && (
                          <p className="text-xs font-medium text-teal-700">
                            Diagnosis: {rx.diagnosis}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {rx.medicines.map((m, idx) => (
                            <span 
                              key={idx} 
                              className="text-[11px] bg-slate-50 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded"
                            >
                              <strong className="text-slate-900">{m.name}</strong> ({m.dosage}, {m.freq})
                            </span>
                          ))}
                        </div>

                        {rx.doctorNotes && (
                          <p className="text-[11px] text-slate-500 italic mt-0.5 line-clamp-1">
                            "{rx.doctorNotes}"
                          </p>
                        )}
                      </div>

                      {/* View & Reuse Buttons (Requirement 1) */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* View Button -> Opens non-editable prescription page */}
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-7 border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium px-2.5"
                          onClick={() => handleViewPrescription(rx)}
                        >
                          <Eye className="w-3.5 h-3.5 mr-1 text-slate-500" /> View
                        </Button>

                        {/* Reuse Button -> Opens in builder where editable parts are editable */}
                        <Button 
                          size="sm" 
                          className="h-7 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-2.5 shadow-xs"
                          onClick={() => handleReusePrescription(rx)}
                        >
                          <RotateCcw className="w-3.5 h-3.5 mr-1" /> Reuse
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
