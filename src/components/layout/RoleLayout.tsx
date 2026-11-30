import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppLayout } from '@/src/components/layout/AppLayout';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { 
  LayoutDashboard, Building2, Users, Shield, Settings, Activity,
  UserPlus, Calendar, IndianRupee, BedDouble, Pill,
  Stethoscope, FileText, ClipboardList, Video, HeartPulse, FlaskConical, FileArchive, Repeat
} from 'lucide-react';

export function RoleLayout() {
  const location = useLocation();
  const path = location.pathname;
  const { t } = useLanguage();

  let navItems: any = [];
  let roleName = '';

  if (path.startsWith('/super-admin')) {
    roleName = t('role.superAdmin') || 'Super Admin';
    navItems = [
      { title: t('nav.dashboard') || 'Dashboard', href: '/super-admin', icon: LayoutDashboard },
      { title: t('nav.patients') || 'Patients', href: '/super-admin/hospitals', icon: Users },
      { title: t('nav.users') || 'Users', href: '/super-admin/users', icon: Users },
      { title: t('nav.rolesPermissions') || 'Roles & Permissions', href: '/super-admin/roles', icon: Shield },
      { title: t('nav.systemConfig') || 'System Config', href: '/super-admin/config', icon: Settings },
      { title: t('nav.auditLogs') || 'Audit Logs', href: '/super-admin/logs', icon: Activity },
    ];
  } else if (path.startsWith('/hospital-admin')) {
    roleName = t('role.hospitalAdmin') || 'Hospital Admin';
    navItems = [
      { title: t('nav.dashboard') || 'Dashboard', href: '/hospital-admin', icon: LayoutDashboard },
      { title: t('nav.patients') || 'Patients', href: '/hospital-admin/patients', icon: Users },
      { title: t('nav.appointments') || 'Appointments', href: '/hospital-admin/appointments', icon: Calendar },
      { title: t('nav.billing') || 'Billing', href: '/hospital-admin/billing', icon: IndianRupee },
      { title: t('nav.claims') || 'Insurance & Claims', href: '/hospital-admin/claims', icon: FileArchive },
      { title: t('nav.bedManagement') || 'Bed Management', href: '/hospital-admin/beds', icon: BedDouble },
      { title: t('nav.inventory') || 'Inventory', href: '/hospital-admin/inventory', icon: Pill },
    ];
  } else if (path.startsWith('/doctor')) {
    roleName = t('role.doctor') || 'Doctor';
    const loginType = localStorage.getItem('doctorLoginType') || 'OP';
    navItems = [
      { title: t('nav.dashboard') || 'Dashboard', href: '/doctor', icon: LayoutDashboard },
      ...(loginType === 'OP' ? [{ title: t('nav.appointments') || 'Appointments', href: '/doctor/appointments', icon: Calendar }] : [{ title: 'Beds', href: '/doctor/appointments', icon: BedDouble }]),
      { title: 'Pending Labs', href: '/doctor/pending-labs', icon: FlaskConical }, // Assuming clicking it goes to dashboard and we handle it there, or just add the tab.
    ];
  } else if (path.startsWith('/nurse')) {
    roleName = t('role.nurse') || 'Nurse';
    navItems = [
      { title: t('nav.dashboard') || 'Dashboard', href: '/nurse', icon: LayoutDashboard },
      { title: 'My Patients', href: '/nurse/patients', icon: Users },
      { title: 'eMAR (Meds)', href: '/nurse/emar', icon: Pill },
      { title: 'Vitals & Notes', href: '/nurse/vitals', icon: Activity },
      { title: 'Shift Handover', href: '/nurse/handover', icon: Repeat },
    ];
  } else if (path.startsWith('/receptionist')) {
    roleName = t('role.receptionist') || 'Receptionist';
    navItems = [
      { title: t('nav.dashboard') || 'Dashboard', href: '/receptionist', icon: LayoutDashboard },
      { title: t('nav.registration') || 'Registration', href: '/receptionist/registration', icon: UserPlus },
      { title: t('nav.appointments') || 'Appointments', href: '/receptionist/appointments', icon: Calendar },
      { title: t('nav.billing') || 'Billing', href: '/receptionist/billing', icon: IndianRupee },
    ];
  } else if (path.startsWith('/lab')) {
    roleName = t('role.labTech') || 'Lab Technician';
    navItems = [
      { title: t('nav.dashboard') || 'LIS System', href: '/lab', icon: FlaskConical },
    ];
  } else if (path.startsWith('/pharmacy')) {
    roleName = t('role.pharmacist') || 'Pharmacist';
    navItems = [
      { title: t('nav.dashboard') || 'Pharmacy Dispensing', href: '/pharmacy', icon: Pill },
    ];
  } else if (path.startsWith('/patient')) {
    roleName = t('role.patient') || 'Patient';
    navItems = [
      { title: t('nav.home') || 'Home', href: '/patient', icon: LayoutDashboard },
      { title: t('nav.appointments') || 'Appointments', href: '/patient/appointments', icon: Calendar },
      { title: t('nav.records') || 'Records', href: '/patient/records', icon: ClipboardList },
      { title: t('nav.billing') || 'Billing', href: '/patient/billing', icon: IndianRupee },
      { title: t('nav.telemedicine') || 'Teleconsult', href: '/patient?teleconsult=true', icon: Video },
    ];
  }

  const isDoctorEMR = path === '/doctor/emr';

  return <AppLayout navItems={navItems} roleName={roleName} hideDesktopNav={isDoctorEMR} />;
}
