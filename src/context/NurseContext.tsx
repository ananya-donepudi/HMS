import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type PatientStatus = 'Stable' | 'Needs Attention' | 'Critical' | 'Discharging' | 'Cleaning' | 'Vacant';

export interface VitalsRecord {
  id: string;
  time: string;
  bp: string;
  pulse: number;
  spo2: number;
  temp: number;
  rr: number;
  pain: number;
  consciousness?: string;
  nurse: string;
}

export interface NurseActivityItem {
  id: string;
  title: string;
  module: string;
  time: string;
}

export interface NurseProfile {
  fullName: string;
  photoUrl: string | null;
  gender: string;
  dob: string;
  phone: string;
  email: string;
  address: string;
  role: string;
  department: string;
  shiftTiming: string;
  employeeId: string;
  assignedHospital: string;
  licenseNumber: string;
  soundAlerts: boolean;
  vitalsReminders: boolean;
  handoverAlerts: boolean;
  mfaEnabled: boolean;
  password: string;
  hasCustomPassword: boolean;
  passwordUpdatedAt: string | null;
  activityLog: NurseActivityItem[];
}

export const NURSE_PROFILE_STORAGE_KEY = 'medcore_nurse_profile_v1';

export const defaultNurseProfile: NurseProfile = {
  fullName: 'Priya Sharma',
  photoUrl: null,
  gender: 'Female',
  dob: '1992-05-14',
  phone: '+91 98765 43210',
  email: 'priya.nurse@medcore.com',
  address: '42 Medical Enclave, Sector 5, Bengaluru',
  role: 'Senior Staff Nurse (RN)',
  department: 'Ward 5B',
  shiftTiming: '08:00 AM - 04:00 PM',
  employeeId: 'NR-2024-5892',
  assignedHospital: 'MedCore Hospitals',
  licenseNumber: 'RN-MH-84291',
  soundAlerts: true,
  vitalsReminders: true,
  handoverAlerts: true,
  mfaEnabled: true,
  password: 'password',
  hasCustomPassword: false,
  passwordUpdatedAt: null,
  activityLog: [
    {
      id: 'act-1',
      title: 'Updated Shift Handover Checklist',
      module: 'Ward 5B Module',
      time: '2 days ago',
    },
    {
      id: 'act-2',
      title: 'Verified MFA Device Login',
      module: 'Security Module',
      time: '1 week ago',
    },
  ],
};

function loadStoredNurseProfile(): NurseProfile {
  try {
    const raw = localStorage.getItem(NURSE_PROFILE_STORAGE_KEY);
    if (!raw) return defaultNurseProfile;
    const parsed = JSON.parse(raw);
    return {
      ...defaultNurseProfile,
      ...parsed,
      activityLog: Array.isArray(parsed?.activityLog)
        ? parsed.activityLog
        : defaultNurseProfile.activityLog,
    };
  } catch {
    return defaultNurseProfile;
  }
}

export interface NurseNoteRecord {
  id: string;
  nurse: string;
  time: string;
  condition: string;
  consciousness: string;
  mobility: string;
  appetite?: string;
  text: string;
}

export interface NursePatient {
  id: string;
  uhid: string;
  ipNumber: string;
  bed: string;
  ward?: string;
  name: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  diagnosis: string;
  attendingDoctor: string;
  status: PatientStatus;
  risk: string;
  allergies: string[];
  isolation: string;
  vitals: {
    bp: string;
    pulse: number;
    spo2: number;
    temp: number;
    rr: number;
    pain: number;
  };
  vitalsHistory?: VitalsRecord[];
  notes?: NurseNoteRecord[];
  tasksDue: number;
  medsDue: number;
  newOrders: number;
}

export const initialPatients: NursePatient[] = [
  {
    id: "P-ICU-101",
    uhid: "UHID-98771",
    ipNumber: "IP-2026-011",
    bed: "ICU-01",
    ward: "ICU 1",
    name: "Vikram Malhotra",
    age: 64,
    gender: "M",
    diagnosis: "Severe Sepsis & ARDS",
    attendingDoctor: "Dr. K. Rao (Intensivist)",
    status: "Critical",
    risk: "HIGH RISK",
    allergies: ["Ceftriaxone"],
    isolation: "Contact",
    vitals: { bp: "88/54", pulse: 124, spo2: 90, temp: 103.2, rr: 28, pain: 7 },
    tasksDue: 3,
    medsDue: 3,
    newOrders: 2
  },
  {
    id: "P-ICU-102",
    uhid: "UHID-98772",
    ipNumber: "IP-2026-012",
    bed: "ICU-02",
    ward: "ICU 1",
    name: "Meera Krishnan",
    age: 52,
    gender: "F",
    diagnosis: "Post Cardiac Arrest / CABG Day 1",
    attendingDoctor: "Dr. Cardiology",
    status: "Critical",
    risk: "HIGH RISK",
    allergies: [],
    isolation: "None",
    vitals: { bp: "105/65", pulse: 112, spo2: 93, temp: 99.8, rr: 22, pain: 6 },
    tasksDue: 2,
    medsDue: 2,
    newOrders: 1
  },
  {
    id: "P-501",
    uhid: "UHID-98761",
    ipNumber: "IP-2026-001",
    bed: "501",
    ward: "Ward 5B",
    name: "Anita Sharma",
    age: 42,
    gender: "F",
    diagnosis: "Pneumonia",
    attendingDoctor: "Dr. Smith",
    status: "Stable",
    risk: "Low Risk",
    allergies: [],
    isolation: "None",
    vitals: { bp: "120/80", pulse: 85, spo2: 98, temp: 98.6, rr: 18, pain: 2 },
    tasksDue: 0,
    medsDue: 1,
    newOrders: 0
  },
  {
    id: "P-502",
    uhid: "UHID-98762",
    ipNumber: "IP-2026-002",
    bed: "502",
    ward: "Ward 5B",
    name: "Ramesh Kumar",
    age: 58,
    gender: "M",
    diagnosis: "Dengue with thrombocytopenia",
    attendingDoctor: "Dr. XYZ",
    status: "Critical",
    risk: "HIGH RISK",
    allergies: ["Penicillin"],
    isolation: "Contact",
    vitals: { bp: "100/60", pulse: 110, spo2: 94, temp: 102.1, rr: 24, pain: 6 },
    tasksDue: 2,
    medsDue: 2,
    newOrders: 1
  },
  {
    id: "P-503",
    uhid: "UHID-98763",
    ipNumber: "IP-2026-003",
    bed: "503",
    name: "Priya Patel",
    age: 45,
    gender: "F",
    diagnosis: "Post-op Cholecystectomy",
    attendingDoctor: "Dr. Adams",
    status: "Needs Attention",
    risk: "Fall Risk",
    allergies: ["Sulfa"],
    isolation: "None",
    vitals: { bp: "135/85", pulse: 92, spo2: 97, temp: 99.4, rr: 20, pain: 5 },
    tasksDue: 1,
    medsDue: 0,
    newOrders: 2
  },
  {
    id: "P-504",
    uhid: "UHID-98764",
    ipNumber: "IP-2026-004",
    bed: "504",
    name: "Amit Singh",
    age: 62,
    gender: "M",
    diagnosis: "Type 2 Diabetes, DKA",
    attendingDoctor: "Dr. Johnson",
    status: "Stable",
    risk: "Moderate",
    allergies: [],
    isolation: "None",
    vitals: { bp: "140/90", pulse: 88, spo2: 96, temp: 98.4, rr: 18, pain: 0 },
    tasksDue: 0,
    medsDue: 1,
    newOrders: 0
  },
  {
    id: "P-505",
    uhid: "UHID-98765",
    ipNumber: "IP-2026-005",
    bed: "505",
    name: "Sunita Devi",
    age: 70,
    gender: "F",
    diagnosis: "Hypertensive Crisis",
    attendingDoctor: "Dr. XYZ",
    status: "Needs Attention",
    risk: "Fall Risk",
    allergies: [],
    isolation: "None",
    vitals: { bp: "180/110", pulse: 95, spo2: 98, temp: 98.6, rr: 20, pain: 1 },
    tasksDue: 3,
    medsDue: 1,
    newOrders: 0
  },
  {
    id: "P-506",
    uhid: "UHID-98766",
    ipNumber: "IP-2026-006",
    bed: "506",
    name: "Rahul Verma",
    age: 50,
    gender: "M",
    diagnosis: "Acute Myocardial Infarction",
    attendingDoctor: "Dr. Cardiology",
    status: "Critical",
    risk: "HIGH RISK",
    allergies: ["Aspirin"],
    isolation: "None",
    vitals: { bp: "110/70", pulse: 120, spo2: 92, temp: 99.0, rr: 26, pain: 8 },
    tasksDue: 1,
    medsDue: 3,
    newOrders: 1
  },
  {
    id: "P-507",
    uhid: "UHID-98767",
    ipNumber: "IP-2026-007",
    bed: "507",
    name: "Suresh Pillai",
    age: 55,
    gender: "M",
    diagnosis: "Chronic Kidney Disease",
    attendingDoctor: "Dr. Nephro",
    status: "Stable",
    risk: "Fluid Overload",
    allergies: [],
    isolation: "None",
    vitals: { bp: "150/95", pulse: 80, spo2: 99, temp: 98.2, rr: 16, pain: 0 },
    tasksDue: 0,
    medsDue: 0,
    newOrders: 0
  },
  {
    id: "P-508",
    uhid: "UHID-98768",
    ipNumber: "IP-2026-008",
    bed: "508",
    name: "Kavita Rao",
    age: 35,
    gender: "F",
    diagnosis: "Viral Meningitis",
    attendingDoctor: "Dr. Neuro",
    status: "Needs Attention",
    risk: "Seizure Precautions",
    allergies: [],
    isolation: "Droplet",
    vitals: { bp: "115/75", pulse: 105, spo2: 97, temp: 101.5, rr: 22, pain: 7 },
    tasksDue: 2,
    medsDue: 1,
    newOrders: 1
  },
  {
    id: "P-510",
    uhid: "UHID-98770",
    ipNumber: "IP-2026-010",
    bed: "510",
    name: "Divya Kapoor",
    age: 28,
    gender: "F",
    diagnosis: "Acute Appendicitis (Post-op)",
    attendingDoctor: "Dr. Surgery",
    status: "Stable",
    risk: "Low Risk",
    allergies: ["Iodine"],
    isolation: "None",
    vitals: { bp: "125/82", pulse: 78, spo2: 98, temp: 98.6, rr: 16, pain: 3 },
    tasksDue: 1,
    medsDue: 0,
    newOrders: 0
  }
];

interface NurseContextProps {
  patients: NursePatient[];
  setPatients: React.Dispatch<React.SetStateAction<NursePatient[]>>;
  addPatientVitals: (patientId: string, vitalsData: {
    bp: string;
    pulse: number;
    spo2: number;
    temp: number;
    rr: number;
    pain: number;
    consciousness?: string;
    nurse?: string;
  }) => void;
  addPatientNote: (patientId: string, noteData: {
    condition: string;
    consciousness: string;
    mobility: string;
    appetite?: string;
    text: string;
    nurse?: string;
  }) => void;
  sidebarOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  resetSidebarTimer: () => void;
  codeBlueModalOpen: boolean;
  setCodeBlueModalOpen: (open: boolean) => void;
  nurseProfile: NurseProfile;
  updateNurseProfile: (updates: Partial<NurseProfile>, activityTitle?: string, activityModule?: string) => void;
}

const NurseContext = createContext<NurseContextProps | undefined>(undefined);

export function NurseProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState<NursePatient[]>(initialPatients);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [codeBlueModalOpen, setCodeBlueModalOpen] = useState(false);
  const [nurseProfile, setNurseProfile] = useState<NurseProfile>(() => loadStoredNurseProfile());

  const updateNurseProfile = (
    updates: Partial<NurseProfile>,
    activityTitle?: string,
    activityModule: string = 'Profile Module'
  ) => {
    setNurseProfile(prev => {
      const nextActivityLog = activityTitle
        ? [
            {
              id: `act-${Date.now()}`,
              title: activityTitle,
              module: activityModule,
              time: new Date().toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              }),
            },
            ...prev.activityLog,
          ].slice(0, 12)
        : prev.activityLog;

      const next: NurseProfile = {
        ...prev,
        ...updates,
        activityLog: updates.activityLog ?? nextActivityLog,
      };
      try {
        localStorage.setItem(NURSE_PROFILE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(NURSE_PROFILE_STORAGE_KEY, JSON.stringify(nurseProfile));
    } catch {
      // Ignore storage quota errors
    }
  }, [nurseProfile]);

  // Sidebar state - stays open until closed by user (no auto-collapse timer)
  const resetSidebarTimer = () => {
    // No-op: sidebar stays open per user request
  };

  const openSidebar = () => {
    setSidebarOpen(true);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const addPatientVitals = (patientId: string, vitalsData: {
    bp: string;
    pulse: number;
    spo2: number;
    temp: number;
    rr: number;
    pain: number;
    consciousness?: string;
    nurse?: string;
  }) => {
    const now = new Date();
    const timeStr = `Today, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const newRecord: VitalsRecord = {
      id: `vit-${Date.now()}`,
      time: timeStr,
      bp: vitalsData.bp,
      pulse: vitalsData.pulse,
      spo2: vitalsData.spo2,
      temp: vitalsData.temp,
      rr: vitalsData.rr,
      pain: vitalsData.pain,
      consciousness: vitalsData.consciousness || 'Alert',
      nurse: vitalsData.nurse || 'RN Priya'
    };

    setPatients(prevPatients => prevPatients.map(p => {
      if (p.id !== patientId) return p;

      const existingHistory = p.vitalsHistory && p.vitalsHistory.length > 0 
        ? p.vitalsHistory 
        : [
            {
              id: `vit-base-1-${p.id}`,
              time: 'Today, 08:00',
              bp: p.vitals.bp,
              pulse: p.vitals.pulse,
              spo2: p.vitals.spo2,
              temp: p.vitals.temp,
              rr: p.vitals.rr,
              pain: p.vitals.pain,
              consciousness: 'Alert',
              nurse: 'RN Priya'
            },
            {
              id: `vit-base-2-${p.id}`,
              time: 'Yesterday, 20:00',
              bp: '122/82',
              pulse: 84,
              spo2: 98,
              temp: 98.6,
              rr: 18,
              pain: Math.max(0, p.vitals.pain - 1),
              consciousness: 'Alert',
              nurse: 'RN James'
            }
          ];

      return {
        ...p,
        vitals: {
          bp: vitalsData.bp,
          pulse: vitalsData.pulse,
          spo2: vitalsData.spo2,
          temp: vitalsData.temp,
          rr: vitalsData.rr,
          pain: vitalsData.pain
        },
        vitalsHistory: [newRecord, ...existingHistory]
      };
    }));
  };

  const addPatientNote = (patientId: string, noteData: {
    condition: string;
    consciousness: string;
    mobility: string;
    appetite?: string;
    text: string;
    nurse?: string;
  }) => {
    const now = new Date();
    const timeStr = `Today, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const newNoteRecord: NurseNoteRecord = {
      id: `note-${Date.now()}`,
      time: timeStr,
      condition: noteData.condition,
      consciousness: noteData.consciousness,
      mobility: noteData.mobility,
      appetite: noteData.appetite || 'Good',
      text: noteData.text,
      nurse: noteData.nurse || 'RN Priya'
    };

    setPatients(prevPatients => prevPatients.map(p => {
      if (p.id !== patientId) return p;

      const existingNotes = p.notes && p.notes.length > 0
        ? p.notes
        : [
            {
              id: `note-base-${p.id}`,
              nurse: 'RN Priya',
              time: 'Today, 08:30 AM',
              condition: 'Stable',
              consciousness: 'Alert',
              mobility: 'Independent',
              appetite: 'Good',
              text: 'Patient rested comfortably. Vital signs monitored and stable. Medications administered per MAR chart.'
            }
          ];

      return {
        ...p,
        notes: [newNoteRecord, ...existingNotes]
      };
    }));
  };

  return (
    <NurseContext.Provider value={{ 
      patients, 
      setPatients, 
      addPatientVitals,
      addPatientNote,
      sidebarOpen,
      openSidebar,
      closeSidebar,
      resetSidebarTimer,
      codeBlueModalOpen,
      setCodeBlueModalOpen,
      nurseProfile,
      updateNurseProfile
    }}>
      {children}
    </NurseContext.Provider>
  );
}

export function useNurse() {
  const context = useContext(NurseContext);
  if (!context) {
    throw new Error('useNurse must be used within a NurseProvider');
  }
  return context;
}

export function useOptionalNurse() {
  return useContext(NurseContext);
}
