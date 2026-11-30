import React, { useState, useRef, useEffect } from 'react';
import { Bell, Search, UserCircle, User, Settings, Lock, LogOut, Globe, ArrowLeft } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { useNavigate, useLocation } from 'react-router-dom';
import { ProfileDrawer } from '@/src/components/profile/ProfileDrawer';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '@/src/contexts/LanguageContext';

interface TopNavProps {
  roleName: string;
}

export function TopNav({ roleName }: TopNavProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState('personal');
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const getRoleHome = () => {
    if (location.pathname.startsWith('/doctor')) return '/doctor';
    if (location.pathname.startsWith('/nurse')) return '/nurse';
    if (location.pathname.startsWith('/patient')) return '/patient';
    if (location.pathname.startsWith('/super-admin')) return '/super-admin';
    if (location.pathname.startsWith('/hospital-admin')) return '/hospital-admin';
    if (location.pathname.startsWith('/receptionist')) return '/receptionist';
    return '/doctor';
  };

  const isInnerScreen = location.pathname.split('/').filter(Boolean).length > 1;

  const handleGoBack = () => {
    // Go back to previous page safely without logging out
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(getRoleHome());
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangDropdownOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const openProfile = (tab: string) => {
    setDrawerTab(tab);
    setIsDrawerOpen(true);
    setIsDropdownOpen(false);
  };

  const handleLogout = () => {
    navigate('/');
  };

  const isPatient = location.pathname.startsWith('/patient');
  const displayUserName = isPatient ? 'Ria Sharma' : 'John Doe';

  const currentLangName = SUPPORTED_LANGUAGES.find(l => l.code === language)?.name || 'English';

  return (
    <>
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-3 sm:px-4 shrink-0">
        <div className="flex items-center flex-1 min-w-0">
          {/* Back button on inner screens */}
          {isInnerScreen && (
            <button
              type="button"
              onClick={handleGoBack}
              className="mr-2 sm:mr-3 px-2 sm:px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-700 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-all shadow-2xs"
              title="Go back to previous page"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-slate-600" />
              <span>Back</span>
            </button>
          )}

          {/* Logo - Navigates to logged-in dashboard, never logs out */}
          <div 
            className="flex items-center mr-4 sm:mr-6 cursor-pointer hover:opacity-85 transition-opacity" 
            onClick={() => navigate(getRoleHome())}
            title="Go to Dashboard"
          >
            <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold shrink-0 shadow-2xs">
              H
            </div>
            <span className="ml-2.5 font-semibold text-slate-900 hidden sm:block">MedCore HMS</span>
          </div>

          {/* Search */}
          <div className="hidden md:flex items-center max-w-md w-full relative">
            <Search className="w-4 h-4 absolute left-3 text-slate-400" />
            <input 
              type="text" 
              placeholder={t('nav.search')} 
              className="w-full pl-9 pr-4 py-2 bg-slate-100 border-transparent rounded-lg text-sm focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all"
            />
          </div>
        </div>
        
        <div className="flex items-center space-x-2 md:space-x-4">
          {/* Language Selector */}
          <div className="relative" ref={langDropdownRef}>
            <Button 
              variant="ghost" 
              className="relative text-slate-500 hover:text-slate-900 px-2 flex items-center gap-2"
              onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
            >
              <Globe className="w-5 h-5" />
              <span className="text-sm font-medium hidden sm:block">{currentLangName}</span>
            </Button>
            
            {isLangDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 max-h-[80vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg z-50 py-1 origin-top-right">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setIsLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between transition-colors
                      ${language === lang.code ? 'bg-teal-50 text-teal-700 font-medium' : 'text-slate-700 hover:bg-slate-50'}
                    `}
                  >
                    <span>{lang.native}</span>
                    <span className="text-xs text-slate-400">{lang.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative" ref={notificationsRef}>
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative text-slate-500 hover:text-slate-900"
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            >
              <Bell className="w-5 h-5" />
              {hasUnreadNotifications && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              )}
            </Button>
            
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg z-50 py-2 origin-top-right overflow-hidden">
                <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800">Staff Notices</h3>
                  <button 
                    onClick={() => setHasUnreadNotifications(false)}
                    className="text-xs text-teal-600 hover:text-teal-700 font-medium hover:underline cursor-pointer"
                  >
                    {hasUnreadNotifications ? 'Mark all as read' : 'All caught up'}
                  </button>
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                  <div className="px-4 py-3 hover:bg-slate-50 border-b border-slate-50 cursor-pointer transition-colors">
                    <p className="text-sm font-medium text-slate-900">Department Meeting</p>
                    <p className="text-xs text-slate-500 mt-1">Tomorrow at 10:00 AM in Conference Room A.</p>
                    <p className="text-[10px] text-slate-400 mt-1">1 hour ago</p>
                  </div>
                  <div className="px-4 py-3 hover:bg-slate-50 border-b border-slate-50 cursor-pointer transition-colors">
                    <p className="text-sm font-medium text-slate-900">New SOP Uploaded</p>
                    <p className="text-xs text-slate-500 mt-1">Hygiene protocols updated for all wards.</p>
                    <p className="text-[10px] text-slate-400 mt-1">2 hours ago</p>
                  </div>
                  <div className="px-4 py-3 hover:bg-slate-50 cursor-pointer transition-colors">
                    <p className="text-sm font-medium text-slate-900">Equipment Maintenance</p>
                    <p className="text-xs text-slate-500 mt-1">ECG machines on floor 2 scheduled for maintenance.</p>
                    <p className="text-[10px] text-slate-400 mt-1">Yesterday</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="relative" ref={dropdownRef}>
            <div 
              className="flex items-center space-x-2 pl-2 md:pl-4 border-l border-slate-200 cursor-pointer select-none"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium text-slate-900 leading-none">{displayUserName}</p>
                <p className="text-xs text-slate-500 mt-1">{roleName}</p>
              </div>
              <UserCircle className="w-8 h-8 text-slate-400 hover:text-slate-600 transition-colors" />
            </div>

             {/* Profile Dropdown */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-3 w-56 bg-white border border-slate-200 rounded-xl shadow-lg z-50 py-1 overflow-hidden transform opacity-100 scale-100 transition-all origin-top-right">
                <div className="px-4 py-3 border-b border-slate-100 md:hidden">
                  <p className="text-sm font-medium text-slate-900">{displayUserName}</p>
                  <p className="text-xs text-slate-500">{roleName}</p>
                </div>
                <button 
                  onClick={() => openProfile('personal')} 
                  className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center transition-colors"
                >
                  <User className="w-4 h-4 mr-3 text-slate-400" /> {t('profile.myProfile')}
                </button>
                <button 
                  onClick={() => openProfile('account')} 
                  className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center transition-colors"
                >
                  <Settings className="w-4 h-4 mr-3 text-slate-400" /> {t('profile.settings')}
                </button>
                <button 
                  onClick={() => openProfile('security')} 
                  className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center transition-colors"
                >
                  <Lock className="w-4 h-4 mr-3 text-slate-400" /> {t('profile.changePassword')}
                </button>
                {roleName === 'Doctor' && (
                  <button 
                    onClick={() => openProfile('leave')} 
                    className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center transition-colors"
                  >
                    <User className="w-4 h-4 mr-3 text-slate-400" /> Apply for Leave
                  </button>
                )}
                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button 
                    onClick={handleLogout} 
                    className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center transition-colors font-medium"
                  >
                    <LogOut className="w-4 h-4 mr-3" /> {t('profile.logout')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <ProfileDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        roleName={roleName} 
        initialTab={drawerTab} 
      />
    </>
  );
}
