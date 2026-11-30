import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '@/src/pages/auth/Login';
import { RoleLayout } from '@/src/components/layout/RoleLayout';
import { PlaceholderPage } from '@/src/pages/PlaceholderPage';

// Dashboards
import { DoctorDashboard } from '@/src/pages/doctor/Dashboard';
import { NurseDashboard } from '@/src/pages/nurse/Dashboard';
import { PatientDashboard } from '@/src/pages/patient/Dashboard';

// Modules
import { EMR } from '@/src/pages/doctor/EMR';
import { DoctorAppointments } from '@/src/pages/doctor/Appointments';
import { Prescriptions } from '@/src/pages/doctor/Prescriptions';
import { LabOrders } from '@/src/pages/doctor/Orders';
import { PendingLabs } from '@/src/pages/doctor/PendingLabs';
import { BlankReport } from '@/src/pages/doctor/BlankReport';
import { NursePatients } from '@/src/pages/nurse/Patients';
import { NurseTasks } from '@/src/pages/nurse/Tasks';
import { NurseInvestigations } from '@/src/pages/nurse/Investigations';
import { NurseMedications } from '@/src/pages/nurse/Medications';
import { NurseVitals } from '@/src/pages/nurse/Vitals';
import { NurseNotes } from '@/src/pages/nurse/Notes';
import { NurseWard } from '@/src/pages/nurse/Ward';
import { NurseHandover } from '@/src/pages/nurse/Handover';
import { NurseCriticalPatients } from '@/src/pages/nurse/Critical';
import { NurseProvider } from '@/src/context/NurseContext';
import { NurseLayout } from '@/src/components/layout/NurseLayout';

// Patient Modules
import { PatientProvider } from '@/src/context/PatientContext';
import { PatientLayout } from '@/src/components/layout/PatientLayout';
import { PatientAppointments } from '@/src/pages/patient/Appointments';
import { PatientRecords } from '@/src/pages/patient/Records';
import { PatientBilling } from '@/src/pages/patient/Billing';
import { PatientTelemedicine } from '@/src/pages/patient/Telemedicine';
import { PatientMedicines } from '@/src/pages/patient/Medicines';
import { PatientNotifications } from '@/src/pages/patient/Notifications';
import { PatientProfile } from '@/src/pages/patient/Profile';
import { CartProvider } from '@/src/contexts/CartContext';

// Shared Analytics
import { AdvancedAnalytics } from '@/src/pages/shared/Analytics';
import { DoctorProvider } from '@/src/context/DoctorContext';

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
        <Route path="/" element={<Login />} />
        
        {/* Super Admin Routes */}
        <Route path="/super-admin" element={<RoleLayout />}>
          <Route index element={<PlaceholderPage title="Super Admin Dashboard" />} />
          <Route path="hospitals" element={<PlaceholderPage title="Hospitals Management" />} />
          <Route path="users" element={<PlaceholderPage title="User Management" />} />
          <Route path="roles" element={<PlaceholderPage title="Role Management" />} />
          <Route path="config" element={<PlaceholderPage title="System Configuration" />} />
          <Route path="logs" element={<PlaceholderPage title="Audit Logs" />} />
          <Route path="security" element={<PlaceholderPage title="Security Dashboard" />} />
          <Route path="integrations" element={<PlaceholderPage title="External Integrations" />} />
          <Route path="analytics" element={<AdvancedAnalytics />} />
        </Route>

        {/* Hospital Admin Routes */}
        <Route path="/hospital-admin" element={<RoleLayout />}>
          <Route index element={<PlaceholderPage title="Hospital Dashboard" />} />
          <Route path="patients" element={<PlaceholderPage title="Patient Management" />} />
          <Route path="appointments" element={<PlaceholderPage title="Hospital Appointments" />} />
          <Route path="billing" element={<PlaceholderPage title="Billing & Invoicing" />} />
          <Route path="claims" element={<PlaceholderPage title="Insurance Claims" />} />
          <Route path="beds" element={<PlaceholderPage title="Bed Management" />} />
          <Route path="inventory" element={<PlaceholderPage title="Inventory Management" />} />
          <Route path="ot" element={<PlaceholderPage title="OT Scheduling" />} />
          <Route path="equipment" element={<PlaceholderPage title="Equipment Management" />} />
          <Route path="suppliers" element={<PlaceholderPage title="Suppliers Management" />} />
          <Route path="analytics" element={<AdvancedAnalytics />} />
        </Route>

        {/* Doctor Routes */}
        <Route path="/doctor" element={<DoctorProvider><RoleLayout /></DoctorProvider>}>
          <Route index element={<DoctorDashboard />} />
          <Route path="appointments" element={<DoctorAppointments />} />
          <Route path="emr" element={<EMR />} />
          <Route path="prescriptions" element={<Prescriptions />} />
          <Route path="orders" element={<LabOrders />} />
          <Route path="pending-labs" element={<PendingLabs />} />
          <Route path="lab-report-blank" element={<BlankReport />} />
        </Route>

        {/* Nurse Routes */}
        <Route path="/nurse" element={<NurseProvider><NurseLayout /></NurseProvider>}>
          <Route index element={<NurseDashboard />} />
          <Route path="patients" element={<NursePatients />} />
          <Route path="critical" element={<NurseCriticalPatients />} />
          <Route path="lab-orders" element={<NurseInvestigations />} />
          <Route path="medications" element={<NurseMedications />} />
          <Route path="vitals" element={<NurseVitals />} />
          <Route path="tasks" element={<NurseTasks />} />
          <Route path="notes" element={<NurseNotes />} />
          <Route path="investigations" element={<NurseInvestigations />} />
          <Route path="ward" element={<NurseWard />} />
          <Route path="handover" element={<NurseHandover />} />
          <Route path="alerts" element={<PlaceholderPage title="Alerts" />} />
          <Route path="settings" element={<PlaceholderPage title="Settings" />} />
          <Route path="profile" element={<PlaceholderPage title="Profile" />} />
        </Route>

        {/* Receptionist Routes */}
        <Route path="/receptionist" element={<RoleLayout />}>
          <Route index element={<PlaceholderPage title="Receptionist Dashboard" />} />
          <Route path="registration" element={<PlaceholderPage title="Patient Registration" />} />
          <Route path="appointments" element={<PlaceholderPage title="Counter Appointments" />} />
          <Route path="billing" element={<PlaceholderPage title="Counter Billing" />} />
          <Route path="emergency" element={<PlaceholderPage title="Emergency Registration" />} />
        </Route>

        {/* Patient Routes */}
        <Route path="/patient" element={<PatientProvider><PatientLayout /></PatientProvider>}>
          <Route index element={<PatientDashboard />} />
          <Route path="appointments" element={<PatientAppointments />} />
          <Route path="records" element={<PatientRecords />} />
          <Route path="billing" element={<PatientBilling />} />
          <Route path="telemedicine" element={<PatientTelemedicine />} />
          <Route path="medicines" element={<PatientMedicines />} />
          <Route path="notifications" element={<PatientNotifications />} />
          <Route path="profile" element={<PatientProfile />} />
        </Route>

        {/* Lab Technician Routes */}
        <Route path="/lab" element={<RoleLayout />}>
          <Route index element={<PlaceholderPage title="Laboratory Information System" />} />
        </Route>

        {/* Pharmacy Routes */}
        <Route path="/pharmacy" element={<RoleLayout />}>
          <Route index element={<PlaceholderPage title="Pharmacy Management" />} />
        </Route>

        {/* Radiology Routes */}
        <Route path="/radiology" element={<RoleLayout />}>
          <Route index element={<PlaceholderPage title="Radiology & Imaging" />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}
