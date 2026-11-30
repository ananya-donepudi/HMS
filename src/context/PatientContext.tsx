import React, { createContext, useContext, useState, ReactNode } from 'react';

export type MealTiming =
  | 'Before Breakfast'
  | 'After Breakfast'
  | 'Before Lunch'
  | 'After Lunch'
  | 'Before Dinner'
  | 'After Dinner'
  | 'At Bedtime';

export type DoseStatus = 'taken' | 'due' | 'upcoming' | 'missed';
export type ViewStateMode = 'normal' | 'loading' | 'empty' | 'error';

export interface FamilyMember {
  id: string;
  name: string;
  relation: 'Self' | 'Mother' | 'Father';
  uhid: string;
  age: number;
  gender: 'Female' | 'Male';
  bloodGroup: string;
  aadhaarMasked: string;
  abhaAddress: string;
  aadhaarDob: string;
  aadhaarCity: string;
  commMobile: string;
  commAddress: string;
  primaryDoctor: string;
  allergies: string[];
  chronicConditions: string[];
  emergencyContact: { name: string; relation: string; phone: string };
}

export interface MedicationDose {
  id: string;
  memberId: string;
  rxId: string;
  medicineName: string;
  strength: string;
  doseAmount: string;
  timing: MealTiming;
  scheduledTime: string;
  instructions: string;
  status: DoseStatus;
  takenAt?: string;
}

export interface PrescriptionItem {
  id: string;
  memberId: string;
  rxNumber: string;
  name: string;
  strength: string;
  form: string;
  purpose: string;
  frequency: string;
  timingLabel: string;
  durationDays: number;
  daysRemaining: number;
  tabletsRemaining: number;
  prescribedBy: string;
  department: string;
  prescribedDate: string;
  status: 'Active' | 'Completed' | 'Discontinued';
  recentlyUpdated?: boolean;
  updateNote?: string;
  discontinuedReason?: string;
  inStock: boolean;
  unitPackPrice: number;
  prescribedPackLabel: string;
  refillRequested?: boolean;
}

export interface PatientAppointment {
  id: string;
  memberId: string;
  doctorName: string;
  specialty: string;
  location: string;
  buildingDirections: string[];
  dateDisplay: string;
  isoDateTime: string;
  timeDisplay: string;
  mode: 'In-Person' | 'Video';
  status: 'Upcoming' | 'Completed' | 'Cancelled' | 'Rescheduled';
  tokenNumber?: number;
  queueAhead?: number;
  prepNote?: string;
  confirmed?: boolean;
}

export interface LabBooking {
  id: string;
  memberId: string;
  testName: string;
  category: string;
  scheduledDate: string;
  slot: string;
  collectionType: 'Hospital Lab' | 'Home Collection';
  fastingRequired: boolean;
  prepInstructions: string[];
  price: number;
  status: 'Scheduled' | 'Sample Collected' | 'Report Ready';
}

export interface MedicalRecordDoc {
  id: string;
  memberId: string;
  category: 'Lab Reports' | 'Radiology & Imaging' | 'Prescriptions' | 'Discharge Summaries' | 'Consultation Notes';
  title: string;
  date: string;
  visitLabel: string;
  doctor: string;
  department: string;
  isNew?: boolean;
  summary: string;
  plainLanguageNote: string;
  labRows?: { parameter: string; value: string; unit: string; range: string; flag: 'Normal' | 'High' | 'Low' }[];
  dicomStudyId?: string;
  dischargePlan?: {
    warningSigns: string[];
    followUpDate: string;
    activityDiet: string[];
  };
}

export interface PatientNotification {
  id: string;
  memberId: string;
  category: 'medication' | 'appointment' | 'lab' | 'prescription' | 'pharmacy' | 'billing';
  title: string;
  message: string;
  timestamp: string;
  channel: 'Push + In-App' | 'Push + SMS' | 'In-App';
  read: boolean;
  actionLabel?: string;
  actionRoute?: string;
}

export interface CaregiverAccess {
  id: string;
  name: string;
  relation: string;
  phone: string;
  canViewRecords: boolean;
  canLogMeds: boolean;
  canBookVisits: boolean;
  canPayBills: boolean;
}

export interface PharmacyOrder {
  id: string;
  date: string;
  itemsSummary: string;
  fulfillment: 'Home Delivery' | 'Hospital Pharmacy Pickup';
  totalAmount: number;
  paymentMethod: string;
  stage: 'Ordered' | 'Pharmacist Verified' | 'Packed' | 'Ready at Counter 2' | 'Out for Delivery' | 'Delivered';
  etaText: string;
}

interface PatientContextType {
  members: FamilyMember[];
  activeMemberId: string;
  setActiveMemberId: (id: string) => void;
  activeMember: FamilyMember;
  updateMemberContact: (memberId: string, mobile: string, address: string) => void;

  largeTextMode: boolean;
  setLargeTextMode: (v: boolean) => void;
  viewState: ViewStateMode;
  setViewState: (mode: ViewStateMode) => void;

  biometricLock: boolean;
  setBiometricLock: (v: boolean) => void;
  consents: { abdmShare: boolean; smsAlerts: boolean; pushMedReminders: boolean; caregiverVisibility: boolean };
  toggleConsent: (key: 'abdmShare' | 'smsAlerts' | 'pushMedReminders' | 'caregiverVisibility') => void;

  caregivers: CaregiverAccess[];
  toggleCaregiverPermission: (id: string, field: keyof Omit<CaregiverAccess, 'id' | 'name' | 'relation' | 'phone'>) => void;
  removeCaregiver: (id: string) => void;

  doses: MedicationDose[];
  toggleDoseTaken: (doseId: string) => void;
  resolveMissedDose: (doseId: string, resolution: 'taken' | 'skipped') => void;

  prescriptions: PrescriptionItem[];
  requestRefill: (rxId: string) => void;

  appointments: PatientAppointment[];
  bookAppointment: (apt: Omit<PatientAppointment, 'id'>) => PatientAppointment;
  cancelAppointment: (id: string) => void;
  rescheduleAppointment: (id: string, newDateDisplay: string, newTimeDisplay: string, newIso: string) => void;
  confirmAppointment: (id: string) => void;

  labBookings: LabBooking[];
  bookLabTest: (lab: Omit<LabBooking, 'id' | 'status'>) => void;

  records: MedicalRecordDoc[];

  notifications: PatientNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  orders: PharmacyOrder[];
  placePharmacyOrder: (order: Omit<PharmacyOrder, 'id' | 'date' | 'stage'>) => PharmacyOrder;
}

const initialMembers: FamilyMember[] = [
  {
    id: 'self',
    name: 'Ria Sharma',
    relation: 'Self',
    uhid: 'UH202600124',
    age: 28,
    gender: 'Female',
    bloodGroup: 'O+',
    aadhaarMasked: 'XXXX-XXXX-4829',
    abhaAddress: 'ria.sharma42@abdm',
    aadhaarDob: '14 Aug 1998',
    aadhaarCity: 'Bengaluru, Karnataka',
    commMobile: '+91 98450 23190',
    commAddress: 'Flat 402, Lakeview Residency, Indiranagar, Bengaluru 560038',
    primaryDoctor: 'Dr. Sarah Johnson',
    allergies: ['Penicillin', 'Sulfa Drugs'],
    chronicConditions: ['Type 2 Diabetes (Controlled)', 'Mild Gastritis'],
    emergencyContact: { name: 'Lakshmi Sharma', relation: 'Mother', phone: '+91 98450 88210' },
  },
  {
    id: 'mother',
    name: 'Lakshmi Sharma',
    relation: 'Mother',
    uhid: 'UH202600198',
    age: 64,
    gender: 'Female',
    bloodGroup: 'A+',
    aadhaarMasked: 'XXXX-XXXX-9014',
    abhaAddress: 'lakshmi.sharma64@abdm',
    aadhaarDob: '03 Mar 1962',
    aadhaarCity: 'Bengaluru, Karnataka',
    commMobile: '+91 98450 88210',
    commAddress: 'Flat 402, Lakeview Residency, Indiranagar, Bengaluru 560038',
    primaryDoctor: 'Dr. Rajesh Iyer (Cardiology)',
    allergies: ['No Known Drug Allergies'],
    chronicConditions: ['Hypertension', 'Osteoarthritis'],
    emergencyContact: { name: 'Ria Sharma', relation: 'Daughter (Caregiver)', phone: '+91 98450 23190' },
  },
  {
    id: 'father',
    name: 'Ramesh Sharma',
    relation: 'Father',
    uhid: 'UH202600201',
    age: 68,
    gender: 'Male',
    bloodGroup: 'B+',
    aadhaarMasked: 'XXXX-XXXX-2217',
    abhaAddress: 'ramesh.sharma68@abdm',
    aadhaarDob: '19 Nov 1957',
    aadhaarCity: 'Bengaluru, Karnataka',
    commMobile: '+91 98450 77102',
    commAddress: 'Flat 402, Lakeview Residency, Indiranagar, Bengaluru 560038',
    primaryDoctor: 'Dr. Ravi Kumar (Endocrinology)',
    allergies: ['Aspirin'],
    chronicConditions: ['Coronary Care Follow-up', 'Dyslipidemia'],
    emergencyContact: { name: 'Ria Sharma', relation: 'Daughter (Caregiver)', phone: '+91 98450 23190' },
  },
];

const initialDoses: MedicationDose[] = [
  {
    id: 'dose-1',
    memberId: 'self',
    rxId: 'rx-1',
    medicineName: 'Pantoprazole',
    strength: '40 mg',
    doseAmount: '1 tablet',
    timing: 'Before Breakfast',
    scheduledTime: '07:30 AM',
    instructions: 'Swallow whole with water 30 mins before breakfast',
    status: 'taken',
    takenAt: '07:35 AM',
  },
  {
    id: 'dose-2',
    memberId: 'self',
    rxId: 'rx-2',
    medicineName: 'Metformin SR',
    strength: '500 mg',
    doseAmount: '1 tablet',
    timing: 'After Breakfast',
    scheduledTime: '09:00 AM',
    instructions: 'Take right after eating breakfast to avoid stomach upset',
    status: 'missed',
  },
  {
    id: 'dose-3',
    memberId: 'self',
    rxId: 'rx-3',
    medicineName: 'Vitamin D3',
    strength: '2000 IU',
    doseAmount: '1 capsule',
    timing: 'After Lunch',
    scheduledTime: '01:30 PM',
    instructions: 'Take after your main afternoon meal',
    status: 'due',
  },
  {
    id: 'dose-4',
    memberId: 'self',
    rxId: 'rx-4',
    medicineName: 'Probiotic Capsule',
    strength: '10B CFU',
    doseAmount: '1 capsule',
    timing: 'Before Lunch',
    scheduledTime: '01:00 PM',
    instructions: 'Take with plain water before lunch',
    status: 'due',
  },
  {
    id: 'dose-5',
    memberId: 'self',
    rxId: 'rx-2',
    medicineName: 'Metformin SR',
    strength: '500 mg',
    doseAmount: '1 tablet',
    timing: 'After Dinner',
    scheduledTime: '08:30 PM',
    instructions: 'Updated dose: take 1 tablet after evening meal',
    status: 'upcoming',
  },
  {
    id: 'dose-6',
    memberId: 'self',
    rxId: 'rx-5',
    medicineName: 'Atorvastatin',
    strength: '10 mg',
    doseAmount: '1 tablet',
    timing: 'At Bedtime',
    scheduledTime: '10:00 PM',
    instructions: 'Take once nightly before sleep',
    status: 'upcoming',
  },
  {
    id: 'dose-m1',
    memberId: 'mother',
    rxId: 'rx-m1',
    medicineName: 'Amlodipine',
    strength: '5 mg',
    doseAmount: '1 tablet',
    timing: 'After Breakfast',
    scheduledTime: '08:30 AM',
    instructions: 'Blood pressure tablet — do not skip abruptly',
    status: 'taken',
    takenAt: '08:40 AM',
  },
  {
    id: 'dose-m2',
    memberId: 'mother',
    rxId: 'rx-m2',
    medicineName: 'Calcium + D3',
    strength: '500 mg',
    doseAmount: '1 tablet',
    timing: 'After Lunch',
    scheduledTime: '01:30 PM',
    instructions: 'Take with a full glass of water after lunch',
    status: 'due',
  },
  {
    id: 'dose-f1',
    memberId: 'father',
    rxId: 'rx-f1',
    medicineName: 'Clopidogrel',
    strength: '75 mg',
    doseAmount: '1 tablet',
    timing: 'After Breakfast',
    scheduledTime: '08:30 AM',
    instructions: 'Heart protection tablet — take daily after food',
    status: 'due',
  },
];

const initialPrescriptions: PrescriptionItem[] = [
  {
    id: 'rx-1',
    memberId: 'self',
    rxNumber: 'RX-2026-4418',
    name: 'Pantoprazole Gastro-Resistant',
    strength: '40 mg',
    form: 'Tablet',
    purpose: 'Acidity & Gastric Protection',
    frequency: 'Once Daily',
    timingLabel: 'Before Breakfast',
    durationDays: 14,
    daysRemaining: 3,
    tabletsRemaining: 3,
    prescribedBy: 'Dr. Sarah Johnson',
    department: 'Internal Medicine',
    prescribedDate: '12 Nov 2026',
    status: 'Active',
    inStock: true,
    unitPackPrice: 110,
    prescribedPackLabel: '1 Strip (10 Tablets)',
  },
  {
    id: 'rx-2',
    memberId: 'self',
    rxNumber: 'RX-2026-4490',
    name: 'Metformin SR',
    strength: '500 mg',
    form: 'Sustained Release Tablet',
    purpose: 'Blood Sugar Control',
    frequency: 'Twice Daily',
    timingLabel: 'After Breakfast & After Dinner',
    durationDays: 60,
    daysRemaining: 22,
    tabletsRemaining: 44,
    prescribedBy: 'Dr. Ravi Kumar',
    department: 'Endocrinology',
    prescribedDate: '21 Nov 2026',
    status: 'Active',
    recentlyUpdated: true,
    updateNote: 'Dr. Ravi Kumar reduced dose from 850mg to 500mg BD after improved HbA1c.',
    inStock: true,
    unitPackPrice: 95,
    prescribedPackLabel: '1 Strip (15 Tablets)',
  },
  {
    id: 'rx-3',
    memberId: 'self',
    rxNumber: 'RX-2026-4418',
    name: 'Vitamin D3 (Cholecalciferol)',
    strength: '2000 IU',
    form: 'Softgel Capsule',
    purpose: 'Vitamin D Supplementation',
    frequency: 'Once Daily',
    timingLabel: 'After Lunch',
    durationDays: 30,
    daysRemaining: 18,
    tabletsRemaining: 18,
    prescribedBy: 'Dr. Sarah Johnson',
    department: 'Internal Medicine',
    prescribedDate: '12 Nov 2026',
    status: 'Active',
    inStock: true,
    unitPackPrice: 180,
    prescribedPackLabel: '1 Bottle (30 Capsules)',
  },
  {
    id: 'rx-5',
    memberId: 'self',
    rxNumber: 'RX-2026-4490',
    name: 'Atorvastatin',
    strength: '10 mg',
    form: 'Tablet',
    purpose: 'Cholesterol Control',
    frequency: 'Once Nightly',
    timingLabel: 'At Bedtime',
    durationDays: 30,
    daysRemaining: 4,
    tabletsRemaining: 4,
    prescribedBy: 'Dr. Ravi Kumar',
    department: 'Endocrinology',
    prescribedDate: '28 Oct 2026',
    status: 'Active',
    inStock: false,
    unitPackPrice: 145,
    prescribedPackLabel: '1 Strip (15 Tablets)',
  },
  {
    id: 'rx-old-1',
    memberId: 'self',
    rxNumber: 'RX-2026-3810',
    name: 'Azithromycin',
    strength: '500 mg',
    form: 'Tablet',
    purpose: 'Throat Infection (Completed)',
    frequency: 'Once Daily',
    timingLabel: 'After Lunch',
    durationDays: 5,
    daysRemaining: 0,
    tabletsRemaining: 0,
    prescribedBy: 'Dr. Sarah Johnson',
    department: 'Internal Medicine',
    prescribedDate: '02 Oct 2026',
    status: 'Completed',
    inStock: true,
    unitPackPrice: 120,
    prescribedPackLabel: '1 Strip (5 Tablets)',
  },
  {
    id: 'rx-old-2',
    memberId: 'self',
    rxNumber: 'RX-2026-4102',
    name: 'Metformin Immediate Release',
    strength: '850 mg',
    form: 'Tablet',
    purpose: 'Replaced with 500mg SR',
    frequency: 'Twice Daily',
    timingLabel: 'After Meals',
    durationDays: 30,
    daysRemaining: 0,
    tabletsRemaining: 0,
    prescribedBy: 'Dr. Ravi Kumar',
    department: 'Endocrinology',
    prescribedDate: '15 Oct 2026',
    status: 'Discontinued',
    discontinuedReason: 'Superseded by Metformin SR 500mg on 21 Nov 2026',
    inStock: true,
    unitPackPrice: 110,
    prescribedPackLabel: '1 Strip (10 Tablets)',
  },
  {
    id: 'rx-m1',
    memberId: 'mother',
    rxNumber: 'RX-2026-4209',
    name: 'Amlodipine Besylate',
    strength: '5 mg',
    form: 'Tablet',
    purpose: 'Blood Pressure Control',
    frequency: 'Once Daily',
    timingLabel: 'After Breakfast',
    durationDays: 30,
    daysRemaining: 9,
    tabletsRemaining: 9,
    prescribedBy: 'Dr. Rajesh Iyer',
    department: 'Cardiology',
    prescribedDate: '04 Nov 2026',
    status: 'Active',
    inStock: true,
    unitPackPrice: 85,
    prescribedPackLabel: '1 Strip (15 Tablets)',
  },
  {
    id: 'rx-f1',
    memberId: 'father',
    rxNumber: 'RX-2026-4312',
    name: 'Clopidogrel',
    strength: '75 mg',
    form: 'Tablet',
    purpose: 'Cardiac Protection',
    frequency: 'Once Daily',
    timingLabel: 'After Breakfast',
    durationDays: 30,
    daysRemaining: 5,
    tabletsRemaining: 5,
    prescribedBy: 'Dr. Rajesh Iyer',
    department: 'Cardiology',
    prescribedDate: '01 Nov 2026',
    status: 'Active',
    inStock: true,
    unitPackPrice: 165,
    prescribedPackLabel: '1 Strip (15 Tablets)',
  },
];

const initialAppointments: PatientAppointment[] = [
  {
    id: 'APT-101',
    memberId: 'self',
    doctorName: 'Dr. Sarah Johnson',
    specialty: 'Internal Medicine',
    location: 'MedCore Main Campus, Wing B, Floor 2, Room 204',
    buildingDirections: [
      'Enter via Gate 1 (OPD Atrium)',
      'Take Elevator Bank B to Level 2',
      'Turn right past Pharmacy Counter -> Room 204',
    ],
    dateDisplay: 'Thu, 26 Nov 2026',
    isoDateTime: '2026-11-26T10:30:00',
    timeDisplay: '10:30 AM',
    mode: 'In-Person',
    status: 'Upcoming',
    tokenNumber: 14,
    queueAhead: 2,
    prepNote: 'Bring your recent fasting blood sugar logbook.',
    confirmed: true,
  },
  {
    id: 'APT-102',
    memberId: 'self',
    doctorName: 'Dr. Ravi Kumar',
    specialty: 'Endocrinology',
    location: 'MedCore Video Consult Room',
    buildingDirections: ['Join video room 5 minutes early using the button below.'],
    dateDisplay: 'Mon, 30 Nov 2026',
    isoDateTime: '2026-11-30T16:00:00',
    timeDisplay: '04:00 PM',
    mode: 'Video',
    status: 'Upcoming',
    prepNote: 'Keep your latest HbA1c lab report ready for review.',
    confirmed: false,
  },
  {
    id: 'APT-098',
    memberId: 'self',
    doctorName: 'Dr. Sarah Johnson',
    specialty: 'Internal Medicine',
    location: 'MedCore Main Campus, Wing B, Floor 2, Room 204',
    buildingDirections: ['Completed OPD Consultation'],
    dateDisplay: 'Thu, 12 Nov 2026',
    isoDateTime: '2026-11-12T11:00:00',
    timeDisplay: '11:00 AM',
    mode: 'In-Person',
    status: 'Completed',
  },
  {
    id: 'APT-091',
    memberId: 'self',
    doctorName: 'Dr. Arjun Mehta',
    specialty: 'Orthopedics',
    location: 'MedCore East Block, Level 1',
    buildingDirections: ['Rescheduled to next month'],
    dateDisplay: 'Wed, 04 Nov 2026',
    isoDateTime: '2026-11-04T09:30:00',
    timeDisplay: '09:30 AM',
    mode: 'In-Person',
    status: 'Cancelled',
  },
  {
    id: 'APT-M1',
    memberId: 'mother',
    doctorName: 'Dr. Rajesh Iyer',
    specialty: 'Cardiology',
    location: 'MedCore Heart Tower, Floor 3, Suite 302',
    buildingDirections: [
      'Enter via Heart Centre Entrance (Gate 2)',
      'Take Lift C directly to Floor 3',
      'Check in at Cardiology Reception Desk',
    ],
    dateDisplay: 'Fri, 27 Nov 2026',
    isoDateTime: '2026-11-27T11:15:00',
    timeDisplay: '11:15 AM',
    mode: 'In-Person',
    status: 'Upcoming',
    tokenNumber: 8,
    queueAhead: 1,
    prepNote: 'Ensure morning Amlodipine 5mg is taken before visit.',
    confirmed: true,
  },
];

const initialLabBookings: LabBooking[] = [
  {
    id: 'LAB-BK-1',
    memberId: 'self',
    testName: 'Fasting Lipid Profile & HbA1c',
    category: 'Diabetes & Heart',
    scheduledDate: 'Wed, 25 Nov 2026',
    slot: '07:30 AM - 08:30 AM',
    collectionType: 'Home Collection',
    fastingRequired: true,
    prepInstructions: [
      'Do not eat or drink anything except plain water for 10-12 hours before collection.',
      'Hold morning Metformin until after sample is drawn.',
    ],
    price: 890,
    status: 'Scheduled',
  },
];

const initialRecords: MedicalRecordDoc[] = [
  {
    id: 'REC-101',
    memberId: 'self',
    category: 'Lab Reports',
    title: 'HbA1c & Fasting Blood Sugar Panel',
    date: '20 Nov 2026',
    visitLabel: 'OPD Visit • Endocrinology',
    doctor: 'Dr. Ravi Kumar',
    department: 'Endocrinology',
    isNew: true,
    summary: 'HbA1c improved to 6.4% (down from 7.1%); Fasting glucose slightly above target.',
    plainLanguageNote: 'Great progress overall! Your 3-month average sugar is well controlled. Keep taking Metformin 500mg as updated.',
    labRows: [
      { parameter: 'HbA1c (Glycated Hemoglobin)', value: '6.4', unit: '%', range: '< 6.5%', flag: 'Normal' },
      { parameter: 'Fasting Blood Glucose', value: '108', unit: 'mg/dL', range: '70 - 99 mg/dL', flag: 'High' },
      { parameter: 'Serum Creatinine', value: '0.82', unit: 'mg/dL', range: '0.6 - 1.1 mg/dL', flag: 'Normal' },
    ],
  },
  {
    id: 'REC-102',
    memberId: 'self',
    category: 'Lab Reports',
    title: 'Complete Blood Count (CBC)',
    date: '14 Nov 2026',
    visitLabel: 'OPD Visit • Internal Medicine',
    doctor: 'Dr. Sarah Johnson',
    department: 'Internal Medicine',
    summary: 'Hemoglobin, WBC, and platelet counts all within healthy reference range.',
    plainLanguageNote: 'All blood counts look normal with no signs of infection or anemia.',
    labRows: [
      { parameter: 'Hemoglobin', value: '12.9', unit: 'g/dL', range: '12.0 - 15.5 g/dL', flag: 'Normal' },
      { parameter: 'Total WBC Count', value: '6,800', unit: '/µL', range: '4,000 - 11,000 /µL', flag: 'Normal' },
      { parameter: 'Platelet Count', value: '2,45,000', unit: '/µL', range: '1,50,000 - 4,50,000 /µL', flag: 'Normal' },
    ],
  },
  {
    id: 'REC-103',
    memberId: 'self',
    category: 'Radiology & Imaging',
    title: 'Chest X-Ray (PA View)',
    date: '12 Nov 2026',
    visitLabel: 'OPD Visit • Internal Medicine',
    doctor: 'Dr. Priya Nair (Radiologist)',
    department: 'Radiology',
    summary: 'Clear lung fields, normal cardiac silhouette, no pleural effusion.',
    plainLanguageNote: 'Normal chest X-ray with no signs of congestion or infection.',
    dicomStudyId: 'PACS-STUDY-882910',
  },
  {
    id: 'REC-104',
    memberId: 'self',
    category: 'Prescriptions',
    title: 'Digital Prescription RX-2026-4490',
    date: '21 Nov 2026',
    visitLabel: 'Endocrinology Review',
    doctor: 'Dr. Ravi Kumar',
    department: 'Endocrinology',
    summary: 'Updated Metformin SR 500mg Twice Daily; continued Atorvastatin 10mg.',
    plainLanguageNote: 'Signed digital prescription valid at MedCore Pharmacy & retail pharmacies.',
  },
  {
    id: 'REC-105',
    memberId: 'self',
    category: 'Discharge Summaries',
    title: 'Day-Care Observation Discharge Summary',
    date: '02 Oct 2026',
    visitLabel: 'Short Stay Observation',
    doctor: 'Dr. Sarah Johnson',
    department: 'Internal Medicine',
    summary: 'Discharged stable following acute viral fever and dehydration management.',
    plainLanguageNote: 'Follow hydration plan and finish prescribed course. Watch out for warning signs below.',
    dischargePlan: {
      followUpDate: 'Thu, 26 Nov 2026 (10:30 AM)',
      warningSigns: [
        'Fever above 101°F lasting more than 24 hours',
        'Persistent dizziness, chest discomfort, or inability to keep fluids down',
      ],
      activityDiet: [
        'Eat small balanced meals; avoid spicy/fried food before bedtime',
        'Aim for 2L water daily and 25 minutes light walking after dinner',
      ],
    },
  },
  {
    id: 'REC-M1',
    memberId: 'mother',
    category: 'Lab Reports',
    title: 'Lipid Profile & Kidney Function',
    date: '18 Nov 2026',
    visitLabel: 'Cardiology Review',
    doctor: 'Dr. Rajesh Iyer',
    department: 'Cardiology',
    isNew: true,
    summary: 'LDL Cholesterol 104 mg/dL; Potassium and Sodium stable on Amlodipine.',
    plainLanguageNote: 'Blood pressure medication is working well with healthy kidney markers.',
    labRows: [
      { parameter: 'LDL Cholesterol', value: '104', unit: 'mg/dL', range: '< 100 mg/dL', flag: 'High' },
      { parameter: 'Serum Potassium', value: '4.3', unit: 'mEq/L', range: '3.5 - 5.1 mEq/L', flag: 'Normal' },
    ],
  },
];

const initialNotifications: PatientNotification[] = [
  {
    id: 'n-1',
    memberId: 'self',
    category: 'medication',
    title: 'Dose Due Now: Vitamin D3 & Probiotic',
    message: 'Scheduled for After Lunch (01:30 PM). Tap Meds to log when taken.',
    timestamp: 'Just now',
    channel: 'Push + In-App',
    read: false,
    actionLabel: 'Open Meds',
    actionRoute: '/patient/medicines',
  },
  {
    id: 'n-2',
    memberId: 'self',
    category: 'lab',
    title: 'New Lab Report Ready: HbA1c Panel',
    message: 'Dr. Ravi Kumar reviewed your report. Tap to view values & plain summary.',
    timestamp: '25 mins ago',
    channel: 'Push + SMS',
    read: false,
    actionLabel: 'View Report',
    actionRoute: '/patient/records',
  },
  {
    id: 'n-3',
    memberId: 'self',
    category: 'prescription',
    title: 'Prescription Updated by Dr. Ravi Kumar',
    message: 'Metformin SR adjusted to 500mg Twice Daily. Your daily schedule has been updated.',
    timestamp: '2 hours ago',
    channel: 'Push + In-App',
    read: false,
    actionLabel: 'See Changes',
    actionRoute: '/patient/medicines',
  },
  {
    id: 'n-4',
    memberId: 'self',
    category: 'medication',
    title: 'Medicine Running Low: Pantoprazole 40mg',
    message: 'Only 3 tablets remaining (3 days left). Order refill from Hospital Pharmacy.',
    timestamp: 'Yesterday',
    channel: 'In-App',
    read: true,
    actionLabel: 'Order Refill',
    actionRoute: '/patient/medicines',
  },
  {
    id: 'n-5',
    memberId: 'self',
    category: 'appointment',
    title: 'Appointment Reminder: Dr. Sarah Johnson',
    message: 'Thu, 26 Nov at 10:30 AM (Wing B, Room 204). Bring fasting glucose log.',
    timestamp: 'Yesterday',
    channel: 'Push + SMS',
    read: true,
    actionLabel: 'View Visit',
    actionRoute: '/patient/appointments',
  },
];

const initialOrders: PharmacyOrder[] = [
  {
    id: 'ORD-7841',
    date: '22 Nov 2026',
    itemsSummary: 'Metformin SR 500mg (1 Strip), Vitamin D3 2000 IU (1 Bottle)',
    fulfillment: 'Hospital Pharmacy Pickup',
    totalAmount: 275,
    paymentMethod: 'UPI',
    stage: 'Ready at Counter 2',
    etaText: 'Ready for pickup at Ground Floor Pharmacy Counter 2 (Token #P-18)',
  },
  {
    id: 'ORD-7612',
    date: '05 Nov 2026',
    itemsSummary: 'Pantoprazole 40mg (1 Strip)',
    fulfillment: 'Home Delivery',
    totalAmount: 110,
    paymentMethod: 'Debit Card',
    stage: 'Delivered',
    etaText: 'Delivered on 05 Nov 2026 at 04:15 PM',
  },
];

const PatientContext = createContext<PatientContextType | undefined>(undefined);

export function PatientProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState<FamilyMember[]>(initialMembers);
  const [activeMemberId, setActiveMemberId] = useState<string>('self');
  const [largeTextMode, setLargeTextMode] = useState<boolean>(false);
  const [viewState, setViewState] = useState<ViewStateMode>('normal');
  const [biometricLock, setBiometricLock] = useState<boolean>(true);
  const [consents, setConsents] = useState({
    abdmShare: true,
    smsAlerts: true,
    pushMedReminders: true,
    caregiverVisibility: true,
  });

  const [caregivers, setCaregivers] = useState<CaregiverAccess[]>([
    {
      id: 'cg-1',
      name: 'Vikram Sharma',
      relation: 'Spouse',
      phone: '+91 98450 55412',
      canViewRecords: true,
      canLogMeds: true,
      canBookVisits: true,
      canPayBills: false,
    },
  ]);

  const [doses, setDoses] = useState<MedicationDose[]>(initialDoses);
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>(initialPrescriptions);
  const [appointments, setAppointments] = useState<PatientAppointment[]>(initialAppointments);
  const [labBookings, setLabBookings] = useState<LabBooking[]>(initialLabBookings);
  const [records] = useState<MedicalRecordDoc[]>(initialRecords);
  const [notifications, setNotifications] = useState<PatientNotification[]>(initialNotifications);
  const [orders, setOrders] = useState<PharmacyOrder[]>(initialOrders);

  const activeMember = members.find(m => m.id === activeMemberId) || members[0];

  const updateMemberContact = (memberId: string, mobile: string, address: string) => {
    setMembers(prev =>
      prev.map(m => (m.id === memberId ? { ...m, commMobile: mobile, commAddress: address } : m))
    );
  };

  const toggleConsent = (key: keyof typeof consents) => {
    setConsents(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleCaregiverPermission = (
    id: string,
    field: keyof Omit<CaregiverAccess, 'id' | 'name' | 'relation' | 'phone'>
  ) => {
    setCaregivers(prev => prev.map(c => (c.id === id ? { ...c, [field]: !c[field] } : c)));
  };

  const removeCaregiver = (id: string) => {
    setCaregivers(prev => prev.filter(c => c.id !== id));
  };

  const toggleDoseTaken = (doseId: string) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setDoses(prev =>
      prev.map(d => {
        if (d.id !== doseId) return d;
        if (d.status === 'taken') {
          return { ...d, status: 'due', takenAt: undefined };
        }
        return { ...d, status: 'taken', takenAt: nowTime };
      })
    );
  };

  const resolveMissedDose = (doseId: string, resolution: 'taken' | 'skipped') => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setDoses(prev =>
      prev.map(d => {
        if (d.id !== doseId) return d;
        if (resolution === 'taken') {
          return { ...d, status: 'taken', takenAt: `${nowTime} (Late)` };
        }
        return { ...d, status: 'upcoming', takenAt: undefined };
      })
    );
  };

  const requestRefill = (rxId: string) => {
    setPrescriptions(prev => prev.map(p => (p.id === rxId ? { ...p, refillRequested: true } : p)));
  };

  const bookAppointment = (apt: Omit<PatientAppointment, 'id'>) => {
    const created: PatientAppointment = {
      ...apt,
      id: `APT-${Math.floor(110 + Math.random() * 880)}`,
    };
    setAppointments(prev => [created, ...prev]);
    return created;
  };

  const cancelAppointment = (id: string) => {
    setAppointments(prev => prev.map(a => (a.id === id ? { ...a, status: 'Cancelled' } : a)));
  };

  const rescheduleAppointment = (
    id: string,
    newDateDisplay: string,
    newTimeDisplay: string,
    newIso: string
  ) => {
    setAppointments(prev =>
      prev.map(a =>
        a.id === id
          ? {
              ...a,
              dateDisplay: newDateDisplay,
              timeDisplay: newTimeDisplay,
              isoDateTime: newIso,
              status: 'Rescheduled',
            }
          : a
      )
    );
  };

  const confirmAppointment = (id: string) => {
    setAppointments(prev => prev.map(a => (a.id === id ? { ...a, confirmed: true } : a)));
  };

  const bookLabTest = (lab: Omit<LabBooking, 'id' | 'status'>) => {
    setLabBookings(prev => [
      { ...lab, id: `LAB-BK-${Date.now().toString().slice(-3)}`, status: 'Scheduled' },
      ...prev,
    ]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const placePharmacyOrder = (order: Omit<PharmacyOrder, 'id' | 'date' | 'stage'>) => {
    const created: PharmacyOrder = {
      ...order,
      id: `ORD-${Math.floor(7900 + Math.random() * 1900)}`,
      date: 'Today',
      stage: 'Pharmacist Verified',
    };
    setOrders(prev => [created, ...prev]);
    return created;
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <PatientContext.Provider
      value={{
        members,
        activeMemberId,
        setActiveMemberId,
        activeMember,
        updateMemberContact,
        largeTextMode,
        setLargeTextMode,
        viewState,
        setViewState,
        biometricLock,
        setBiometricLock,
        consents,
        toggleConsent,
        caregivers,
        toggleCaregiverPermission,
        removeCaregiver,
        doses,
        toggleDoseTaken,
        resolveMissedDose,
        prescriptions,
        requestRefill,
        appointments,
        bookAppointment,
        cancelAppointment,
        rescheduleAppointment,
        confirmAppointment,
        labBookings,
        bookLabTest,
        records,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        orders,
        placePharmacyOrder,
      }}
    >
      {children}
    </PatientContext.Provider>
  );
}

export function usePatient() {
  const ctx = useContext(PatientContext);
  if (!ctx) throw new Error('usePatient must be used within PatientProvider');
  return ctx;
}
