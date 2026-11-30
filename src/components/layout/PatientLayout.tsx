import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Pill,
  Calendar,
  FolderHeart,
  Bell,
  ChevronDown,
  ShoppingCart,
  UserCheck,
  Check,
  SlidersHorizontal,
  LogOut,
  X,
} from 'lucide-react';
import { usePatient, ViewStateMode } from '@/src/context/PatientContext';
import { useCart } from '@/src/contexts/CartContext';
import { CartDrawer } from '@/src/components/cart/CartDrawer';
import { cn } from '@/src/lib/utils';

export function PatientLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    members,
    activeMember,
    setActiveMemberId,
    unreadCount,
    largeTextMode,
    setLargeTextMode,
    viewState,
    setViewState,
  } = usePatient();
  const { totalItems } = useCart();

  const [memberSheetOpen, setMemberSheetOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const navItems = [
    { label: 'Home', href: '/patient', icon: Home, exact: true },
    { label: 'Meds', href: '/patient/medicines', icon: Pill, exact: false },
    { label: 'Visits', href: '/patient/appointments', icon: Calendar, exact: false },
    { label: 'Records', href: '/patient/records', icon: FolderHeart, exact: false },
  ];

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

  return (
    <div className="min-h-screen w-full bg-slate-200/70 flex justify-center">
      {/* Mobile-First App Shell (edge-to-edge on mobile, crisp phone frame on wider viewports) */}
      <div
        className={cn(
          'relative flex h-screen w-full max-w-[440px] flex-col bg-[#F8FAFC] text-slate-900 shadow-2xl md:border-x md:border-slate-200/90 overflow-hidden',
          largeTextMode && 'text-[17px]'
        )}
      >
        {/* Compact Sticky Mobile Top Header (56px) */}
        <header className="h-14 shrink-0 bg-white border-b border-slate-200/80 px-3 flex items-center justify-between z-20">
          <button
            type="button"
            onClick={() => setMemberSheetOpen(true)}
            className="flex items-center gap-2 min-h-[44px] pr-2 rounded-xl hover:bg-slate-50 active:bg-slate-100 transition-colors text-left"
            aria-label="Switch family profile or accessibility settings"
          >
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-teal-600 to-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {getInitials(activeMember.name)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-sm font-bold text-slate-900 truncate max-w-[130px]">
                  {activeMember.name.split(' ')[0]}
                </span>
                {activeMember.relation !== 'Self' && (
                  <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-md">
                    {activeMember.relation}
                  </span>
                )}
                <ChevronDown className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              </div>
              <p className="text-[11px] text-slate-500 tabular-nums truncate">
                UHID {activeMember.uhid}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setLargeTextMode(!largeTextMode)}
              className={cn(
                'min-h-[44px] min-w-[40px] px-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center',
                largeTextMode
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              )}
              title="Toggle Large Text for Seniors"
              aria-label="Toggle Large Text Mode"
            >
              A+
            </button>

            {totalItems > 0 && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative min-h-[44px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Open pharmacy cart"
              >
                <ShoppingCart className="h-5 w-5" />
                <span className="absolute top-1.5 right-1 h-4 min-w-[16px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/patient/notifications')}
              className={cn(
                'relative min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors',
                location.pathname === '/patient/notifications'
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-slate-700 hover:bg-slate-100'
              )}
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-4 min-w-[16px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('/patient/profile')}
              className={cn(
                'min-h-[44px] min-w-[40px] px-2 rounded-xl flex items-center justify-center transition-colors',
                location.pathname === '/patient/profile'
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-slate-700 hover:bg-slate-100'
              )}
              aria-label="Profile and Settings"
            >
              <UserCheck className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Active State Preview Banner (Only shown when reviewer switches away from normal state) */}
        {viewState !== 'normal' && (
          <div className="bg-slate-900 text-white px-3 py-1.5 text-xs flex items-center justify-between shrink-0">
            <span className="font-medium">
              Previewing UI State: <strong className="uppercase">{viewState}</strong>
            </span>
            <button
              type="button"
              onClick={() => setViewState('normal')}
              className="text-teal-300 font-semibold underline"
            >
              Reset Normal
            </button>
          </div>
        )}

        {/* Scrollable Screen Body */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>

        {/* Mobile-First 4-Tab Bottom Navigation Bar */}
        <nav
          aria-label="Patient Primary Navigation"
          className="h-16 shrink-0 bg-white border-t border-slate-200/90 px-2 flex items-center justify-around pb-safe z-20"
        >
          {navItems.map(item => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.exact}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center min-h-[48px] flex-1 rounded-xl gap-0.5 transition-colors',
                  isActive
                    ? 'text-teal-700 bg-teal-50/70 font-bold'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                )
              }
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[11px] leading-none">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Family Switcher + Accessibility + UI State Bottom Sheet */}
        {memberSheetOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-[1px]">
            <div
              className="absolute inset-0"
              onClick={() => setMemberSheetOpen(false)}
            />
            <div className="relative w-full max-w-[440px] rounded-t-3xl bg-white p-5 shadow-2xl space-y-5 animate-in slide-in-from-bottom duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Switch Family Member</h2>
                  <p className="text-xs text-slate-500">Manage care for yourself or linked dependents</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMemberSheetOpen(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-2">
                {members.map(member => {
                  const isSelected = member.id === activeMember.id;
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => {
                        setActiveMemberId(member.id);
                        setMemberSheetOpen(false);
                      }}
                      className={cn(
                        'w-full min-h-[56px] p-3 rounded-2xl border flex items-center justify-between text-left transition-colors',
                        isSelected
                          ? 'border-teal-600 bg-teal-50/60'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-teal-100 text-teal-800 font-bold text-sm flex items-center justify-center">
                          {getInitials(member.name)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {member.name} <span className="text-xs font-medium text-slate-500">({member.relation})</span>
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {member.age} yrs • {member.uhid}
                          </p>
                        </div>
                      </div>
                      {isSelected && <Check className="h-5 w-5 text-teal-700" />}
                    </button>
                  );
                })}
              </div>

              {/* Accessibility & UI State Simulation Controls */}
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                    <span>Screen State Preview (UX Testing)</span>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['normal', 'loading', 'empty', 'error'] as ViewStateMode[]).map(mode => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setViewState(mode);
                        setMemberSheetOpen(false);
                      }}
                      className={cn(
                        'min-h-[40px] rounded-xl text-xs font-semibold capitalize border transition-colors',
                        viewState === mode
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMemberSheetOpen(false);
                    navigate('/patient/profile');
                  }}
                  className="flex-1 min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition-colors"
                >
                  Profile & Consents
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="min-h-[44px] px-4 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold flex items-center gap-1.5 hover:bg-rose-100 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        )}

        <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      </div>
    </div>
  );
}
