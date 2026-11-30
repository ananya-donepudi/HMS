import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Fingerprint,
  Users,
  Globe,
  CheckCircle2,
  X,
  Phone,
  MapPin,
  Eye,
} from 'lucide-react';
import { usePatient } from '@/src/context/PatientContext';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '@/src/contexts/LanguageContext';
import {
  PatientLoadingSkeleton,
  PatientEmptyState,
  PatientErrorState,
} from '@/src/components/patient/PatientStateView';
import { cn } from '@/src/lib/utils';

export function PatientProfile() {
  const {
    activeMember,
    members,
    setActiveMemberId,
    updateMemberContact,
    biometricLock,
    setBiometricLock,
    consents,
    toggleConsent,
    caregivers,
    toggleCaregiverPermission,
    removeCaregiver,
    largeTextMode,
    setLargeTextMode,
    viewState,
  } = usePatient();
  const { language, setLanguage } = useLanguage();

  const [section, setSection] = useState<'identity' | 'family' | 'privacy'>('identity');
  const [editMobileOpen, setEditMobileOpen] = useState(false);
  const [draftMobile, setDraftMobile] = useState(activeMember.commMobile);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const [draftAddress, setDraftAddress] = useState(activeMember.commAddress);
  const [editAddressOpen, setEditAddressOpen] = useState(false);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdError, setPwdError] = useState('');

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  if (viewState === 'loading') return <PatientLoadingSkeleton cards={3} />;
  if (viewState === 'error') return <PatientErrorState />;
  if (viewState === 'empty') {
    return (
      <PatientEmptyState
        title="Profile unavailable"
        description="Sign in again to access Aadhaar KYC and consent preferences."
      />
    );
  }

  const handleSaveMobile = () => {
    if (!otpSent) {
      setOtpSent(true);
      return;
    }
    if (otpCode.trim().length < 4) return;
    updateMemberContact(activeMember.id, draftMobile.trim(), activeMember.commAddress);
    setEditMobileOpen(false);
    setOtpSent(false);
    setOtpCode('');
    showToast('Hospital communication mobile verified via OTP & updated');
  };

  const handleSaveAddress = () => {
    if (!draftAddress.trim()) return;
    updateMemberContact(activeMember.id, activeMember.commMobile, draftAddress.trim());
    setEditAddressOpen(false);
    showToast('Current communication address updated (audit logged)');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currPwd || newPwd.length < 8) {
      setPwdError('Enter current password and a new password of at least 8 characters.');
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdError('New passwords do not match.');
      return;
    }
    setPwdError('');
    setPasswordModalOpen(false);
    setCurrPwd('');
    setNewPwd('');
    setConfirmPwd('');
    showToast('Password updated securely');
  };

  return (
    <div className="p-4 space-y-4 pb-8">
      {toastMsg && (
        <div className="rounded-xl bg-teal-700 text-white px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between shadow-md">
          <span>{toastMsg}</span>
          <button type="button" onClick={() => setToastMsg(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div>
        <h1 className="text-xl font-bold text-slate-900">Profile, Family & Security</h1>
        <p className="text-xs text-slate-600 mt-0.5">
          Aadhaar eKYC identity, caregiver permissions & consent preferences
        </p>
      </div>

      {/* Section Switcher */}
      <div className="grid grid-cols-3 rounded-2xl bg-slate-200/70 p-1 gap-1">
        {[
          { id: 'identity', label: 'Account & KYC' },
          { id: 'family', label: 'Family & Care' },
          { id: 'privacy', label: 'Consent & UI' },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id as typeof section)}
            className={cn(
              'min-h-[40px] rounded-xl text-xs font-bold transition-colors',
              section === tab.id ? 'bg-white text-teal-800 shadow-2xs' : 'text-slate-600'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SECTION 1: AADHAAR VERIFIED KYC + EDITABLE HMS CONTACT & SECURITY */}
      {section === 'identity' && (
        <div className="space-y-4">
          {/* Verified Aadhaar / ABHA Identity (Read-Only) */}
          <div className="rounded-2xl bg-white border border-teal-200 p-4 shadow-2xs space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-teal-700 shrink-0" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Aadhaar eKYC & ABHA Identity</h2>
                  <p className="text-[11px] text-teal-700 font-semibold">
                    Verified • Read-Only in Hospital App
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 rounded-xl p-3">
              <div>
                <p className="text-slate-500">Full Name</p>
                <p className="font-bold text-slate-900 mt-0.5">{activeMember.name}</p>
              </div>
              <div>
                <p className="text-slate-500">Date of Birth</p>
                <p className="font-bold text-slate-900 mt-0.5">{activeMember.aadhaarDob}</p>
              </div>
              <div>
                <p className="text-slate-500">Masked Aadhaar</p>
                <p className="font-bold text-slate-900 tabular-nums mt-0.5">{activeMember.aadhaarMasked}</p>
              </div>
              <div>
                <p className="text-slate-500">ABHA Address</p>
                <p className="font-bold text-blue-700 truncate mt-0.5">{activeMember.abhaAddress}</p>
              </div>
            </div>

            <p className="text-[11px] text-slate-600 leading-relaxed">
              Per UIDAI & Aadhaar Act regulations, core Aadhaar demographics or Aadhaar-linked mobile numbers cannot be altered inside a hospital app. Update official Aadhaar records via UIDAI / Aadhaar Seva Kendra.
            </p>
          </div>

          {/* Editable Hospital Contact Details */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Hospital Contact Details (Editable)</h2>

            <div className="rounded-xl bg-slate-50 p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> Communication Mobile (OTP Required)
                </p>
                <p className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                  {activeMember.commMobile}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftMobile(activeMember.commMobile);
                  setOtpSent(false);
                  setEditMobileOpen(true);
                }}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-blue-700"
              >
                Change
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> Current Residential / Delivery Address
                </p>
                <p className="text-xs font-semibold text-slate-800 mt-0.5 leading-relaxed">
                  {activeMember.commAddress}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftAddress(activeMember.commAddress);
                  setEditAddressOpen(true);
                }}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-blue-700 shrink-0"
              >
                Edit
              </button>
            </div>
          </div>

          {/* Security: Biometric Lock & Password */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">App Security</h2>

            <div className="flex items-center justify-between gap-3 py-1">
              <div className="flex items-start gap-2.5">
                <Fingerprint className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Device Biometric App Lock</p>
                  <p className="text-xs text-slate-500">
                    Uses phone Face ID / Fingerprint (hospital never stores Aadhaar biometrics)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBiometricLock(!biometricLock);
                  showToast(!biometricLock ? 'Biometric app lock enabled' : 'Biometric lock turned off');
                }}
                aria-pressed={biometricLock}
                className={cn(
                  'min-h-[36px] w-14 rounded-full p-1 transition-colors shrink-0',
                  biometricLock ? 'bg-teal-600' : 'bg-slate-300'
                )}
              >
                <div
                  className={cn(
                    'h-7 w-7 rounded-full bg-white shadow transition-transform',
                    biometricLock ? 'translate-x-5' : 'translate-x-0'
                  )}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 text-xs font-bold text-slate-800 flex items-center justify-center gap-2 hover:bg-slate-50"
            >
              <Lock className="h-4 w-4 text-blue-600" />
              Change Portal Password
            </button>
          </div>
        </div>
      )}

      {/* SECTION 2: FAMILY PROFILES & CAREGIVER ACCESS */}
      {section === 'family' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Linked Family Profiles</h2>
            </div>
            <p className="text-xs text-slate-600">
              Tap a family member to switch their medicines, visits, and records view.
            </p>
            <div className="space-y-2">
              {members.map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setActiveMemberId(m.id);
                    showToast(`Switched active profile to ${m.name}`);
                  }}
                  className={cn(
                    'w-full min-h-[56px] rounded-xl border p-3 flex items-center justify-between text-left',
                    m.id === activeMember.id
                      ? 'border-teal-600 bg-teal-50/50'
                      : 'border-slate-200 bg-white'
                  )}
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {m.name} ({m.relation})
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {m.age} yrs • UHID {m.uhid}
                    </p>
                  </div>
                  {m.id === activeMember.id && (
                    <CheckCircle2 className="h-5 w-5 text-teal-700 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Authorized Caregivers</h2>
            <p className="text-xs text-slate-600">
              Control what trusted family caregivers can see or manage on your behalf.
            </p>
            {caregivers.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">No active caregivers authorized.</p>
            ) : (
              caregivers.map(cg => (
                <div
                  key={cg.id}
                  className="rounded-xl border border-slate-200 p-3.5 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {cg.name} ({cg.relation})
                      </p>
                      <p className="text-slate-500 tabular-nums">{cg.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removeCaregiver(cg.id);
                        showToast(`Revoked caregiver access for ${cg.name}`);
                      }}
                      className="min-h-[36px] px-2.5 rounded-lg bg-rose-50 text-rose-700 font-bold"
                    >
                      Revoke
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { key: 'canViewRecords', label: 'View Lab Reports' },
                      { key: 'canLogMeds', label: 'Manage Medicines' },
                      { key: 'canBookVisits', label: 'Book Visits' },
                      { key: 'canPayBills', label: 'Pay Bills' },
                    ].map(perm => {
                      const active = cg[perm.key as keyof typeof cg] as boolean;
                      return (
                        <button
                          key={perm.key}
                          type="button"
                          onClick={() =>
                            toggleCaregiverPermission(
                              cg.id,
                              perm.key as 'canViewRecords' | 'canLogMeds' | 'canBookVisits' | 'canPayBills'
                            )
                          }
                          className={cn(
                            'min-h-[40px] px-2.5 rounded-xl border font-semibold text-left flex items-center justify-between',
                            active
                              ? 'border-teal-600 bg-teal-50 text-teal-900'
                              : 'border-slate-200 text-slate-500'
                          )}
                        >
                          <span>{perm.label}</span>
                          <span>{active ? 'On' : 'Off'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SECTION 3: CONSENT (DPDP 2023) & ACCESSIBILITY */}
      {section === 'privacy' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Privacy & Consent Manager (DPDP Act & ABDM)
            </h2>
            {[
              {
                key: 'abdmShare' as const,
                title: 'ABDM Health Record Sharing',
                desc: 'Share verified lab reports & Rx via your ABHA address when you approve',
              },
              {
                key: 'pushMedReminders' as const,
                title: 'Medication Dose Push Reminders',
                desc: 'Alert when a meal-timed dose is due or about to run out',
              },
              {
                key: 'smsAlerts' as const,
                title: 'SMS Alerts for Appointments & Labs',
                desc: 'Backup SMS for critical report ready & slot changes',
              },
              {
                key: 'caregiverVisibility' as const,
                title: 'Caregiver Emergency Notification',
                desc: 'Notify emergency contact if multiple critical doses are missed',
              },
            ].map(item => {
              const on = consents[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-b-0"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">{item.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleConsent(item.key)}
                    aria-pressed={on}
                    className={cn(
                      'min-h-[34px] w-12 rounded-full p-1 transition-colors shrink-0',
                      on ? 'bg-teal-600' : 'bg-slate-300'
                    )}
                  >
                    <div
                      className={cn(
                        'h-6 w-6 rounded-full bg-white shadow transition-transform',
                        on ? 'translate-x-4' : 'translate-x-0'
                      )}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Eye className="h-4 w-4 text-blue-600" /> Accessibility & Language
            </h2>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-900">Senior-Friendly Large Text</p>
                <p className="text-[11px] text-slate-500">Increases reading size across all screens</p>
              </div>
              <button
                type="button"
                onClick={() => setLargeTextMode(!largeTextMode)}
                className={cn(
                  'min-h-[36px] px-3 rounded-xl text-xs font-bold border',
                  largeTextMode
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                )}
              >
                {largeTextMode ? 'On (Large)' : 'Standard'}
              </button>
            </div>

            <div className="space-y-1.5 pt-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" /> App Language
              </label>
              <select
                value={language}
                onChange={e => setLanguage(e.target.value as LanguageCode)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-900"
              >
                {SUPPORTED_LANGUAGES.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.native} ({lang.name})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Edit with OTP Sheet */}
      {editMobileOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Update Communication Mobile</h3>
              <button
                type="button"
                onClick={() => setEditMobileOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Updates your hospital SMS/call contact only (does not modify UIDAI Aadhaar mobile).
            </p>
            <input
              type="tel"
              value={draftMobile}
              onChange={e => setDraftMobile(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 text-sm font-semibold"
            />
            {otpSent && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-teal-700">
                  Enter 6-digit OTP sent to {draftMobile}
                </label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="e.g. 482910"
                  value={otpCode}
                  onChange={e => setOtpCode(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-teal-500 px-3 text-sm font-bold tracking-widest tabular-nums"
                />
              </div>
            )}
            <button
              type="button"
              onClick={handleSaveMobile}
              className="w-full min-h-[44px] rounded-xl bg-teal-600 text-white text-sm font-bold"
            >
              {otpSent ? 'Verify OTP & Save' : 'Send Verification OTP'}
            </button>
          </div>
        </div>
      )}

      {/* Address Edit Sheet */}
      {editAddressOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Update Current Address</h3>
              <button
                type="button"
                onClick={() => setEditAddressOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <textarea
              rows={3}
              value={draftAddress}
              onChange={e => setDraftAddress(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-xs font-medium text-slate-900"
            />
            <button
              type="button"
              onClick={handleSaveAddress}
              className="w-full min-h-[44px] rounded-xl bg-teal-600 text-white text-sm font-bold"
            >
              Save Current Address
            </button>
          </div>
        </div>
      )}

      {/* Password Update Modal */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handlePasswordSubmit}
            className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Change Portal Password</h3>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {pwdError && (
              <p className="text-xs font-semibold text-rose-700 bg-rose-50 p-2.5 rounded-xl">
                {pwdError}
              </p>
            )}
            <input
              type="password"
              placeholder="Current Password"
              value={currPwd}
              onChange={e => setCurrPwd(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 text-xs"
            />
            <input
              type="password"
              placeholder="New Password (min 8 chars)"
              value={newPwd}
              onChange={e => setNewPwd(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 text-xs"
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              value={confirmPwd}
              onChange={e => setConfirmPwd(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 text-xs"
            />
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-blue-600 text-white text-sm font-bold"
            >
              Update Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
