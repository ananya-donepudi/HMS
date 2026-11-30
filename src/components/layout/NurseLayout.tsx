import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { cn } from '@/src/lib/utils';
import { 
  LayoutDashboard, 
  Users, 
  Pill, 
  Activity, 
  CheckSquare, 
  FileText, 
  FlaskConical, 
  BedDouble, 
  Repeat, 
  AlertTriangle,
  Menu,
  X
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';

import { useNurse } from '@/src/context/NurseContext';
import { NurseTopBarActions } from './NurseTopBarActions';

export function NurseLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    sidebarOpen, 
    openSidebar, 
    closeSidebar, 
    codeBlueModalOpen, 
    setCodeBlueModalOpen,
    nurseProfile
  } = useNurse();

  const isPatientDetailsOpen = location.pathname.startsWith('/nurse/patients') && new URLSearchParams(location.search).has('id');

  const formatShiftAmPm = (raw: string) =>
    raw.replace(/^(morning|afternoon|evening|night)\s*\(?/i, '').replace(/\)$/g, '').trim() || '08:00 AM - 04:00 PM';

  const mainNavItems = [
    { title: 'Dashboard', href: '/nurse', icon: LayoutDashboard },
    { title: 'My Patients', href: '/nurse/patients', icon: Users },
    { title: 'Lab Orders', href: '/nurse/lab-orders', icon: FlaskConical },
    { title: 'Ward / Beds', href: '/nurse/ward', icon: BedDouble },
    { title: 'Handover', href: '/nurse/handover', icon: Repeat },
  ];

  return (
    <div className="min-h-screen w-full bg-slate-200/70 flex justify-center">
      {/* Tablet-Sized App Shell (matching Patient profile outer backdrop & border margins) */}
      <div className="relative flex h-screen w-full max-w-[768px] flex-col bg-[#F8FAFC] text-slate-900 shadow-2xl md:border-x md:border-slate-200/90 overflow-hidden font-sans">
        {/* Backdrop Overlay when sidebar is open */}
        {sidebarOpen && (
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px] z-40 transition-opacity duration-200"
            onClick={closeSidebar}
          />
        )}

        {/* Sliding Sidebar: Opens on three lines click, stays open until closed */}
        <aside
          className={cn(
            "absolute inset-y-0 left-0 z-50 w-64 bg-white text-slate-700 transition-transform duration-300 ease-in-out flex flex-col shadow-2xl border-r border-slate-200",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex items-center h-14 px-4 bg-white border-b border-slate-200 shrink-0">
            <div
              className="flex items-center cursor-pointer hover:opacity-85 transition-opacity"
              onClick={() => {
                closeSidebar();
                navigate('/nurse');
              }}
              title="Go to Nurse Dashboard"
            >
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold shrink-0 mr-2.5 shadow-xs">
                H
              </div>
              <span className="font-bold text-sm text-slate-900 tracking-tight">MedCore Hospitals</span>
            </div>
            <button
              className="ml-auto p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              onClick={closeSidebar}
              title="Close Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
            {mainNavItems.map((item) => {
              const isRoot = item.href === '/nurse';
              const isActive = isRoot ? location.pathname === '/nurse' : location.pathname.startsWith(item.href);

              return (
                <NavLink
                  key={item.href}
                  to={item.href}
                  onClick={closeSidebar}
                  className={cn(
                    "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-teal-50 text-teal-700 font-semibold"
                      : "hover:bg-slate-100 hover:text-slate-900 text-slate-700"
                  )}
                >
                  <item.icon className={cn("w-5 h-5 mr-3", isActive ? "text-teal-600" : "text-slate-500")} />
                  {item.title}
                </NavLink>
              );
            })}
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden w-full">
          {/* Top Header - Disappears when patient details page is open */}
          {!isPatientDetailsOpen && (
            <header className="h-14 sm:h-16 bg-white border-b border-slate-200/80 flex items-center justify-between px-4 shrink-0 z-20 shadow-xs relative">
              <div className="flex items-center min-w-0">
                {/* Three lines menu button */}
                <button
                  className="mr-2.5 text-slate-600 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-center shrink-0"
                  onClick={openSidebar}
                  title="Open Navigation Menu"
                  aria-label="Open Navigation Menu"
                >
                  <Menu className="w-5 h-5" />
                </button>

                {/* H MedCore Hospitals Logo + Shift Timings underneath */}
                <div
                  className="flex items-center mr-2.5 cursor-pointer hover:opacity-85 transition-opacity shrink-0"
                  onClick={() => {
                    closeSidebar();
                    navigate('/nurse');
                  }}
                  title="Go to Nurse Dashboard"
                >
                  <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold shrink-0 shadow-xs">
                    H
                  </div>
                  <div className="ml-2 flex flex-col justify-center leading-tight">
                    <span className="font-bold text-slate-900 tracking-tight text-xs">MedCore Hospitals</span>
                    <span className="text-[10px] font-medium text-slate-500">
                      {formatShiftAmPm(nurseProfile.shiftTiming)}
                    </span>
                  </div>
                </div>

                <span className="hidden sm:inline-flex items-center bg-teal-50 text-teal-700 px-2 py-0.5 rounded-md border border-teal-100 text-[11px] font-semibold shrink-0">
                  {nurseProfile.department}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button variant="destructive" size="sm" className="hidden sm:flex shadow-sm rounded-full font-bold px-3 tracking-wide h-8 text-xs" onClick={() => setCodeBlueModalOpen(true)}>
                  <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
                  EMERGENCY
                </Button>
                <Button variant="destructive" size="icon" className="sm:hidden rounded-full h-8 w-8" onClick={() => setCodeBlueModalOpen(true)}>
                  <AlertTriangle className="w-4 h-4" />
                </Button>

                <NurseTopBarActions variant="light" />
              </div>
            </header>
          )}

          {/* Page Content */}
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[#F8FAFC] relative">
            <Outlet />
          </main>
        </div>

        {/* Code Blue Modal */}
        {codeBlueModalOpen && (
          <CodeBlueModal onClose={() => setCodeBlueModalOpen(false)} />
        )}
      </div>
    </div>
  );
}

function CodeBlueModal({ onClose }: { onClose: () => void }) {
  const [countdown, setCountdown] = useState(5);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    if (countdown > 0 && !triggered) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown, triggered]);

  const handleConfirm = () => {
    setTriggered(true);
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  return (
    <div className="absolute inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
        {!triggered ? (
          <>
            <div className="bg-red-600 p-6 text-center text-white">
              <AlertTriangle className="w-12 h-12 mx-auto mb-3" />
              <h2 className="text-2xl font-bold uppercase tracking-widest">Code Blue</h2>
            </div>
            <div className="p-6 text-center space-y-4">
              <p className="text-slate-700 text-lg">Are you sure you want to trigger Code Blue for <strong>Ward 5B</strong>?</p>
              <p className="text-sm text-slate-500">This will alert the emergency response team immediately.</p>
              
              <div className="flex gap-3 mt-6">
                <Button variant="outline" className="flex-1 h-12 text-slate-600" onClick={onClose}>
                  Cancel
                </Button>
                <Button 
                  variant="destructive" 
                  className="flex-1 h-12 bg-red-600 hover:bg-red-700 font-bold"
                  disabled={countdown > 0}
                  onClick={handleConfirm}
                >
                  {countdown > 0 ? `CONFIRM (${countdown})` : 'CONFIRM NOW'}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Code Blue Triggered</h2>
            <p className="text-slate-600">The emergency response team has been notified and is en route to Ward 5B.</p>
          </div>
        )}
      </div>
    </div>
  );
}
