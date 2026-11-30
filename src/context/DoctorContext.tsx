import React, { createContext, useContext, useState, ReactNode } from 'react';

export type PatientStatus = 'Done' | 'In Progress' | 'Waiting' | 'In Consultation';

export interface DoctorPatient {
  id: string | number;
  time: string;
  name: string;
  uhid: string;
  age: number;
  gender: string;
  type: 'OPD' | 'IPD';
  status: PatientStatus;
  token?: string;
  complaint?: string;
  ward?: string;
  bedNo?: string;
  floor?: string;
  diagnosis?: string;
  assignedDoctor?: string;
  isNewPatient?: boolean;
  labTests?: string[];
  soapNotes?: {
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
  };
}

const initialSchedule: DoctorPatient[] = [
  {
    id: "P-1001",
    time: "09:00 AM",
    name: "Rahul Sharma",
    uhid: "UHID-1001",
    age: 45,
    gender: "M",
    type: "OPD",
    status: "Done",
    token: "T-01",
    complaint: "Fever and cough for 3 days"
  },
  {
    id: "P-1002",
    time: "09:30 AM",
    name: "Priya Patel",
    uhid: "UHID-1002",
    age: 32,
    gender: "F",
    type: "OPD",
    status: "In Consultation", 
    token: "T-04",
    complaint: "Routine checkup"
  },
  {
    id: "P-1003",
    time: "10:00 AM",
    name: "Amit Kumar",
    uhid: "UHID-1003",
    age: 28,
    gender: "M",
    type: "IPD",
    status: "In Progress",
    ward: "General",
    bedNo: "101-A",
    floor: "Floor 1",
    diagnosis: "Dengue Fever",
    assignedDoctor: "Dr. Smith"
  },
  {
    id: "P-1004",
    time: "10:30 AM",
    name: "Sneha Reddy",
    uhid: "UHID-1004",
    age: 55,
    gender: "F",
    type: "OPD",
    status: "Waiting",
    token: "T-05",
    complaint: "Hypertension follow up"
  },
  {
    id: "P-1005",
    time: "11:00 AM",
    name: "Vikram Singh",
    uhid: "UHID-1005",
    age: 60,
    gender: "M",
    type: "OPD",
    status: "Waiting",
    token: "T-06",
  },
  {
    id: "P-1006",
    time: "11:30 AM",
    name: "Sunita Devi",
    uhid: "UHID-1006",
    age: 62,
    gender: "F",
    type: "IPD",
    status: "In Progress",
    ward: "ICU",
    bedNo: "204-ICU",
    floor: "Floor 2",
    diagnosis: "Post-op Observation",
    token: "T-07",
    assignedDoctor: "Dr. Adams"
  },
  { id: "P-1007", time: "12:00 PM", name: "Ravi Kumar", uhid: "UHID-1007", age: 40, gender: "M", type: "OPD", status: "Waiting", token: "T-08", complaint: "Back pain" },
  { id: "P-1008", time: "12:30 PM", name: "Meena Singh", uhid: "UHID-1008", age: 29, gender: "F", type: "IPD", status: "In Progress", ward: "Maternity", bedNo: "305-M", floor: "Floor 3", diagnosis: "Post-delivery observation", assignedDoctor: "Dr. Johnson" },
  { id: "P-1009", time: "01:00 PM", name: "Anil Desai", uhid: "UHID-1009", age: 50, gender: "M", type: "OPD", status: "Waiting", token: "T-09", complaint: "Diabetes follow-up" },
  { id: "P-1010", time: "02:00 PM", name: "Kavita Rao", uhid: "UHID-1010", age: 35, gender: "F", type: "IPD", status: "In Progress", ward: "General", bedNo: "102-B", floor: "Floor 1", diagnosis: "Viral gastroenteritis", assignedDoctor: "Dr. Smith" },
  { id: "P-1011", time: "02:30 PM", name: "Suresh Pillai", uhid: "UHID-1011", age: 48, gender: "M", type: "OPD", status: "Done", token: "T-10", complaint: "Chest congestion" },
  { id: "P-1012", time: "03:00 PM", name: "Lakshmi Iyer", uhid: "UHID-1012", age: 65, gender: "F", type: "IPD", status: "In Progress", ward: "ICU", bedNo: "205-ICU", floor: "Floor 2", diagnosis: "Myocardial Infarction", assignedDoctor: "Dr. Adams" },
  { id: "P-1013", time: "03:30 PM", name: "Vishal Gupta", uhid: "UHID-1013", age: 22, gender: "M", type: "OPD", status: "Waiting", token: "T-11", complaint: "Skin rash" },
  { id: "P-1014", time: "04:00 PM", name: "Aarav Nair", uhid: "UHID-1014", age: 12, gender: "M", type: "IPD", status: "In Progress", ward: "Pediatrics", bedNo: "401-P", floor: "Floor 4", diagnosis: "Acute asthma exacerbation", assignedDoctor: "Dr. Johnson" },
  { id: "P-1015", time: "04:30 PM", name: "Sita Sharma", uhid: "UHID-1015", age: 26, gender: "F", type: "OPD", status: "Waiting", token: "T-12", complaint: "Headache and nausea" },
  { id: "P-1016", time: "05:00 PM", name: "Karthik Reddy", uhid: "UHID-1016", age: 38, gender: "M", type: "IPD", status: "Waiting", ward: "General", bedNo: "105-A", floor: "Floor 1", diagnosis: "Appendicitis (Pre-op)", assignedDoctor: "Dr. Smith" },
  { id: "P-1017", time: "05:30 PM", name: "Rohit Verma", uhid: "UHID-1017", age: 52, gender: "M", type: "OPD", status: "Waiting", token: "T-13", complaint: "Eye irritation" },
  { id: "P-1018", time: "06:00 PM", name: "Divya Kapoor", uhid: "UHID-1018", age: 41, gender: "F", type: "IPD", status: "In Progress", ward: "ICU", bedNo: "206-ICU", floor: "Floor 2", diagnosis: "Severe pneumonia", assignedDoctor: "Dr. Adams" },
  { id: "P-1019", time: "06:30 PM", name: "Manoj Tiwari", uhid: "UHID-1019", age: 33, gender: "M", type: "OPD", status: "Waiting", token: "T-14", complaint: "Knee pain" },
  { id: "P-1020", time: "07:00 PM", name: "Anita Joshi", uhid: "UHID-1020", age: 27, gender: "F", type: "IPD", status: "Waiting", ward: "Maternity", bedNo: "306-M", floor: "Floor 3", diagnosis: "Pre-term labor observation", assignedDoctor: "Dr. Johnson" }
];

interface DoctorContextProps {
  patients: DoctorPatient[];
  setPatients: React.Dispatch<React.SetStateAction<DoctorPatient[]>>;
  convertToIPD: (id: string | number) => void;
  saveNotes: (id: string | number, notes: Exclude<DoctorPatient['soapNotes'], undefined>, labTests?: string[]) => void;
}

const DoctorContext = createContext<DoctorContextProps | undefined>(undefined);

export function DoctorProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState<DoctorPatient[]>(
    initialSchedule.map((p, i) => ({ ...p, isNewPatient: i % 2 === 0 }))
  );

  const convertToIPD = (id: string | number) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, type: 'IPD' } : p))
    );
  };

  const saveNotes = (id: string | number, notes: Exclude<DoctorPatient['soapNotes'], undefined>, labTests?: string[]) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, soapNotes: notes, ...(labTests ? { labTests } : {}) } : p))
    );
  };

  return (
    <DoctorContext.Provider value={{ patients, setPatients, convertToIPD, saveNotes }}>
      {children}
    </DoctorContext.Provider>
  );
}

export function useDoctor() {
  const context = useContext(DoctorContext);
  if (!context) {
    throw new Error('useDoctor must be used within a DoctorProvider');
  }
  return context;
}
