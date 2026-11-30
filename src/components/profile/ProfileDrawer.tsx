import React, { useState, useRef, useEffect } from 'react';
import { Camera, Mail, Phone, MapPin, User, ShieldCheck, Activity, Key, LogOut, Plus, Globe, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { Drawer } from '@/src/components/ui/drawer';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Tabs } from '@/src/components/ui/tabs';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '@/src/contexts/LanguageContext';
import { useOptionalNurse, defaultNurseProfile, NurseProfile } from '@/src/context/NurseContext';
import { useNavigate } from 'react-router-dom';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  roleName: string;
  initialTab?: string;
}

export function ProfileDrawer({ isOpen, onClose, roleName, initialTab = 'personal' }: ProfileDrawerProps) {
  const isNurse = roleName === 'Nurse';
  const navigate = useNavigate();
  const nurseContext = useOptionalNurse();
  const nurseProfile = nurseContext?.nurseProfile ?? defaultNurseProfile;
  const updateNurseProfile = nurseContext?.updateNurseProfile;

  const normalizeNurseTab = (tab: string) => {
    if (isNurse && (tab === 'account' || tab === 'activity')) return 'professional';
    return tab || 'personal';
  };

  const [activeTab, setActiveTab] = useState(() => normalizeNurseTab(initialTab));
  const { t, language, setLanguage, autoDetect, setAutoDetect } = useLanguage();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [nurseDraft, setNurseDraft] = useState<NurseProfile>(nurseProfile);
  const [draftLanguage, setDraftLanguage] = useState<LanguageCode>(language);
  const [draftAutoDetect, setDraftAutoDetect] = useState<boolean>(autoDetect);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Security password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [mobileSessionRevoked, setMobileSessionRevoked] = useState(false);

  const isPatient = roleName === 'Patient' || roleName === t('role.patient');
  const displayUserName = isNurse ? nurseDraft.fullName : isPatient ? 'Ria Sharma' : 'John Doe';
  const displayEmail = isNurse ? nurseDraft.email : 'john.doe@medcore.com';
  const displayPhone = isNurse ? nurseDraft.phone : '+1 (555) 0198-234';
  const displayRole = isNurse ? nurseDraft.role : roleName;
  const nurseInitial = (nurseDraft.fullName.trim().charAt(0) || 'N').toUpperCase();

  // Common Tabs
  let tabs = [
    { id: 'personal', label: t('profile.personalInfo') },
    { id: 'account', label: t('profile.accountSettings') },
    { id: 'security', label: t('profile.security') },
    { id: 'activity', label: t('profile.activity') }
  ];

  // Role-specific Tabs
  if (isNurse) {
    // Nurse Profile: Personal Info, Professional Info (includes Account Settings + Activity), Security
    tabs = [
      { id: 'personal', label: t('profile.personalInfo') },
      { id: 'professional', label: t('profile.professionalInfo') },
      { id: 'security', label: t('profile.security') },
    ];
  } else if (roleName === 'Doctor') {
    tabs.splice(2, 0, { id: 'professional', label: t('profile.professionalInfo') });
    tabs.push({ id: 'leave', label: 'Apply for Leave' });
  } else if (roleName === 'Receptionist') {
    tabs.splice(2, 0, { id: 'work', label: t('profile.workInfo') });
  } else if (roleName === 'Patient') {
    tabs.splice(2, 0, { id: 'health', label: t('profile.healthInfo') });
    tabs.splice(3, 0, { id: 'insurance', label: t('profile.insurance') });
  }

  // Sync draft & active tab when drawer opens
  useEffect(() => {
    if (isOpen) {
      if (isNurse) {
        setNurseDraft(nurseProfile);
        setDraftLanguage(language);
        setDraftAutoDetect(autoDetect);
      }
      setSaveMessage(null);
      setPasswordStatus(null);
      const nextTab = normalizeNurseTab(initialTab);
      if (!tabs.find(tab => tab.id === nextTab)) {
        setActiveTab('personal');
      } else {
        setActiveTab(nextTab);
      }
    }
  }, [isOpen, initialTab, roleName]);

  const showSaveFeedback = (msg: string) => {
    setSaveMessage(msg);
    setTimeout(() => setSaveMessage(null), 3500);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nextPhoto = reader.result;
        setNurseDraft(prev => ({ ...prev, photoUrl: nextPhoto }));
        showSaveFeedback('Photo selected. Click Update Info or Save Changes.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleNurseUpdatePersonal = () => {
    if (!updateNurseProfile) return;
    updateNurseProfile(
      {
        fullName: nurseDraft.fullName.trim() || defaultNurseProfile.fullName,
        photoUrl: nurseDraft.photoUrl,
        gender: nurseDraft.gender,
        dob: nurseDraft.dob,
        phone: nurseDraft.phone,
        email: nurseDraft.email,
        address: nurseDraft.address,
      },
      'Updated Personal Information',
      'Profile Module'
    );
    showSaveFeedback('Changes saved.');
  };

  const handleNurseSaveProfessional = () => {
    if (!updateNurseProfile) return;
    setAutoDetect(draftAutoDetect);
    setLanguage(draftLanguage);
    updateNurseProfile(
      {
        fullName: nurseDraft.fullName.trim() || defaultNurseProfile.fullName,
        photoUrl: nurseDraft.photoUrl,
        gender: nurseDraft.gender,
        dob: nurseDraft.dob,
        phone: nurseDraft.phone,
        email: nurseDraft.email,
        address: nurseDraft.address,
        role: nurseDraft.role,
        department: nurseDraft.department,
        shiftTiming: nurseDraft.shiftTiming,
        licenseNumber: nurseDraft.licenseNumber,
        assignedHospital: nurseDraft.assignedHospital,
        soundAlerts: nurseDraft.soundAlerts,
        vitalsReminders: nurseDraft.vitalsReminders,
        handoverAlerts: nurseDraft.handoverAlerts,
      },
      'Saved Profile & Professional Settings',
      'Professional Info'
    );
    showSaveFeedback('All changes saved.');
  };

  const handleNurseUpdatePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordStatus({ type: 'error', text: 'Please fill in current, new, and confirm password fields.' });
      return;
    }
    if (nurseProfile.hasCustomPassword && currentPassword !== nurseProfile.password) {
      setPasswordStatus({ type: 'error', text: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 4) {
      setPasswordStatus({ type: 'error', text: 'New password must be at least 4 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: 'error', text: 'New password and confirm password do not match.' });
      return;
    }
    const updatedAt = new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
    if (updateNurseProfile) {
      updateNurseProfile(
        {
          password: newPassword,
          hasCustomPassword: true,
          passwordUpdatedAt: updatedAt,
        },
        'Changed Password',
        'Security Module'
      );
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordStatus({ type: 'success', text: `Password updated successfully (${updatedAt}).` });
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="My Profile"
      className={isNurse ? 'max-w-[768px]' : 'max-w-4xl sm:max-w-5xl'}
    >
      <div className="flex flex-col md:flex-row gap-4 sm:gap-5 h-full p-1 sm:p-2">
        {/* Left Panel: Profile Summary Card */}
        <div className="w-full md:w-1/3 flex flex-col space-y-4 min-w-0">
          <div className="bg-white border text-center border-slate-200 rounded-xl p-5 shadow-sm flex flex-col items-center">
            <div
              className={`relative mb-3 group ${isNurse ? 'cursor-pointer' : ''}`}
              onClick={() => isNurse && fileInputRef.current?.click()}
              title={isNurse ? 'Click to change profile photo' : undefined}
            >
              <div className="w-24 h-24 rounded-full bg-teal-50 flex items-center justify-center overflow-hidden border-4 border-white shadow-md">
                {isNurse && nurseDraft.photoUrl ? (
                  <img src={nurseDraft.photoUrl} alt={displayUserName} className="w-full h-full object-cover" />
                ) : isNurse ? (
                  <span className="text-3xl font-bold text-teal-700">{nurseInitial}</span>
                ) : (
                  <User className="w-12 h-12 text-slate-300" />
                )}
              </div>
              <div className="absolute inset-0 bg-slate-900/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-6 h-6 text-white" />
              </div>
              {isNurse && (
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              )}
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-1 truncate max-w-full">{displayUserName}</h2>
            <Badge variant="secondary" className="mb-3 max-w-full truncate">{displayRole}</Badge>
            
            <div className="w-full space-y-2.5 text-xs mt-1 text-left">
              <div className="flex items-center text-slate-600 border-b border-slate-100 pb-2 min-w-0">
                <Mail className="w-4 h-4 mr-2.5 text-slate-400 shrink-0" />
                <span className="truncate">{displayEmail}</span>
              </div>
              <div className="flex items-center text-slate-600 border-b border-slate-100 pb-2 min-w-0">
                <Phone className="w-4 h-4 mr-2.5 text-slate-400 shrink-0" />
                <span className="truncate">{displayPhone}</span>
              </div>
              <div className="flex items-center text-slate-600">
                <ShieldCheck className="w-4 h-4 mr-2.5 text-green-500 shrink-0" />
                <span className="text-green-600 font-medium">Account Active</span>
              </div>
            </div>

            {!isNurse && (
              <div className="w-full mt-6 space-y-2">
                <Button className="w-full">Upload Photo</Button>
                <Button variant="outline" className="w-full">Edit Basic Info</Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Tabbed Content */}
        <div className="w-full md:w-2/3 flex flex-col min-h-0 min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
           <div className="border-b border-slate-200 px-4 pt-2 shrink-0 bg-slate-50/50">
             <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
           </div>

           <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-50/30 space-y-4">
             {isNurse && saveMessage && (
               <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-semibold flex items-center gap-2">
                 <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                 <span>{saveMessage}</span>
               </div>
             )}

             {activeTab === 'personal' && (
                <div className="space-y-5">
                  <h3 className="text-base font-semibold text-slate-900 border-b pb-2">Personal Information</h3>
                  {isNurse ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Full Name</label>
                          <input
                            type="text"
                            className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                            value={nurseDraft.fullName}
                            onChange={(e) => setNurseDraft(prev => ({ ...prev, fullName: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Gender</label>
                          <select
                            className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500 bg-white"
                            value={nurseDraft.gender}
                            onChange={(e) => setNurseDraft(prev => ({ ...prev, gender: e.target.value }))}
                          >
                            <option value="Female">Female</option>
                            <option value="Male">Male</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Date of Birth</label>
                          <input
                            type="date"
                            className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                            value={nurseDraft.dob}
                            onChange={(e) => setNurseDraft(prev => ({ ...prev, dob: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Phone Number</label>
                          <input
                            type="text"
                            className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                            value={nurseDraft.phone}
                            onChange={(e) => setNurseDraft(prev => ({ ...prev, phone: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Email Address</label>
                          <input
                            type="email"
                            className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                            value={nurseDraft.email}
                            onChange={(e) => setNurseDraft(prev => ({ ...prev, email: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Home Address</label>
                          <textarea
                            className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-sm outline-none focus:border-teal-500 min-h-[76px]"
                            value={nurseDraft.address}
                            onChange={(e) => setNurseDraft(prev => ({ ...prev, address: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end pt-2">
                        <Button type="button" onClick={handleNurseUpdatePersonal} className="bg-teal-600 hover:bg-teal-700 text-white">
                          <Save className="w-4 h-4 mr-1.5" />
                          Update Info
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Full Name</label>
                          <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue={displayUserName} />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Gender</label>
                          <select className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500 bg-white">
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Date of Birth</label>
                          <input type="date" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="1985-06-15" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Phone Number</label>
                          <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="+1 (555) 0198-234" />
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Email Address</label>
                          <input type="email" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue="john.doe@medcore.com" readOnly />
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Home Address</label>
                          <textarea className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500 min-h-[80px]" defaultValue="123 Health Ave, Medical District, City, Country" />
                        </div>
                      </div>
                      <div className="flex justify-end pt-4">
                        <Button>Save Changes</Button>
                      </div>
                    </>
                  )}
                </div>
             )}

             {activeTab === 'account' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Account Settings</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase">Username</label>
                      <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="johndoe85" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase">Role</label>
                      <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue={roleName} readOnly />
                    </div>

                    {/* Role Specific Account Fields */}
                    {roleName === 'Super Admin' && (
                      <>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Organization</label>
                          <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue="MedCore Group" readOnly />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Access Level</label>
                          <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue="Full System" readOnly />
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                           <label className="text-xs font-semibold text-slate-500 uppercase">Managed Hospitals</label>
                           <p className="text-sm border border-slate-200 rounded-lg p-2.5 bg-slate-50 text-slate-600">12 Hospitals Across Region</p>
                        </div>
                      </>
                    )}
                    
                    {roleName === 'Hospital Admin' && (
                      <>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Hospital Name</label>
                          <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue="MedCore City Hospital" readOnly />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Department</label>
                          <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue="Administration" readOnly />
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                           <label className="text-xs font-semibold text-slate-500 uppercase">Employee ID</label>
                           <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue="EMP-ADMIN-102" readOnly />
                        </div>
                      </>
                    )}

                    {(roleName === 'Doctor' || roleName === 'Nurse' || roleName === 'Receptionist') && (
                      <>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Department</label>
                          <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue="Cardiology" readOnly />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Employee ID</label>
                          <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue={`EMP-${roleName.toUpperCase()}-405`} readOnly />
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-xs font-semibold text-slate-500 uppercase">Assigned Hospital</label>
                          <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue="MedCore City Hospital" readOnly />
                        </div>
                      </>
                    )}
                  </div>
                  
                  <div className="flex gap-2 pt-4 justify-end">
                    {roleName === 'Super Admin' && <Button variant="outline">Manage Permissions</Button>}
                    {roleName === 'Hospital Admin' && <Button variant="outline">View Hospital Settings</Button>}
                    <Button>Update Info</Button>
                  </div>
                  
                  <div className="p-4 border border-slate-200 rounded-xl bg-white space-y-4 mt-6">
                     <h4 className="text-sm font-semibold text-slate-800 flex items-center">
                       <Globe className="w-4 h-4 mr-2" /> Global Settings
                     </h4>
                     <div className="space-y-4">
                       <div>
                         <label className="text-xs font-semibold text-slate-500 uppercase mb-2 block">Preferred Language</label>
                         <select 
                           className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500 bg-white"
                           value={language}
                           onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                         >
                           {SUPPORTED_LANGUAGES.map(lang => (
                             <option key={lang.code} value={lang.code}>{lang.native} ({lang.name})</option>
                           ))}
                         </select>
                       </div>
                       
                       <div className="flex items-center justify-between">
                         <div>
                           <p className="text-sm font-medium text-slate-900">Auto-detect Language</p>
                           <p className="text-xs text-slate-500">Detect based on browser settings</p>
                         </div>
                         <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={autoDetect}
                              onChange={(e) => setAutoDetect(e.target.checked)}
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                         </label>
                       </div>
                     </div>
                  </div>
                </div>
             )}

             {activeTab === 'professional' && roleName === 'Doctor' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Professional Information</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase">Specialization</label>
                      <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="Interventional Cardiology" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase">Qualification</label>
                      <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="MD, DM (Cardiology)" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase">Experience (Years)</label>
                      <input type="number" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="12" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase">License Number</label>
                      <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="MED-LIC-9824" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase">Consultation Fee</label>
                      <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="₹ 1500" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase">Available Timings</label>
                      <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="09:00 AM - 05:00 PM" />
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end pt-4">
                    <Button variant="outline">Update Schedule</Button>
                    <Button>Save Details</Button>
                  </div>
                </div>
             )}

             {activeTab === 'leave' && roleName === 'Doctor' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-slate-900 border-b pb-2 text-red-600">Emergency Leave Application</h3>
                  <div className="p-4 border border-red-100 bg-red-50 rounded-xl space-y-4">
                    <p className="text-sm text-red-800">You must transfer your pending patients to an available doctor before your leave can be approved.</p>
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 uppercase">Reason for Leave</label>
                        <select className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none bg-white">
                          <option>Medical Emergency</option>
                          <option>Personal Emergency</option>
                          <option>Other</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 uppercase">Transfer Patients To</label>
                        <select className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none bg-white">
                          <option value="">Select Available Doctor...</option>
                          <option value="doc1">Dr. A. Sharma (General Medicine) - 3 patients currently</option>
                          <option value="doc2">Dr. B. Reddy (Internal Medicine) - 5 patients currently</option>
                          <option value="doc3">Dr. C. Patel (Surgery Resident) - 1 patient currently</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 uppercase">Additional Instructions for Transfer</label>
                        <textarea className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none min-h-[80px]" placeholder="e.g. Please check Amit's pending lab results..." />
                      </div>
                    </div>
                    <div className="flex justify-end pt-2">
                      <Button variant="destructive" onClick={() => { alert('Leave application submitted and patients transferred.'); onClose(); }}>Transfer Patients & Apply Leave</Button>
                    </div>
                  </div>
                </div>
             )}

             {activeTab === 'professional' && isNurse && (
                <div className="space-y-6">
                  {/* Merged Account Settings & Professional Info */}
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 border-b pb-2 mb-4">Professional &amp; Account Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Employee ID / NR Number</label>
                        <input
                          type="text"
                          className="w-full border border-slate-200 rounded-lg p-2.5 text-sm font-mono text-slate-600 bg-slate-50 outline-none"
                          value={nurseDraft.employeeId}
                          readOnly
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Role / Designation</label>
                        <input
                          type="text"
                          className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                          value={nurseDraft.role}
                          onChange={(e) => setNurseDraft(prev => ({ ...prev, role: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Department / Ward</label>
                        <input
                          type="text"
                          className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                          value={nurseDraft.department}
                          onChange={(e) => setNurseDraft(prev => ({ ...prev, department: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Shift Timing</label>
                        <select
                          className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500 bg-white"
                          value={nurseDraft.shiftTiming}
                          onChange={(e) => setNurseDraft(prev => ({ ...prev, shiftTiming: e.target.value }))}
                        >
                          <option value="08:00 AM - 04:00 PM">08:00 AM - 04:00 PM</option>
                          <option value="04:00 PM - 12:00 AM">04:00 PM - 12:00 AM</option>
                          <option value="12:00 AM - 08:00 AM">12:00 AM - 08:00 AM</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Nursing License</label>
                        <input
                          type="text"
                          className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                          value={nurseDraft.licenseNumber}
                          onChange={(e) => setNurseDraft(prev => ({ ...prev, licenseNumber: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Assigned Hospital</label>
                        <input
                          type="text"
                          className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                          value={nurseDraft.assignedHospital}
                          onChange={(e) => setNurseDraft(prev => ({ ...prev, assignedHospital: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Global & Alert Settings merged from Account Settings */}
                  <div className="p-4 border border-slate-200 rounded-xl bg-white space-y-4">
                    <h4 className="text-sm font-semibold text-slate-800 flex items-center">
                      <Globe className="w-4 h-4 mr-2 text-teal-600" /> Account &amp; Global Settings
                    </h4>
                    <div className="space-y-3.5">
                      <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase mb-1.5 block">Preferred Language</label>
                        <select
                          className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500 bg-white"
                          value={draftLanguage}
                          onChange={(e) => {
                            setDraftLanguage(e.target.value as LanguageCode);
                            setDraftAutoDetect(false);
                          }}
                        >
                          {SUPPORTED_LANGUAGES.map(lang => (
                            <option key={lang.code} value={lang.code}>{lang.native} ({lang.name})</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-900">Auto-detect Language</p>
                          <p className="text-xs text-slate-500">Detect based on browser settings</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={draftAutoDetect}
                            onChange={(e) => setDraftAutoDetect(e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                        </label>
                      </div>

                      <div className="border-t border-slate-100 pt-3 space-y-2.5 text-xs">
                        <label className="flex items-center justify-between cursor-pointer">
                          <span className="font-medium text-slate-700">Critical / STAT Audio Chimes</span>
                          <input
                            type="checkbox"
                            checked={nurseDraft.soundAlerts}
                            onChange={(e) => setNurseDraft(prev => ({ ...prev, soundAlerts: e.target.checked }))}
                            className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center justify-between cursor-pointer">
                          <span className="font-medium text-slate-700">Urgent Vitals Reminders</span>
                          <input
                            type="checkbox"
                            checked={nurseDraft.vitalsReminders}
                            onChange={(e) => setNurseDraft(prev => ({ ...prev, vitalsReminders: e.target.checked }))}
                            className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center justify-between cursor-pointer">
                          <span className="font-medium text-slate-700">Shift Handover Sync Alerts</span>
                          <input
                            type="checkbox"
                            checked={nurseDraft.handoverAlerts}
                            onChange={(e) => setNurseDraft(prev => ({ ...prev, handoverAlerts: e.target.checked }))}
                            className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button type="button" onClick={handleNurseSaveProfessional} className="bg-teal-600 hover:bg-teal-700 text-white">
                      <Save className="w-4 h-4 mr-1.5" />
                      Save Changes
                    </Button>
                  </div>

                  {/* Activity Section merged into Professional Info */}
                  <div className="space-y-4 pt-2 border-t border-slate-200">
                    <h3 className="text-base font-semibold text-slate-900">Activity</h3>

                    <div className="space-y-2.5">
                      <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Login History</h4>
                      <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                            <tr>
                              <th className="px-3.5 py-2.5 font-medium">Date &amp; Time</th>
                              <th className="px-3.5 py-2.5 font-medium">Device &amp; IP</th>
                              <th className="px-3.5 py-2.5 font-medium">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            <tr>
                              <td className="px-3.5 py-2.5 text-slate-600">Today, 08:02 AM</td>
                              <td className="px-3.5 py-2.5 text-slate-600">Ward Workstation • 10.12.4.18</td>
                              <td className="px-3.5 py-2.5"><Badge variant="success" className="text-[10px]">Success</Badge></td>
                            </tr>
                            <tr>
                              <td className="px-3.5 py-2.5 text-slate-600">Yesterday, 07:55 AM</td>
                              <td className="px-3.5 py-2.5 text-slate-600">iPad Ward 5B • 10.12.4.42</td>
                              <td className="px-3.5 py-2.5"><Badge variant="success" className="text-[10px]">Success</Badge></td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Recent System Actions</h4>
                      <div className="border border-slate-200 rounded-xl bg-white divide-y divide-slate-100 px-3.5">
                        {nurseProfile.activityLog.map((item) => (
                          <div key={item.id} className="py-2.5 flex gap-3 items-center">
                            <div className="w-7 h-7 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                              <Activity className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-slate-900 truncate">{item.title}</p>
                              <p className="text-[11px] text-slate-500">{item.module} • {item.time}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
             )}

             {activeTab === 'work' && roleName === 'Receptionist' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Work Information</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase">Desk / Counter Number</label>
                      <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="Main Entrance - Counter 2" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase">Shift Timing</label>
                      <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="Evening (02:00 PM - 10:00 PM)" />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-500 uppercase">Employee ID</label>
                      <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm text-slate-500 bg-slate-50 outline-none" defaultValue="EMP-RECEP-210" readOnly />
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end pt-4">
                    <Button>Update Shift</Button>
                  </div>
                </div>
             )}

             {activeTab === 'health' && roleName === 'Patient' && (
               <div className="space-y-6">
                 <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Health Information</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div className="space-y-1">
                     <label className="text-xs font-semibold text-slate-500 uppercase">Blood Group</label>
                     <select className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500 bg-white">
                        <option>A+</option><option>O+</option><option>B+</option><option>AB+</option>
                     </select>
                   </div>
                   <div className="space-y-1">
                     <label className="text-xs font-semibold text-slate-500 uppercase">Allergies</label>
                     <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="Penicillin, Peanuts" />
                   </div>
                   <div className="space-y-1 sm:col-span-2">
                     <label className="text-xs font-semibold text-slate-500 uppercase">Chronic Diseases</label>
                     <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="Hypertension (Managed)" />
                   </div>
                   <div className="col-span-full border-t pt-4">
                     <h4 className="text-sm font-semibold text-slate-700 mb-4">Emergency Contact</h4>
                   </div>
                   <div className="space-y-1">
                     <label className="text-xs font-semibold text-slate-500 uppercase">Name</label>
                     <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="Jane Doe" />
                   </div>
                   <div className="space-y-1">
                     <label className="text-xs font-semibold text-slate-500 uppercase">Phone & Relation</label>
                     <div className="flex gap-2">
                       <input type="text" className="w-1/2 border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="Wife" />
                       <input type="text" className="w-1/2 border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="+1 (555) 0198-235" />
                     </div>
                   </div>
                 </div>
                 <div className="flex justify-end pt-4">
                    <Button>Update Health Info</Button>
                 </div>
               </div>
             )}

             {activeTab === 'insurance' && roleName === 'Patient' && (
               <div className="space-y-6">
                 <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Insurance Details</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div className="space-y-1">
                     <label className="text-xs font-semibold text-slate-500 uppercase">Provider Name</label>
                     <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="HealthGuard Insurance" />
                   </div>
                   <div className="space-y-1">
                     <label className="text-xs font-semibold text-slate-500 uppercase">Policy Number</label>
                     <input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="POL-5542-8819" />
                   </div>
                   <div className="space-y-1">
                     <label className="text-xs font-semibold text-slate-500 uppercase">Validity</label>
                     <input type="date" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" defaultValue="2028-12-31" />
                   </div>
                   <div className="space-y-1 sm:col-span-2 mt-2">
                     <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                        <Plus className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                        <p className="text-sm font-medium text-slate-900">Upload Insurance Card</p>
                        <p className="text-xs text-slate-500 mt-1">JPEG, PNG or PDF up to 5MB</p>
                     </div>
                   </div>
                 </div>
                 <div className="flex justify-end pt-4">
                    <Button>Save Insurance Details</Button>
                 </div>
               </div>
             )}

             {activeTab === 'security' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-base font-semibold text-slate-900">Security &amp; Passwords</h3>
                    {isNurse && nurseProfile.passwordUpdatedAt && (
                      <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Last updated: {nurseProfile.passwordUpdatedAt}
                      </span>
                    )}
                  </div>
                  
                  <div className="p-4 border border-slate-200 rounded-xl bg-white space-y-3.5">
                     <h4 className="text-sm font-semibold text-slate-800">Change Password</h4>
                     {isNurse ? (
                       <div className="space-y-3">
                         {passwordStatus && (
                           <div className={`p-2.5 rounded-lg text-xs font-medium flex items-center gap-2 border ${
                             passwordStatus.type === 'success'
                               ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                               : 'bg-red-50 text-red-700 border-red-200'
                           }`}>
                             {passwordStatus.type === 'success' ? (
                               <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                             ) : (
                               <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                             )}
                             <span>{passwordStatus.text}</span>
                           </div>
                         )}
                         <input
                           type="password"
                           placeholder="Current Password"
                           value={currentPassword}
                           onChange={(e) => setCurrentPassword(e.target.value)}
                           className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                         />
                         <input
                           type="password"
                           placeholder="New Password"
                           value={newPassword}
                           onChange={(e) => setNewPassword(e.target.value)}
                           className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                         />
                         <input
                           type="password"
                           placeholder="Confirm New Password"
                           value={confirmPassword}
                           onChange={(e) => setConfirmPassword(e.target.value)}
                           className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500"
                         />
                         <Button type="button" onClick={handleNurseUpdatePassword} className="w-full mt-1 bg-teal-600 hover:bg-teal-700 text-white">
                           Update Password
                         </Button>
                       </div>
                     ) : (
                       <div className="space-y-3">
                         <input type="password" placeholder="Current Password" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" />
                         <input type="password" placeholder="New Password" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" />
                         <input type="password" placeholder="Confirm New Password" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-teal-500" />
                         <Button className="w-full mt-2">Update Password</Button>
                       </div>
                     )}
                  </div>

                  <div className="p-4 border border-slate-200 rounded-xl bg-white flex items-center justify-between gap-3">
                     <div>
                       <h4 className="text-sm font-semibold text-slate-800">Multi-Factor Authentication (MFA)</h4>
                       <p className="text-xs text-slate-500 mt-0.5">Add an extra layer of security to your account.</p>
                     </div>
                     <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={isNurse ? nurseProfile.mfaEnabled : undefined}
                          defaultChecked={!isNurse ? true : undefined}
                          onChange={(e) => {
                            if (isNurse && updateNurseProfile) {
                              updateNurseProfile(
                                { mfaEnabled: e.target.checked },
                                e.target.checked ? 'Enabled MFA Security' : 'Disabled MFA Security',
                                'Security Module'
                              );
                            }
                          }}
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                     </label>
                  </div>

                  <div className="p-4 border border-slate-200 rounded-xl bg-white space-y-3.5">
                     <h4 className="text-sm font-semibold text-slate-800">Active Sessions</h4>
                     <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg overflow-hidden">
                       <div className="p-3 bg-slate-50 flex justify-between items-center gap-2">
                         <div>
                           <p className="text-sm font-medium text-slate-900">Ward 5B Workstation (Chrome)</p>
                           <p className="text-xs text-slate-500 flex items-center mt-0.5"><MapPin className="w-3 h-3 mr-1" /> Current Session</p>
                         </div>
                         <Badge variant="success" className="text-[10px]">Active</Badge>
                       </div>
                       {!mobileSessionRevoked && (
                         <div className="p-3 bg-white flex justify-between items-center gap-2">
                           <div>
                             <p className="text-sm font-medium text-slate-900">iPad Ward 5B (Safari)</p>
                             <p className="text-xs text-slate-500 flex items-center mt-0.5"><MapPin className="w-3 h-3 mr-1" /> Last active: 2 hours ago</p>
                           </div>
                           <Button
                             type="button"
                             variant="ghost"
                             size="sm"
                             onClick={() => setMobileSessionRevoked(true)}
                             className="text-red-500 h-8 px-2 hover:bg-red-50 hover:text-red-600"
                           >
                             Revoke
                           </Button>
                         </div>
                       )}
                     </div>
                     <Button
                       type="button"
                       variant="destructive"
                       onClick={() => {
                         onClose();
                         navigate('/');
                       }}
                       className="w-full"
                     >
                       <LogOut className="w-4 h-4 mr-2" /> Logout from All Devices
                     </Button>
                  </div>
                </div>
             )}

             {activeTab === 'activity' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Recent Activity</h3>
                  
                  <div className="space-y-4">
                     <h4 className="text-sm font-semibold text-slate-800">Login History</h4>
                     <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                       <table className="w-full text-sm text-left">
                         <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                           <tr>
                             <th className="px-4 py-3 font-medium">Date & Time</th>
                             <th className="px-4 py-3 font-medium">Device & IP</th>
                             <th className="px-4 py-3 font-medium">Status</th>
                           </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                           <tr>
                             <td className="px-4 py-3 text-slate-600">Oct 16, 2023 09:41 AM</td>
                             <td className="px-4 py-3 text-slate-600">Mac OSX • 192.168.1.1</td>
                             <td className="px-4 py-3"><Badge variant="success" className="text-[10px]">Success</Badge></td>
                           </tr>
                           <tr>
                             <td className="px-4 py-3 text-slate-600">Oct 15, 2023 18:22 PM</td>
                             <td className="px-4 py-3 text-slate-600">iPhone iOS • 10.0.1.55</td>
                             <td className="px-4 py-3"><Badge variant="success" className="text-[10px]">Success</Badge></td>
                           </tr>
                         </tbody>
                       </table>
                     </div>
                  </div>

                  <div className="space-y-4 pt-2">
                     <h4 className="text-sm font-semibold text-slate-800">Recent System Actions</h4>
                     <div className="divide-y divide-slate-100">
                       <div className="py-3 flex gap-4">
                         <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                           <Activity className="w-4 h-4" />
                         </div>
                         <div>
                           <p className="text-sm font-medium text-slate-900">Updated Profile Picture</p>
                           <p className="text-xs text-slate-500 mt-1">Profile Module • 2 days ago</p>
                         </div>
                       </div>
                       <div className="py-3 flex gap-4">
                         <div className="w-8 h-8 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                           <Key className="w-4 h-4" />
                         </div>
                         <div>
                           <p className="text-sm font-medium text-slate-900">Changed Password</p>
                           <p className="text-xs text-slate-500 mt-1">Security Module • 1 week ago</p>
                         </div>
                       </div>
                     </div>
                     <Button variant="outline" className="w-full">View Full Logs</Button>
                  </div>
                </div>
             )}
           </div>
        </div>
      </div>
    </Drawer>
  );
}
