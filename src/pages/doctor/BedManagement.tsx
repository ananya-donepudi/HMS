import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BedDouble, 
  ArrowLeft, 
  Activity, 
  CheckCircle2, 
  ChevronRight, 
  X, 
  ExternalLink,
  Layers,
  Filter,
  User,
  Stethoscope,
  Info
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { useDoctor } from '@/src/context/DoctorContext';

export interface BedPatientSummary {
  id: string;
  name: string;
  uhid: string;
  age: number;
  gender: string;
  doctor: string;
  admissionDate: string;
  diagnosis: string;
  summaryLine1: string;
  summaryLine2: string;
}

export interface BedItem {
  id: string;
  bedNo: string;
  roomName: string;
  isOccupied: boolean;
  patient?: BedPatientSummary;
}

export interface RoomItem {
  id: string;
  name: string;
  type: string;
  beds: BedItem[];
}

export interface FloorItem {
  id: string;
  name: string;
  title: string;
  wardType: string;
  totalBeds: number;
  occupied: number;
  empty: number;
  rooms: RoomItem[];
}

export function BedManagement() {
  const navigate = useNavigate();
  const { patients } = useDoctor();

  // Selected floor state: when a floor card is clicked, user redirects to floor bed details
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null);
  
  // Floating message box state for clicked occupied bed
  const [activeFloatingBed, setActiveFloatingBed] = useState<BedItem | null>(null);
  const [popoverPosition, setPopoverPosition] = useState<{ x: number; y: number } | null>(null);
  
  // Room filter inside floor
  const [selectedRoomFilter, setSelectedRoomFilter] = useState<string>('All');

  // Beds data structure mapped across 4 floors
  const floors: FloorItem[] = [
    {
      id: 'floor-1',
      name: 'Floor 1',
      title: 'Floor 1 (General Ward)',
      wardType: 'General Ward',
      totalBeds: 24,
      occupied: 16,
      empty: 8,
      rooms: [
        {
          id: 'room-101',
          name: 'Room 101',
          type: 'General Male Bay',
          beds: [
            {
              id: '101-A',
              bedNo: '101-A',
              roomName: 'Room 101',
              isOccupied: true,
              patient: {
                id: 'P-1003',
                name: 'Amit Kumar',
                uhid: 'UHID-1003',
                age: 28,
                gender: 'M',
                doctor: 'Dr. Smith',
                admissionDate: 'Today, 08:30 AM',
                diagnosis: 'Dengue Fever',
                summaryLine1: 'Admitted with acute Dengue Fever; platelet count stable at 95,000.',
                summaryLine2: 'Hemodynamically stable on IV hydration; afebrile for past 18 hours.'
              }
            },
            {
              id: '101-B',
              bedNo: '101-B',
              roomName: 'Room 101',
              isOccupied: false
            },
            {
              id: '101-C',
              bedNo: '101-C',
              roomName: 'Room 101',
              isOccupied: true,
              patient: {
                id: 'P-1025',
                name: 'Suresh Patil',
                uhid: 'UHID-1025',
                age: 44,
                gender: 'M',
                doctor: 'Dr. Smith',
                admissionDate: 'Yesterday, 04:00 PM',
                diagnosis: 'Acute Gastroenteritis',
                summaryLine1: 'Admitted with dehydration; oral tolerance restoring steadily.',
                summaryLine2: 'Electrolytes normalized; pending final discharge clearance.'
              }
            },
            {
              id: '101-D',
              bedNo: '101-D',
              roomName: 'Room 101',
              isOccupied: false
            }
          ]
        },
        {
          id: 'room-102',
          name: 'Room 102',
          type: 'General Female Bay',
          beds: [
            {
              id: '102-A',
              bedNo: '102-A',
              roomName: 'Room 102',
              isOccupied: false
            },
            {
              id: '102-B',
              bedNo: '102-B',
              roomName: 'Room 102',
              isOccupied: true,
              patient: {
                id: 'P-1010',
                name: 'Kavita Rao',
                uhid: 'UHID-1010',
                age: 35,
                gender: 'F',
                doctor: 'Dr. Smith',
                admissionDate: 'Today, 09:15 AM',
                diagnosis: 'Viral Gastroenteritis',
                summaryLine1: 'Viral gastroenteritis with mild dehydration responding to antiemetics.',
                summaryLine2: 'Tolerating soft diet; blood work shows no severe infection markers.'
              }
            },
            {
              id: '102-C',
              bedNo: '102-C',
              roomName: 'Room 102',
              isOccupied: true,
              patient: {
                id: 'P-1026',
                name: 'Radha Mohan',
                uhid: 'UHID-1026',
                age: 52,
                gender: 'F',
                doctor: 'Dr. Smith',
                admissionDate: 'Yesterday, 02:00 PM',
                diagnosis: 'Type 2 Diabetes / Hyperglycemia',
                summaryLine1: 'Admitted for insulin titration; fasting blood glucose now 138 mg/dL.',
                summaryLine2: 'No ketonuria; endocrinology consult completed with diet counseling.'
              }
            },
            {
              id: '102-D',
              bedNo: '102-D',
              roomName: 'Room 102',
              isOccupied: false
            }
          ]
        },
        {
          id: 'room-103',
          name: 'Room 103',
          type: 'Post-Op Recovery',
          beds: [
            {
              id: '103-A',
              bedNo: '103-A',
              roomName: 'Room 103',
              isOccupied: true,
              patient: {
                id: 'P-1027',
                name: 'Harish Mehta',
                uhid: 'UHID-1027',
                age: 61,
                gender: 'M',
                doctor: 'Dr. Adams',
                admissionDate: '2 days ago',
                diagnosis: 'Inguinal Hernia Repair',
                summaryLine1: 'Post-op day 2 after uneventful mesh repair; surgical site clean.',
                summaryLine2: 'Ambulatory without assistance; oral analgesics managing pain well.'
              }
            },
            {
              id: '103-B',
              bedNo: '103-B',
              roomName: 'Room 103',
              isOccupied: true,
              patient: {
                id: 'P-1028',
                name: 'Pooja Verma',
                uhid: 'UHID-1028',
                age: 38,
                gender: 'F',
                doctor: 'Dr. Smith',
                admissionDate: 'Yesterday, 11:00 AM',
                diagnosis: 'Laparoscopic Cholecystectomy',
                summaryLine1: 'Day 1 post-op laparoscopic surgery; bowel sounds active.',
                summaryLine2: 'Drain output minimal (<20ml); discharge expected tomorrow.'
              }
            },
            {
              id: '103-C',
              bedNo: '103-C',
              roomName: 'Room 103',
              isOccupied: false
            },
            {
              id: '103-D',
              bedNo: '103-D',
              roomName: 'Room 103',
              isOccupied: true,
              patient: {
                id: 'P-1029',
                name: 'Sunil Chawla',
                uhid: 'UHID-1029',
                age: 49,
                gender: 'M',
                doctor: 'Dr. Smith',
                admissionDate: 'Today, 07:00 AM',
                diagnosis: 'Cellulitis Right Leg',
                summaryLine1: 'IV Cefazolin ongoing for lower limb cellulitis; erythema margin marked.',
                summaryLine2: 'Swelling reduced; afebrile with normal inflammatory markers.'
              }
            }
          ]
        },
        {
          id: 'room-104',
          name: 'Room 104',
          type: 'Observation Bay',
          beds: [
            {
              id: '104-A',
              bedNo: '104-A',
              roomName: 'Room 104',
              isOccupied: true,
              patient: {
                id: 'P-1030',
                name: 'Vikram Sethi',
                uhid: 'UHID-1030',
                age: 57,
                gender: 'M',
                doctor: 'Dr. Smith',
                admissionDate: 'Yesterday',
                diagnosis: 'Hypertensive Urgency',
                summaryLine1: 'Blood pressure stabilized from 195/110 to 132/84 on Amlodipine.',
                summaryLine2: 'ECG and cardiac enzymes normal; scheduled for morning discharge.'
              }
            },
            {
              id: '104-B',
              bedNo: '104-B',
              roomName: 'Room 104',
              isOccupied: false
            },
            {
              id: '104-C',
              bedNo: '104-C',
              roomName: 'Room 104',
              isOccupied: true,
              patient: {
                id: 'P-1031',
                name: 'Geeta Sen',
                uhid: 'UHID-1031',
                age: 63,
                gender: 'F',
                doctor: 'Dr. Smith',
                admissionDate: 'Today, 10:00 AM',
                diagnosis: 'Bronchial Asthma Exacerbation',
                summaryLine1: 'Nebulization protocol underway; wheezing resolved in bilateral bases.',
                summaryLine2: 'Room air oxygen saturation steady at 97%; oral steroids continued.'
              }
            },
            {
              id: '104-D',
              bedNo: '104-D',
              roomName: 'Room 104',
              isOccupied: false
            }
          ]
        },
        {
          id: 'room-105',
          name: 'Room 105',
          type: 'Pre-Op General',
          beds: [
            {
              id: '105-A',
              bedNo: '105-A',
              roomName: 'Room 105',
              isOccupied: true,
              patient: {
                id: 'P-1016',
                name: 'Karthik Reddy',
                uhid: 'UHID-1016',
                age: 38,
                gender: 'M',
                doctor: 'Dr. Smith',
                admissionDate: 'Today, 06:45 AM',
                diagnosis: 'Appendicitis (Pre-op)',
                summaryLine1: 'Acute appendicitis prepped for OT-1 laparoscopic surgery at 02:00 PM.',
                summaryLine2: 'NPO protocol strictly maintained; pre-anesthesia clearance complete.'
              }
            },
            {
              id: '105-B',
              bedNo: '105-B',
              roomName: 'Room 105',
              isOccupied: true,
              patient: {
                id: 'P-1032',
                name: 'Manoj Pillai',
                uhid: 'UHID-1032',
                age: 45,
                gender: 'M',
                doctor: 'Dr. Smith',
                admissionDate: 'Today, 08:00 AM',
                diagnosis: 'Cholelithiasis',
                summaryLine1: 'Ultrasound confirmed gallstones; scheduled for elective surgery.',
                summaryLine2: 'Liver function tests normal; IV maintenance fluid infusing.'
              }
            },
            {
              id: '105-C',
              bedNo: '105-C',
              roomName: 'Room 105',
              isOccupied: true,
              patient: {
                id: 'P-1033',
                name: 'Alok Nath',
                uhid: 'UHID-1033',
                age: 50,
                gender: 'M',
                doctor: 'Dr. Smith',
                admissionDate: 'Yesterday, 06:00 PM',
                diagnosis: 'Renal Colic (Left)',
                summaryLine1: 'Left ureteric calculus (4mm); pain managed with IV antispasmodics.',
                summaryLine2: 'Hydration therapy ongoing; urine output satisfactory (>1500ml).'
              }
            },
            {
              id: '105-D',
              bedNo: '105-D',
              roomName: 'Room 105',
              isOccupied: true,
              patient: {
                id: 'P-1034',
                name: 'Devraj Anand',
                uhid: 'UHID-1034',
                age: 34,
                gender: 'M',
                doctor: 'Dr. Smith',
                admissionDate: 'Today, 09:30 AM',
                diagnosis: 'Perianal Abscess',
                summaryLine1: 'Incision & drainage planned under local anesthesia this afternoon.',
                summaryLine2: 'Antibiotic therapy initiated; baseline hematology in normal range.'
              }
            }
          ]
        },
        {
          id: 'room-106',
          name: 'Room 106',
          type: 'Step-down Bay',
          beds: [
            {
              id: '106-A',
              bedNo: '106-A',
              roomName: 'Room 106',
              isOccupied: false
            },
            {
              id: '106-B',
              bedNo: '106-B',
              roomName: 'Room 106',
              isOccupied: true,
              patient: {
                id: 'P-1035',
                name: 'Tarun Joshi',
                uhid: 'UHID-1035',
                age: 53,
                gender: 'M',
                doctor: 'Dr. Smith',
                admissionDate: '3 days ago',
                diagnosis: 'Pneumonia (Resolving)',
                summaryLine1: 'Shifted from ICU; afebrile for 48 hours on oral step-down antibiotics.',
                summaryLine2: 'Chest X-ray shows significant infiltrate clearance; ambulating well.'
              }
            },
            {
              id: '106-C',
              bedNo: '106-C',
              roomName: 'Room 106',
              isOccupied: true,
              patient: {
                id: 'P-1036',
                name: 'Naveen Goyal',
                uhid: 'UHID-1036',
                age: 40,
                gender: 'M',
                doctor: 'Dr. Smith',
                admissionDate: '2 days ago',
                diagnosis: 'Acute Pancreatitis (Mild)',
                summaryLine1: 'Serum amylase and lipase returning to normal; pain free for 24h.',
                summaryLine2: 'Clear liquid diet introduced without abdominal distress.'
              }
            },
            {
              id: '106-D',
              bedNo: '106-D',
              roomName: 'Room 106',
              isOccupied: false
            }
          ]
        }
      ]
    },
    {
      id: 'floor-2',
      name: 'Floor 2',
      title: 'Floor 2 (ICU)',
      wardType: 'Intensive Care Unit (ICU)',
      totalBeds: 16,
      occupied: 12,
      empty: 4,
      rooms: [
        {
          id: 'room-201',
          name: 'ICU Bay 1',
          type: 'Coronary Care Pod',
          beds: [
            {
              id: '201-ICU',
              bedNo: '201-ICU',
              roomName: 'ICU Bay 1',
              isOccupied: true,
              patient: {
                id: 'P-1037',
                name: 'Gopal Krishnan',
                uhid: 'UHID-1037',
                age: 68,
                gender: 'M',
                doctor: 'Dr. Adams',
                admissionDate: 'Yesterday, 11:30 PM',
                diagnosis: 'Acute Coronary Syndrome',
                summaryLine1: 'Continuous hemodynamic monitoring; troponin levels trending down.',
                summaryLine2: 'Dual antiplatelet and heparin infusion running without bleeding.'
              }
            },
            {
              id: '202-ICU',
              bedNo: '202-ICU',
              roomName: 'ICU Bay 1',
              isOccupied: false
            },
            {
              id: '203-ICU',
              bedNo: '203-ICU',
              roomName: 'ICU Bay 1',
              isOccupied: true,
              patient: {
                id: 'P-1038',
                name: 'Bimal Roy',
                uhid: 'UHID-1038',
                age: 72,
                gender: 'M',
                doctor: 'Dr. Adams',
                admissionDate: '2 days ago',
                diagnosis: 'Decompensated Heart Failure',
                summaryLine1: 'IV furosemide diuresis ongoing; net negative 1400ml in 24 hours.',
                summaryLine2: 'Orthopnea resolved, peripheral edema noticeably decreased.'
              }
            },
            {
              id: '204-ICU',
              bedNo: '204-ICU',
              roomName: 'ICU Bay 1',
              isOccupied: true,
              patient: {
                id: 'P-1006',
                name: 'Sunita Devi',
                uhid: 'UHID-1006',
                age: 62,
                gender: 'F',
                doctor: 'Dr. Adams',
                admissionDate: 'Yesterday, 03:00 PM',
                diagnosis: 'Post-op Observation (Cardiac)',
                summaryLine1: 'Day 1 post-CABG; extubated successfully and maintaining 98% on 2L O2.',
                summaryLine2: 'Inotropic support weaned off completely; telemetry sinus rhythm.'
              }
            }
          ]
        },
        {
          id: 'room-202',
          name: 'ICU Bay 2',
          type: 'Critical Care Pod',
          beds: [
            {
              id: '205-ICU',
              bedNo: '205-ICU',
              roomName: 'ICU Bay 2',
              isOccupied: true,
              patient: {
                id: 'P-1012',
                name: 'Lakshmi Iyer',
                uhid: 'UHID-1012',
                age: 65,
                gender: 'F',
                doctor: 'Dr. Adams',
                admissionDate: 'Yesterday, 07:00 PM',
                diagnosis: 'Myocardial Infarction',
                summaryLine1: 'Post-primary PCI to LAD with drug-eluting stent; chest pain free.',
                summaryLine2: 'Echocardiogram EF 48%; vitals stable, transfer to step-down tomorrow.'
              }
            },
            {
              id: '206-ICU',
              bedNo: '206-ICU',
              roomName: 'ICU Bay 2',
              isOccupied: true,
              patient: {
                id: 'P-1018',
                name: 'Divya Kapoor',
                uhid: 'UHID-1018',
                age: 41,
                gender: 'F',
                doctor: 'Dr. Adams',
                admissionDate: 'Today, 02:00 AM',
                diagnosis: 'Severe Pneumonia / ARDS',
                summaryLine1: 'Severe viral pneumonia on HFNC (High Flow Nasal Cannula) FiO2 45%.',
                summaryLine2: 'Arterial blood gas shows PaO2 84 mmHg; procalcitonin declining.'
              }
            },
            {
              id: '207-ICU',
              bedNo: '207-ICU',
              roomName: 'ICU Bay 2',
              isOccupied: false
            },
            {
              id: '208-ICU',
              bedNo: '208-ICU',
              roomName: 'ICU Bay 2',
              isOccupied: true,
              patient: {
                id: 'P-1039',
                name: 'Kishore Trivedi',
                uhid: 'UHID-1039',
                age: 58,
                gender: 'M',
                doctor: 'Dr. Adams',
                admissionDate: '2 days ago',
                diagnosis: 'Septic Shock (Urosepsis)',
                summaryLine1: 'Lactate cleared (<1.5 mmol/L); Noradrenaline infusion discontinued.',
                summaryLine2: 'Urine culture sensitive to Meropenem; fever lysed for 24h.'
              }
            }
          ]
        },
        {
          id: 'room-203',
          name: 'ICU Bay 3',
          type: 'Neuro-Trauma Pod',
          beds: [
            {
              id: '209-ICU',
              bedNo: '209-ICU',
              roomName: 'ICU Bay 3',
              isOccupied: true,
              patient: {
                id: 'P-1040',
                name: 'Deepak Varma',
                uhid: 'UHID-1040',
                age: 33,
                gender: 'M',
                doctor: 'Dr. Adams',
                admissionDate: '3 days ago',
                diagnosis: 'Traumatic Brain Injury (Concussion)',
                summaryLine1: 'GCS score 15/15; repeat brain CT shows complete resorption of contusion.',
                summaryLine2: 'Neurological examination intact; ready for transfer to floor ward.'
              }
            },
            {
              id: '210-ICU',
              bedNo: '210-ICU',
              roomName: 'ICU Bay 3',
              isOccupied: true,
              patient: {
                id: 'P-1041',
                name: 'Rajendra Prasad',
                uhid: 'UHID-1041',
                age: 69,
                gender: 'M',
                doctor: 'Dr. Adams',
                admissionDate: 'Yesterday, 04:30 PM',
                diagnosis: 'Ischemic Stroke (MCA)',
                summaryLine1: 'Post-thrombolytic monitoring; NIHSS score improved from 11 to 4.',
                summaryLine2: 'Speech clear, motor power 4+/5 in right extremities; no hemorrhagic transformation.'
              }
            },
            {
              id: '211-ICU',
              bedNo: '211-ICU',
              roomName: 'ICU Bay 3',
              isOccupied: true,
              patient: {
                id: 'P-1042',
                name: 'Usha Rani',
                uhid: 'UHID-1042',
                age: 56,
                gender: 'F',
                doctor: 'Dr. Adams',
                admissionDate: 'Today, 05:00 AM',
                diagnosis: 'Diabetic Ketoacidosis',
                summaryLine1: 'Blood pH normalized to 7.38; anion gap closed on regular insulin pump.',
                summaryLine2: 'Subcutaneous insulin transition scheduled for noon round.'
              }
            },
            {
              id: '212-ICU',
              bedNo: '212-ICU',
              roomName: 'ICU Bay 3',
              isOccupied: false
            }
          ]
        },
        {
          id: 'room-204',
          name: 'ICU Isolation',
          type: 'Negative Pressure Unit',
          beds: [
            {
              id: '213-ICU',
              bedNo: '213-ICU',
              roomName: 'ICU Isolation',
              isOccupied: true,
              patient: {
                id: 'P-1043',
                name: 'Faizan Ahmed',
                uhid: 'UHID-1043',
                age: 47,
                gender: 'M',
                doctor: 'Dr. Adams',
                admissionDate: '4 days ago',
                diagnosis: 'Pulmonary Tuberculosis / Cavitary',
                summaryLine1: 'Airborne isolation strictly enforced; 4-drug ATT therapy ongoing.',
                summaryLine2: 'Hemoptysis ceased; sputum smear AFB load reducing.'
              }
            },
            {
              id: '214-ICU',
              bedNo: '214-ICU',
              roomName: 'ICU Isolation',
              isOccupied: true,
              patient: {
                id: 'P-1044',
                name: 'Kamla Bai',
                uhid: 'UHID-1044',
                age: 70,
                gender: 'F',
                doctor: 'Dr. Adams',
                admissionDate: 'Yesterday',
                diagnosis: 'MDR Klebsiella Bacteremia',
                summaryLine1: 'Contact precautions maintained; Colistin regimen titrated for CrCl.',
                summaryLine2: 'Repeat blood cultures taken today; hemodynamics stable.'
              }
            },
            {
              id: '215-ICU',
              bedNo: '215-ICU',
              roomName: 'ICU Isolation',
              isOccupied: true,
              patient: {
                id: 'P-1045',
                name: 'Sanjeev Khanna',
                uhid: 'UHID-1045',
                age: 51,
                gender: 'M',
                doctor: 'Dr. Adams',
                admissionDate: '2 days ago',
                diagnosis: 'Acute Renal Failure on CRRT',
                summaryLine1: 'Continuous veno-venous hemodialysis ongoing; urea 64 mg/dL.',
                summaryLine2: 'Electrolyte balance achieved; urine output gradually returning.'
              }
            },
            {
              id: '216-ICU',
              bedNo: '216-ICU',
              roomName: 'ICU Isolation',
              isOccupied: false
            }
          ]
        }
      ]
    },
    {
      id: 'floor-3',
      name: 'Floor 3',
      title: 'Floor 3 (Maternity)',
      wardType: 'Maternity & Obstetrics',
      totalBeds: 16,
      occupied: 11,
      empty: 5,
      rooms: [
        {
          id: 'room-301',
          name: 'Maternity Suite 301',
          type: 'Labor & Delivery',
          beds: [
            {
              id: '301-M',
              bedNo: '301-M',
              roomName: 'Suite 301',
              isOccupied: true,
              patient: {
                id: 'P-1046',
                name: 'Aishwarya Roy',
                uhid: 'UHID-1046',
                age: 26,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Today, 06:00 AM',
                diagnosis: 'Active Labor (Primigravida)',
                summaryLine1: 'Active labor at 39 weeks; cervical dilation 6cm, intact membranes.',
                summaryLine2: 'Fetal heart tracing category 1; epidural analgesia effective.'
              }
            },
            {
              id: '302-M',
              bedNo: '302-M',
              roomName: 'Suite 301',
              isOccupied: false
            },
            {
              id: '303-M',
              bedNo: '303-M',
              roomName: 'Suite 301',
              isOccupied: true,
              patient: {
                id: 'P-1047',
                name: 'Shweta Mukherjee',
                uhid: 'UHID-1047',
                age: 31,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Today, 07:30 AM',
                diagnosis: 'Labor Induction (Post-dates)',
                summaryLine1: 'PGE2 gel induction started for 40+4 weeks pregnancy.',
                summaryLine2: 'Mild regular contractions established; reactive NST.'
              }
            },
            {
              id: '304-M',
              bedNo: '304-M',
              roomName: 'Suite 301',
              isOccupied: false
            }
          ]
        },
        {
          id: 'room-302',
          name: 'Maternity Suite 302',
          type: 'Postnatal Care',
          beds: [
            {
              id: '305-M',
              bedNo: '305-M',
              roomName: 'Suite 302',
              isOccupied: true,
              patient: {
                id: 'P-1008',
                name: 'Meena Singh',
                uhid: 'UHID-1008',
                age: 29,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Yesterday, 10:00 AM',
                diagnosis: 'Post-delivery observation',
                summaryLine1: 'Spontaneous normal vaginal delivery of healthy girl (3.1 kg).',
                summaryLine2: 'Postpartum recovery smooth; breastfeeding established successfully.'
              }
            },
            {
              id: '306-M',
              bedNo: '306-M',
              roomName: 'Suite 302',
              isOccupied: true,
              patient: {
                id: 'P-1020',
                name: 'Anita Joshi',
                uhid: 'UHID-1020',
                age: 27,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Yesterday, 03:00 PM',
                diagnosis: 'Pre-term labor observation',
                summaryLine1: 'Threatened preterm labor at 33 weeks arrested after tocolysis.',
                summaryLine2: 'Betamethasone course completed for fetal lung maturity; vitals stable.'
              }
            },
            {
              id: '307-M',
              bedNo: '307-M',
              roomName: 'Suite 302',
              isOccupied: true,
              patient: {
                id: 'P-1048',
                name: 'Priyanka Das',
                uhid: 'UHID-1048',
                age: 32,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: '2 days ago',
                diagnosis: 'LSCS Day 2 Recovery',
                summaryLine1: 'Post lower segment cesarean section; surgical dressing clean and dry.',
                summaryLine2: 'Catheter removed; passing urine normally and ambulating freely.'
              }
            },
            {
              id: '308-M',
              bedNo: '308-M',
              roomName: 'Suite 302',
              isOccupied: false
            }
          ]
        },
        {
          id: 'room-303',
          name: 'Maternity Suite 303',
          type: 'High Risk Pregnancy',
          beds: [
            {
              id: '309-M',
              bedNo: '309-M',
              roomName: 'Suite 303',
              isOccupied: true,
              patient: {
                id: 'P-1049',
                name: 'Neelam Bagga',
                uhid: 'UHID-1049',
                age: 34,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Yesterday',
                diagnosis: 'Gestational Hypertension',
                summaryLine1: 'Blood pressure controlled at 128/82 on Labetalol 200mg BD.',
                summaryLine2: 'Urinary protein-creatinine ratio 0.18; Doppler velocimetry normal.'
              }
            },
            {
              id: '310-M',
              bedNo: '310-M',
              roomName: 'Suite 303',
              isOccupied: true,
              patient: {
                id: 'P-1050',
                name: 'Kiran Bala',
                uhid: 'UHID-1050',
                age: 28,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: '3 days ago',
                diagnosis: 'Gestational Diabetes Mellitus',
                summaryLine1: 'Pre-prandial blood sugars 88-96 mg/dL on dietary protocol.',
                summaryLine2: 'Fetal growth scan consistent with 36 weeks gestational age.'
              }
            },
            {
              id: '311-M',
              bedNo: '311-M',
              roomName: 'Suite 303',
              isOccupied: true,
              patient: {
                id: 'P-1051',
                name: 'Shashi Prabha',
                uhid: 'UHID-1051',
                age: 36,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Today, 08:00 AM',
                diagnosis: 'Placenta Previa (Grade II)',
                summaryLine1: 'Complete bed rest advised; no active vaginal bleeding observed.',
                summaryLine2: 'Hemoglobin 11.2 g/dL; blood crossmatched and kept on reserve.'
              }
            },
            {
              id: '312-M',
              bedNo: '312-M',
              roomName: 'Suite 303',
              isOccupied: false
            }
          ]
        },
        {
          id: 'room-304',
          name: 'Maternity Suite 304',
          type: 'Gynecology Surgery',
          beds: [
            {
              id: '313-M',
              bedNo: '313-M',
              roomName: 'Suite 304',
              isOccupied: true,
              patient: {
                id: 'P-1052',
                name: 'Madhavi Latha',
                uhid: 'UHID-1052',
                age: 48,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Yesterday',
                diagnosis: 'Total Abdominal Hysterectomy',
                summaryLine1: 'Day 1 post-op TAH for symptomatic uterine fibroids; vitals stable.',
                summaryLine2: 'Pain well controlled on PCA; IV antibiotics continuing.'
              }
            },
            {
              id: '314-M',
              bedNo: '314-M',
              roomName: 'Suite 304',
              isOccupied: true,
              patient: {
                id: 'P-1053',
                name: 'Renu Saxena',
                uhid: 'UHID-1053',
                age: 42,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Today, 07:15 AM',
                diagnosis: 'Ovarian Cystectomy',
                summaryLine1: 'Laparoscopic removal of right dermoid cyst completed this morning.',
                summaryLine2: 'Patient fully conscious and oriented in recovery room.'
              }
            },
            {
              id: '315-M',
              bedNo: '315-M',
              roomName: 'Suite 304',
              isOccupied: true,
              patient: {
                id: 'P-1054',
                name: 'Bhavna Parekh',
                uhid: 'UHID-1054',
                age: 39,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: '2 days ago',
                diagnosis: 'Ectopic Pregnancy (Salpingectomy)',
                summaryLine1: 'Laparoscopic right salpingectomy; serial beta-hCG dropping rapidly.',
                summaryLine2: 'Hemoglobin stable at 10.8 g/dL; discharge cleared for today.'
              }
            },
            {
              id: '316-M',
              bedNo: '316-M',
              roomName: 'Suite 304',
              isOccupied: false
            }
          ]
        }
      ]
    },
    {
      id: 'floor-4',
      name: 'Floor 4',
      title: 'Floor 4 (Pediatrics)',
      wardType: 'Pediatric General & Step-Down',
      totalBeds: 16,
      occupied: 10,
      empty: 6,
      rooms: [
        {
          id: 'room-401',
          name: 'Pedia Bay A',
          type: 'Respiratory & Infections',
          beds: [
            {
              id: '401-P',
              bedNo: '401-P',
              roomName: 'Pedia Bay A',
              isOccupied: true,
              patient: {
                id: 'P-1014',
                name: 'Aarav Nair',
                uhid: 'UHID-1014',
                age: 12,
                gender: 'M',
                doctor: 'Dr. Johnson',
                admissionDate: 'Yesterday, 08:30 PM',
                diagnosis: 'Acute asthma exacerbation',
                summaryLine1: 'Acute asthma exacerbation triggered by viral URI; chest clear.',
                summaryLine2: 'SpO2 99% on room air; stepped down to metered dose inhaler with spacer.'
              }
            },
            {
              id: '402-P',
              bedNo: '402-P',
              roomName: 'Pedia Bay A',
              isOccupied: false
            },
            {
              id: '403-P',
              bedNo: '403-P',
              roomName: 'Pedia Bay A',
              isOccupied: true,
              patient: {
                id: 'P-1055',
                name: 'Ananya Deshmukh',
                uhid: 'UHID-1055',
                age: 8,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Today, 06:30 AM',
                diagnosis: 'Bronchopneumonia',
                summaryLine1: 'IV ampicillin and gentamycin started; fever spike reduced to 99.2°F.',
                summaryLine2: 'Oral hydration encouraging; mother educated on steam inhalation.'
              }
            },
            {
              id: '404-P',
              bedNo: '404-P',
              roomName: 'Pedia Bay A',
              isOccupied: false
            }
          ]
        },
        {
          id: 'room-402',
          name: 'Pedia Bay B',
          type: 'Gastro & Dehydration',
          beds: [
            {
              id: '405-P',
              bedNo: '405-P',
              roomName: 'Pedia Bay B',
              isOccupied: true,
              patient: {
                id: 'P-1056',
                name: 'Vivaan Bhatia',
                uhid: 'UHID-1056',
                age: 4,
                gender: 'M',
                doctor: 'Dr. Johnson',
                admissionDate: 'Yesterday',
                diagnosis: 'Acute Rotavirus Enteritis',
                summaryLine1: 'Dehydration corrected with WHO ORS and maintenance IV fluids.',
                summaryLine2: 'Stool frequency decreased from 8 to 2 per day; playful and alert.'
              }
            },
            {
              id: '406-P',
              bedNo: '406-P',
              roomName: 'Pedia Bay B',
              isOccupied: true,
              patient: {
                id: 'P-1057',
                name: 'Ishaan Chopra',
                uhid: 'UHID-1057',
                age: 6,
                gender: 'M',
                doctor: 'Dr. Johnson',
                admissionDate: 'Today, 09:00 AM',
                diagnosis: 'Mesenteric Adenitis',
                summaryLine1: 'Abdominal ultrasound ruled out appendicitis; conservative management.',
                summaryLine2: 'Pain relieved with Paracetamol; accepting curd-rice diet.'
              }
            },
            {
              id: '407-P',
              bedNo: '407-P',
              roomName: 'Pedia Bay B',
              isOccupied: false
            },
            {
              id: '408-P',
              bedNo: '408-P',
              roomName: 'Pedia Bay B',
              isOccupied: true,
              patient: {
                id: 'P-1058',
                name: 'Myra Singhania',
                uhid: 'UHID-1058',
                age: 5,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: '2 days ago',
                diagnosis: 'Febrile Seizure (Simple)',
                summaryLine1: 'Single episode febrile seizure; neurological workup normal.',
                summaryLine2: 'Afebrile for 24 hours on oral antipyretics; EEG non-epileptiform.'
              }
            }
          ]
        },
        {
          id: 'room-403',
          name: 'Pedia Bay C',
          type: 'Pediatric Surgery',
          beds: [
            {
              id: '409-P',
              bedNo: '409-P',
              roomName: 'Pedia Bay C',
              isOccupied: true,
              patient: {
                id: 'P-1059',
                name: 'Kabir Sengupta',
                uhid: 'UHID-1059',
                age: 10,
                gender: 'M',
                doctor: 'Dr. Johnson',
                admissionDate: 'Yesterday',
                diagnosis: 'Fracture Radius & Ulna (Cast)',
                summaryLine1: 'Closed reduction and cast application completed under sedation.',
                summaryLine2: 'Neurovascular check distal extremities normal; zero compartment pain.'
              }
            },
            {
              id: '410-P',
              bedNo: '410-P',
              roomName: 'Pedia Bay C',
              isOccupied: true,
              patient: {
                id: 'P-1060',
                name: 'Rhea Nambiar',
                uhid: 'UHID-1060',
                age: 7,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Today, 08:30 AM',
                diagnosis: 'Acute Tonsillitis',
                summaryLine1: 'Throat swab taken; IV amoxicillin-clavulanate administered.',
                summaryLine2: 'High fever subsiding; able to swallow liquids comfortably.'
              }
            },
            {
              id: '411-P',
              bedNo: '411-P',
              roomName: 'Pedia Bay C',
              isOccupied: false
            },
            {
              id: '412-P',
              bedNo: '412-P',
              roomName: 'Pedia Bay C',
              isOccupied: true,
              patient: {
                id: 'P-1061',
                name: 'Arjun Talwar',
                uhid: 'UHID-1061',
                age: 3,
                gender: 'M',
                doctor: 'Dr. Johnson',
                admissionDate: 'Yesterday',
                diagnosis: 'Croup (Laryngotracheobronchitis)',
                summaryLine1: 'Single dose oral dexamethasone given; stridor completely absent at rest.',
                summaryLine2: 'SpO2 99%; discharge planned with parent instructions.'
              }
            }
          ]
        },
        {
          id: 'room-404',
          name: 'Pedia Observation',
          type: 'Day Care & Observation',
          beds: [
            {
              id: '413-P',
              bedNo: '413-P',
              roomName: 'Pedia Observation',
              isOccupied: true,
              patient: {
                id: 'P-1062',
                name: 'Tanvi Kulkarni',
                uhid: 'UHID-1062',
                age: 9,
                gender: 'F',
                doctor: 'Dr. Johnson',
                admissionDate: 'Today, 10:15 AM',
                diagnosis: 'Urinary Tract Infection',
                summaryLine1: 'Urine routine showed pyuria; empirical IV Ceftriaxone initiated.',
                summaryLine2: 'Hydration encouraged; renal ultrasound scheduled for 3 PM.'
              }
            },
            {
              id: '414-P',
              bedNo: '414-P',
              roomName: 'Pedia Observation',
              isOccupied: false
            },
            {
              id: '415-P',
              bedNo: '415-P',
              roomName: 'Pedia Observation',
              isOccupied: true,
              patient: {
                id: 'P-1063',
                name: 'Advait Rastogi',
                uhid: 'UHID-1063',
                age: 2,
                gender: 'M',
                doctor: 'Dr. Johnson',
                admissionDate: 'Today, 07:00 AM',
                diagnosis: 'Viral Exanthem / Roseola',
                summaryLine1: 'High fever broke followed by characteristic maculopapular trunk rash.',
                summaryLine2: 'Child active, feeding well; parent counselled on benign course.'
              }
            },
            {
              id: '416-P',
              bedNo: '416-P',
              roomName: 'Pedia Observation',
              isOccupied: false
            }
          ]
        }
      ]
    }
  ];

  // Close floating popover when tapping anywhere else on the screen (Requirement 5)
  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest('.bed-floating-popover') && !target.closest('.bed-click-target')) {
        setActiveFloatingBed(null);
      }
    }
    document.addEventListener('mousedown', handleDocumentClick);
    return () => document.removeEventListener('mousedown', handleDocumentClick);
  }, []);

  const currentFloor = floors.find(f => f.id === selectedFloorId);

  const handleBedClick = (bed: BedItem, event: React.MouseEvent) => {
    event.stopPropagation();
    if (bed.isOccupied) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      setPopoverPosition({
        x: Math.min(window.innerWidth - 320, Math.max(20, rect.left - 100)),
        y: Math.max(70, rect.top - 180)
      });
      setActiveFloatingBed(bed);
    } else {
      setActiveFloatingBed(null);
    }
  };

  const filteredRooms = currentFloor?.rooms.filter(room => {
    if (selectedRoomFilter === 'All') return true;
    return room.id === selectedRoomFilter;
  });

  return (
    <div className="h-full flex flex-col p-3 md:p-4 overflow-hidden relative bg-slate-50">
      
      {/* Invisible backdrop to dismiss floating popover when tapped anywhere else (Requirement 5) */}
      {activeFloatingBed && (
        <div 
          className="fixed inset-0 z-40 bg-transparent"
          onClick={() => setActiveFloatingBed(null)}
        />
      )}

      {/* Floating 2-line Message Box for Occupied Bed (Requirement 5) */}
      {activeFloatingBed && activeFloatingBed.patient && (
        <div 
          className="bed-floating-popover fixed z-50 w-80 bg-white border border-teal-200 rounded-xl shadow-2xl p-3.5 animate-in fade-in zoom-in-95 duration-150"
          style={{
            top: popoverPosition ? `${popoverPosition.y}px` : '40%',
            left: popoverPosition ? `${popoverPosition.x}px` : '50%'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between pb-2 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100 uppercase tracking-wider">
                  Bed {activeFloatingBed.bedNo}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {activeFloatingBed.patient.uhid}
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 leading-tight">
                {activeFloatingBed.patient.name}
              </h4>
              <p className="text-[11px] text-slate-500">
                {activeFloatingBed.patient.age} Yrs • {activeFloatingBed.patient.gender === 'M' ? 'Male' : 'Female'} • Treating: <span className="font-medium text-slate-700">{activeFloatingBed.patient.doctor}</span>
              </p>
            </div>
            <button 
              onClick={() => setActiveFloatingBed(null)}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Small 2-line Clinical Summary (Requirement 5) */}
          <div className="my-2.5 p-2.5 bg-teal-50/60 rounded-lg border border-teal-100 space-y-1">
            <p className="text-xs font-medium text-slate-800 leading-snug">
              {activeFloatingBed.patient.summaryLine1}
            </p>
            <p className="text-xs text-slate-600 leading-snug">
              {activeFloatingBed.patient.summaryLine2}
            </p>
          </div>

          {/* Quick Action */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-slate-400">
              Admitted: {activeFloatingBed.patient.admissionDate}
            </span>
            <Button
              size="sm"
              onClick={() => {
                navigate(`/doctor/emr?patientId=${activeFloatingBed.patient?.id}`);
              }}
              className="h-7 text-xs bg-teal-600 hover:bg-teal-700 text-white font-medium px-2.5"
            >
              <ExternalLink className="w-3 h-3 mr-1" /> View EMR
            </Button>
          </div>
        </div>
      )}

      {/* VIEW 1: All Floors List View */}
      {!selectedFloorId && (
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200 shrink-0">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center tracking-tight">
                <BedDouble className="w-5 h-5 md:w-6 md:h-6 mr-2.5 text-teal-600" /> Bed Availability Status
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Select any floor card below to view detailed room bed positions and patient allocations
              </p>
            </div>
            
            {/* Quick Summary Pill */}
            <div className="flex items-center gap-2 self-start sm:self-auto bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-xs text-slate-500">Hospital Occupancy:</span>
              <span className="text-xs font-bold text-teal-700">49 / 72 Beds (68%)</span>
            </div>
          </div>

          {/* Floor Cards Grid (Requirement 4) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 overflow-y-auto pr-1">
            {floors.map((floor) => {
              const occupancyPct = Math.round((floor.occupied / floor.totalBeds) * 100);
              return (
                <div 
                  key={floor.id}
                  onClick={() => setSelectedFloorId(floor.id)}
                  className="group bg-white border border-slate-200 hover:border-teal-500 rounded-xl p-4 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                          {floor.title}
                        </h3>
                        <span className="text-[11px] text-slate-500">{floor.wardType}</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Total Beds</span>
                        <span className="font-bold text-slate-900">{floor.totalBeds}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Occupied (Filled)</span>
                        <span className="font-semibold text-teal-700">{floor.occupied}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Empty Available</span>
                        <span className="font-semibold text-slate-700">{floor.empty}</span>
                      </div>

                      {/* Mini Occupancy Bar */}
                      <div className="pt-1.5">
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-slate-400">Occupancy</span>
                          <span className="font-semibold text-slate-700">{occupancyPct}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className="bg-teal-600 h-1.5 rounded-full transition-all"
                            style={{ width: `${occupancyPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-teal-600 group-hover:underline flex items-center">
                      View Room Bed Layout
                    </span>
                    <Badge variant="outline" className="text-[10px] bg-slate-50 border-slate-200">
                      {floor.rooms.length} Rooms
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: Floor Bed Positions & Room Details (Requirement 4 & 5) */}
      {selectedFloorId && currentFloor && (
        <div className="flex flex-col h-full overflow-hidden animate-in fade-in duration-150">
          
          {/* Top Bar with Back Button, Title, Stats & Legend */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-200 shrink-0">
            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedFloorId(null)}
                className="h-8 px-2.5 border-slate-200 hover:bg-slate-100 text-slate-700 shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 mr-1" /> All Floors
              </Button>
              <div>
                <h2 className="text-lg md:text-xl font-bold text-slate-900 leading-tight">
                  {currentFloor.title} Bed Positions
                </h2>
                <p className="text-xs text-slate-500">
                  {currentFloor.totalBeds} Beds • <span className="text-teal-700 font-semibold">{currentFloor.occupied} Occupied</span> • <span className="text-slate-700 font-medium">{currentFloor.empty} Available</span>
                </p>
              </div>
            </div>

            {/* Room Selector & Legend */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Legend (Requirement 4: filled teal = occupied, white with teal outlines = empty) */}
              <div className="flex items-center gap-3 text-xs bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 bg-teal-600 rounded flex items-center justify-center shadow-xs">
                    <BedDouble className="w-2.5 h-2.5 text-white" />
                  </div>
                  <span className="font-medium text-slate-700">Occupied (Filled Teal)</span>
                </div>
                <div className="w-px h-3.5 bg-slate-200" />
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 bg-white border-2 border-teal-600 rounded flex items-center justify-center shadow-xs">
                    <BedDouble className="w-2.5 h-2.5 text-teal-600" />
                  </div>
                  <span className="font-medium text-slate-700">Empty (Teal Outline)</span>
                </div>
              </div>

              {/* Room Filter */}
              <select
                value={selectedRoomFilter}
                onChange={(e) => setSelectedRoomFilter(e.target.value)}
                className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium outline-none focus:border-teal-500 shadow-2xs"
              >
                <option value="All">All Rooms ({currentFloor.rooms.length})</option>
                {currentFloor.rooms.map(room => (
                  <option key={room.id} value={room.id}>{room.name} ({room.type})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Rooms Grid with Bed Positions (Requirement 4 & 5) */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
            {filteredRooms?.map((room) => {
              const roomOccupiedCount = room.beds.filter(b => b.isOccupied).length;
              return (
                <div 
                  key={room.id} 
                  className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs"
                >
                  {/* Room Header */}
                  <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-teal-500" />
                      <h3 className="font-bold text-slate-900 text-sm">{room.name}</h3>
                      <span className="text-xs text-slate-400 font-normal">• {room.type}</span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                      {roomOccupiedCount} / {room.beds.length} Occupied
                    </span>
                  </div>

                  {/* Bed Positions in this Room (Requirement 4) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {room.beds.map((bed) => {
                      const isOccupied = bed.isOccupied;
                      const isSelected = activeFloatingBed?.id === bed.id;

                      return (
                        <div 
                          key={bed.id}
                          className="flex flex-col items-center"
                        >
                          {/* The Bed Visual Box */}
                          <button
                            type="button"
                            onClick={(e) => handleBedClick(bed, e)}
                            className={`bed-click-target relative w-full h-24 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                              isOccupied
                                ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm ring-1 ring-teal-700/20 active:scale-95'
                                : 'bg-white border-2 border-teal-600 hover:bg-teal-50/50 text-teal-700 shadow-2xs active:scale-95'
                            } ${isSelected ? 'ring-3 ring-teal-400 ring-offset-2' : ''}`}
                          >
                            {/* Hospital Bed Graphical Rendering */}
                            <div className="relative flex flex-col items-center">
                              {/* Pillow */}
                              <div className={`w-8 h-2 rounded-t mb-0.5 ${
                                isOccupied ? 'bg-white/80' : 'bg-teal-100 border border-teal-400'
                              }`} />
                              
                              {/* Bed Frame & Mattress Icon */}
                              <BedDouble className={`w-7 h-7 ${
                                isOccupied ? 'text-white' : 'text-teal-600'
                              }`} />
                            </div>

                            {/* Status label inside box */}
                            <span className={`text-[10px] font-bold mt-1 tracking-tight ${
                              isOccupied ? 'text-teal-100' : 'text-teal-700 font-semibold'
                            }`}>
                              {isOccupied ? 'OCCUPIED' : 'EMPTY'}
                            </span>
                          </button>

                          {/* Bed number directly below bed (Requirement 4) */}
                          <div className="mt-1.5 text-center">
                            <span className="text-xs font-bold text-slate-800 tracking-tight block">
                              Bed {bed.bedNo}
                            </span>
                            {isOccupied && bed.patient ? (
                              <span className="text-[11px] text-teal-700 font-medium block truncate max-w-[120px]">
                                {bed.patient.name}
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400 block">
                                Available
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
