import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, 
  User, 
  Settings, 
  LogOut, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCheck, 
  Clock, 
  FileText, 
  Pill, 
  Activity,
  CheckCircle2,
  Lock,
  Volume2,
  Smartphone,
  Save
} from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { ProfileDrawer } from '@/src/components/profile/ProfileDrawer';
import { useNurse } from '@/src/context/NurseContext';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  timestamp: number;
  unread: boolean;
  priority: 'high' | 'medium' | 'info';
  patientBed?: string;
}

const defaultNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'STAT Lab Results Available',
    message: 'CBC & Serum Electrolytes reports ready for Vikram Malhotra.',
    patientBed: 'Bed ICU-01',
    time: '2 mins ago',
    timestamp: Date.now() - 2 * 60 * 1000,
    unread: true,
    priority: 'high'
  },
  {
    id: 'notif-2',
    title: 'Medication Due in 15 mins',
    message: 'IV Ceftriaxone 1g scheduled for Ramesh Kumar.',
    patientBed: 'Bed 502',
    time: '18 mins ago',
    timestamp: Date.now() - 18 * 60 * 1000,
    unread: true,
    priority: 'medium'
  },
  {
    id: 'notif-3',
    title: 'Physician Order Updated',
    message: 'Dr. Adams updated IV Normal Saline rate to 100ml/hr for Priya Patel.',
    patientBed: 'Bed 503',
    time: '42 mins ago',
    timestamp: Date.now() - 42 * 60 * 1000,
    unread: true,
    priority: 'info'
  }
];

interface NurseTopBarActionsProps {
  variant?: 'light' | 'dark';
}

export function NurseTopBarActions({ variant = 'light' }: NurseTopBarActionsProps) {
  const navigate = useNavigate();
  const { nurseProfile, updateNurseProfile } = useNurse();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState('personal');

  // Account Settings draft state (persisted on Save Changes)
  const [soundAlerts, setSoundAlerts] = useState(nurseProfile.soundAlerts);
  const [vitalsReminders, setVitalsReminders] = useState(nurseProfile.vitalsReminders);
  const [handoverAlerts, setHandoverAlerts] = useState(nurseProfile.handoverAlerts);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Notifications state (ensures latest on top & exactly 3 displayed)
  const [notifications, setNotifications] = useState<NotificationItem[]>(defaultNotifications);

  useEffect(() => {
    setSoundAlerts(nurseProfile.soundAlerts);
    setVitalsReminders(nurseProfile.vitalsReminders);
    setHandoverAlerts(nurseProfile.handoverAlerts);
  }, [nurseProfile.soundAlerts, nurseProfile.vitalsReminders, nurseProfile.handoverAlerts, isProfileOpen]);

  const firstName = nurseProfile.fullName.trim().split(/\s+/)[0] || 'Priya';
  const avatarInitial = (nurseProfile.fullName.trim().charAt(0) || 'N').toUpperCase();
  const formatShiftAmPm = (raw: string) =>
    raw.replace(/^(morning|afternoon|evening|night)\s*\(?/i, '').replace(/\)$/g, '').trim() || '08:00 AM - 04:00 PM';

  const handleSaveAlertSettings = () => {
    updateNurseProfile(
      {
        soundAlerts,
        vitalsReminders,
        handoverAlerts,
      },
      'Updated Alert Preferences',
      'Account & Alert Settings'
    );
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter & sort to show strictly the 3 latest notifications, latest on top
  const latestThree = [...notifications]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 3);

  const unreadCount = latestThree.filter(n => n.unread).length;

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleLogout = () => {
    navigate('/');
  };

  const openProfileDrawer = (tab: string) => {
    setDrawerTab(tab);
    setIsDrawerOpen(true);
    setIsProfileOpen(false);
  };

  const isDark = variant === 'dark';

  return (
    <>
      <div className="flex items-center space-x-1.5 sm:space-x-3">
        {/* Bell Icon & Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setIsNotifOpen(!isNotifOpen);
              setIsProfileOpen(false);
            }}
            aria-label="View notifications"
            className={`relative p-2 rounded-full transition-colors cursor-pointer ${
              isDark 
                ? 'text-slate-300 hover:text-white hover:bg-slate-800' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-[min(21rem,calc(100vw-2rem))] bg-white border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              {/* Header */}
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-teal-600" />
                  <h3 className="font-bold text-slate-900 text-sm">Notifications</h3>
                </div>
                {unreadCount > 0 ? (
                  <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-[10px] font-bold">
                    {unreadCount} Unread
                  </Badge>
                ) : (
                  <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> All caught up
                  </span>
                )}
              </div>

              {/* Notification List (strictly 3 latest, latest on top) */}
              <div className="divide-y divide-slate-100 max-h-[360px] overflow-y-auto">
                {latestThree.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 transition-colors hover:bg-slate-50 flex items-start gap-3 ${
                      item.unread ? 'bg-teal-50/40' : 'bg-white'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {item.priority === 'high' ? (
                        <div className="w-7 h-7 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </div>
                      ) : item.priority === 'medium' ? (
                        <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                          <Pill className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <p className={`text-xs truncate ${item.unread ? 'font-bold text-slate-900' : 'font-medium text-slate-800'}`}>
                          {item.title}
                        </p>
                        {item.unread && (
                          <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0" title="Unread" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-snug line-clamp-2">
                        {item.message}
                      </p>
                      <div className="flex items-center justify-between mt-1.5 text-[10px] text-slate-400">
                        <span className="font-medium text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                          {item.patientBed}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {item.time}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mark All as Read button placed BELOW the list */}
              <div className="p-2.5 border-t border-slate-100 bg-slate-50/90 text-center">
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  disabled={unreadCount === 0}
                  className={`w-full py-2 px-3 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs ${
                    unreadCount > 0 
                      ? 'text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200' 
                      : 'text-slate-400 bg-slate-100 border border-slate-200 cursor-default opacity-80'
                  }`}
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  {unreadCount > 0 ? 'Mark all as read' : 'All marked as read'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Vertical divider */}
        <div className={`h-6 w-px ${isDark ? 'bg-slate-700' : 'bg-slate-200'} mx-0.5`} />

        {/* Profile Pill & Account Settings Dropdown */}
        <div className="relative" ref={profileRef}>
          <div
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsNotifOpen(false);
            }}
            className={`flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-full cursor-pointer transition-all border ${
              isDark
                ? 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-white'
                : 'bg-slate-50 hover:bg-slate-100/90 border-slate-200 text-slate-900'
            }`}
            title="Nurse Profile & Account Settings"
          >
            {nurseProfile.photoUrl ? (
              <img
                src={nurseProfile.photoUrl}
                alt={nurseProfile.fullName}
                className="w-8 h-8 rounded-full object-cover shadow-xs ring-2 ring-teal-500/30 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 bg-teal-600 text-white rounded-full flex items-center justify-center font-bold text-sm shadow-xs ring-2 ring-teal-500/30 shrink-0">
                {avatarInitial}
              </div>
            )}
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold leading-none">Nurse {firstName}</p>
              <p className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Senior RN ({nurseProfile.department})
              </p>
            </div>
          </div>

          {/* Account Settings & Personal Details Popover */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-[min(21rem,calc(100vw-2rem))] bg-white border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-slate-800">
              {/* Header with Nurse Identity */}
              <div className="p-4 bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 text-white relative">
                <div className="flex items-center gap-3">
                  {nurseProfile.photoUrl ? (
                    <img
                      src={nurseProfile.photoUrl}
                      alt={nurseProfile.fullName}
                      className="w-12 h-12 rounded-full object-cover border-2 border-white/60 shadow-md shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-white/20 border-2 border-white/50 flex items-center justify-center text-lg font-bold shadow-md shrink-0">
                      {avatarInitial}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm truncate">Nurse {nurseProfile.fullName}</h4>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="On Duty" />
                    </div>
                    <p className="text-xs text-teal-100 font-medium truncate">{nurseProfile.role}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="bg-teal-900/80 border border-teal-500/40 text-teal-200 font-mono text-[10px] font-bold px-1.5 py-0.2 rounded">
                        ID: {nurseProfile.employeeId}
                      </span>
                      <span className="text-[10px] text-teal-200 bg-white/10 px-1.5 py-0.2 rounded">
                        {nurseProfile.department}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Minimum Personal Details */}
              <div className="p-3.5 border-b border-slate-100 space-y-2 text-xs">
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Personal &amp; Station Details
                </div>
                <div className="flex items-center justify-between text-slate-600 gap-2">
                  <span className="text-slate-500">Full Name:</span>
                  <span className="font-semibold text-slate-900 truncate">{nurseProfile.fullName}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600 gap-2">
                  <span className="text-slate-500">Employee ID / NR No.:</span>
                  <span className="font-mono font-semibold text-slate-900">{nurseProfile.employeeId}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600 gap-2">
                  <span className="text-slate-500">Role / Designation:</span>
                  <span className="font-semibold text-slate-900 truncate">{nurseProfile.role}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600 gap-2">
                  <span className="text-slate-500">Assigned Ward:</span>
                  <span className="font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                    {nurseProfile.department}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600 gap-2">
                  <span className="text-slate-500">Shift Timings:</span>
                  <span className="font-medium text-slate-800">{formatShiftAmPm(nurseProfile.shiftTiming)}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600 gap-2">
                  <span className="text-slate-500">Nursing License:</span>
                  <span className="font-mono text-slate-700">{nurseProfile.licenseNumber}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600 gap-2">
                  <span className="text-slate-500">Official Email:</span>
                  <span className="text-slate-700 truncate">{nurseProfile.email}</span>
                </div>
              </div>

              {/* Account Settings Section */}
              <div className="p-3.5 border-b border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Account & Alert Settings
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" /> Active
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <label className="flex items-center justify-between cursor-pointer p-1.5 rounded-md hover:bg-slate-50 transition-colors">
                    <span className="flex items-center gap-2 text-slate-700 font-medium">
                      <Volume2 className="w-3.5 h-3.5 text-teal-600" />
                      Critical / STAT Audio Chimes
                    </span>
                    <input
                      type="checkbox"
                      checked={soundAlerts}
                      onChange={(e) => setSoundAlerts(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer p-1.5 rounded-md hover:bg-slate-50 transition-colors">
                    <span className="flex items-center gap-2 text-slate-700 font-medium">
                      <Activity className="w-3.5 h-3.5 text-teal-600" />
                      Urgent Vitals Reminders
                    </span>
                    <input
                      type="checkbox"
                      checked={vitalsReminders}
                      onChange={(e) => setVitalsReminders(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer p-1.5 rounded-md hover:bg-slate-50 transition-colors">
                    <span className="flex items-center gap-2 text-slate-700 font-medium">
                      <Smartphone className="w-3.5 h-3.5 text-teal-600" />
                      Shift Handover Sync Alerts
                    </span>
                    <input
                      type="checkbox"
                      checked={handoverAlerts}
                      onChange={(e) => setHandoverAlerts(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                    />
                  </label>
                </div>

                {/* Save Alert Settings Button */}
                <div className="pt-1 flex items-center justify-between gap-2">
                  {settingsSaved ? (
                    <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Changes saved
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400">Save alert settings permanently</span>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveAlertSettings}
                    className="py-1.5 px-3 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <Save className="w-3 h-3" /> Save Changes
                  </button>
                </div>

                {/* Quick links to full ProfileDrawer */}
                <div className="pt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => openProfileDrawer('personal')}
                    className="w-full py-1.5 px-2 text-xs font-medium text-slate-700 hover:text-teal-700 hover:bg-slate-100 rounded-md border border-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" /> Full Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => openProfileDrawer('security')}
                    className="w-full py-1.5 px-2 text-xs font-medium text-slate-700 hover:text-teal-700 hover:bg-slate-100 rounded-md border border-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" /> Security
                  </button>
                </div>
              </div>

              {/* Logout Button */}
              <div className="p-2.5 bg-slate-50">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-1.5 px-3 text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-transparent hover:border-red-200"
                >
                  <LogOut className="w-3.5 h-3.5" /> Log Out from Station
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Global Profile Drawer for full tabs view */}
      <ProfileDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        roleName="Nurse"
        initialTab={drawerTab}
      />
    </>
  );
}
