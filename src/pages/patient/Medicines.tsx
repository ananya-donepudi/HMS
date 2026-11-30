import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Check,
  AlertCircle,
  FileText,
  ShoppingBag,
  Truck,
  Store,
  RefreshCw,
  ShieldAlert,
  Clock,
  CheckCircle2,
  X,
  Download,
} from 'lucide-react';
import {
  usePatient,
  MealTiming,
  MedicationDose,
  PrescriptionItem,
} from '@/src/context/PatientContext';
import {
  PatientLoadingSkeleton,
  PatientEmptyState,
  PatientErrorState,
} from '@/src/components/patient/PatientStateView';
import { downloadRecordDocument } from '@/src/lib/calendarUtils';
import { cn } from '@/src/lib/utils';

const MEAL_ORDER: MealTiming[] = [
  'Before Breakfast',
  'After Breakfast',
  'Before Lunch',
  'After Lunch',
  'Before Dinner',
  'After Dinner',
  'At Bedtime',
];

export function PatientMedicines() {
  const location = useLocation();
  const {
    activeMember,
    doses,
    toggleDoseTaken,
    resolveMissedDose,
    prescriptions,
    requestRefill,
    orders,
    placePharmacyOrder,
    viewState,
  } = usePatient();

  const [subTab, setSubTab] = useState<'schedule' | 'prescriptions' | 'pharmacy'>('schedule');
  const [rxFilter, setRxFilter] = useState<'active' | 'past'>('active');
  const [missedModal, setMissedModal] = useState<MedicationDose | null>(null);
  const [viewRxModal, setViewRxModal] = useState<PrescriptionItem | null>(null);
  const [selectedForOrder, setSelectedForOrder] = useState<Record<string, number>>({});
  const [fulfillment, setFulfillment] = useState<'Home Delivery' | 'Hospital Pharmacy Pickup'>(
    'Hospital Pharmacy Pickup'
  );
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'Card' | 'Pay at Counter'>('UPI');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const state = location.state as { subTab?: 'schedule' | 'prescriptions' | 'pharmacy' } | null;
    if (state?.subTab) {
      setSubTab(state.subTab);
    }
  }, [location.state]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  if (viewState === 'loading') return <PatientLoadingSkeleton cards={3} />;
  if (viewState === 'error') return <PatientErrorState />;

  const memberDoses = doses.filter(d => d.memberId === activeMember.id);
  const memberRx = prescriptions.filter(p => p.memberId === activeMember.id);

  if (viewState === 'empty') {
    return (
      <PatientEmptyState
        title="No active prescriptions"
        description={`No medicines are currently prescribed for ${activeMember.name}.`}
      />
    );
  }

  const activeRx = memberRx.filter(p => p.status === 'Active');
  const pastRx = memberRx.filter(p => p.status !== 'Active');
  const displayedRx = rxFilter === 'active' ? activeRx : pastRx;

  const orderItems = activeRx.filter(p => (selectedForOrder[p.id] || 0) > 0);
  const orderSubtotal = orderItems.reduce(
    (sum, p) => sum + p.unitPackPrice * (selectedForOrder[p.id] || 0),
    0
  );
  const deliveryFee = fulfillment === 'Home Delivery' && orderSubtotal > 0 ? 40 : 0;

  const handleToggleOrderQty = (med: PrescriptionItem, delta: number) => {
    if (!med.inStock) return;
    setSelectedForOrder(prev => {
      const next = Math.max(0, Math.min(2, (prev[med.id] || 0) + delta));
      const copy = { ...prev };
      if (next === 0) delete copy[med.id];
      else copy[med.id] = next;
      return copy;
    });
  };

  const handlePlaceOrder = () => {
    if (orderItems.length === 0) return;
    const summary = orderItems
      .map(item => `${item.name} ${item.strength} (${selectedForOrder[item.id]}x ${item.prescribedPackLabel})`)
      .join(', ');
    const created = placePharmacyOrder({
      itemsSummary: summary,
      fulfillment,
      totalAmount: orderSubtotal + deliveryFee,
      paymentMethod: paymentMode,
      etaText:
        fulfillment === 'Home Delivery'
          ? 'Expected delivery today by 06:30 PM'
          : 'Ready in ~20 mins at Ground Floor Pharmacy Counter 2',
    });
    setSelectedForOrder({});
    setCheckoutOpen(false);
    showToast(`Order ${created.id} confirmed & sent to Hospital Pharmacy`);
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

      {/* Header & Segmented Switch */}
      <div className="space-y-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Medications & Pharmacy</h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Synced with {activeMember.name}’s hospital prescriptions
          </p>
        </div>

        <div className="grid grid-cols-3 rounded-2xl bg-slate-200/70 p-1 gap-1">
          {[
            { id: 'schedule', label: 'Daily Tracker' },
            { id: 'prescriptions', label: 'Prescriptions' },
            { id: 'pharmacy', label: 'Pharmacy' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={cn(
                'min-h-[40px] rounded-xl text-xs font-bold transition-colors',
                subTab === tab.id
                  ? 'bg-white text-teal-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: DAILY MEAL-SLOTTED TRACKER */}
      {subTab === 'schedule' && (
        <div className="space-y-4">
          {memberRx.some(r => r.recentlyUpdated) && (
            <div className="rounded-2xl bg-blue-50 border border-blue-200 p-3.5 text-xs text-blue-950 space-y-1">
              <p className="font-bold">Prescription Recently Updated</p>
              <p className="text-blue-900">
                Dr. Ravi Kumar adjusted Metformin SR to 500mg Twice Daily. Your daily meal schedule reflects this update.
              </p>
            </div>
          )}

          {MEAL_ORDER.map(slot => {
            const slotDoses = memberDoses.filter(d => d.timing === slot);
            if (slotDoses.length === 0) return null;

            return (
              <div key={slot} className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {slot}
                  </h2>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {slotDoses[0].scheduledTime}
                  </span>
                </div>

                <div className="space-y-2">
                  {slotDoses.map(dose => {
                    const isTaken = dose.status === 'taken';
                    const isMissed = dose.status === 'missed';
                    const isDue = dose.status === 'due';

                    return (
                      <div
                        key={dose.id}
                        className={cn(
                          'rounded-2xl border bg-white p-3.5 flex items-center gap-3 shadow-2xs',
                          isMissed
                            ? 'border-amber-300 bg-amber-50/40'
                            : isDue
                            ? 'border-blue-300 bg-blue-50/30'
                            : 'border-slate-200/80'
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (isMissed) {
                              setMissedModal(dose);
                            } else {
                              toggleDoseTaken(dose.id);
                              if (!isTaken) showToast(`Marked ${dose.medicineName} as taken`);
                            }
                          }}
                          className={cn(
                            'h-11 w-11 rounded-xl border-2 flex items-center justify-center shrink-0 transition-colors',
                            isTaken
                              ? 'bg-teal-600 border-teal-600 text-white'
                              : isMissed
                              ? 'bg-white border-amber-500 text-amber-700'
                              : 'bg-white border-blue-500 text-transparent hover:bg-blue-50'
                          )}
                          aria-label={`Toggle ${dose.medicineName} (${dose.timing})`}
                        >
                          {isMissed ? (
                            <AlertCircle className="h-5 w-5" />
                          ) : (
                            <Check className="h-5 w-5 stroke-[2.5]" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={cn(
                                'text-sm font-bold truncate',
                                isTaken ? 'text-slate-500 line-through' : 'text-slate-900'
                              )}
                            >
                              {dose.medicineName} {dose.strength}
                            </p>
                            <span
                              className={cn(
                                'text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0 tabular-nums',
                                isTaken
                                  ? 'bg-teal-100 text-teal-800'
                                  : isMissed
                                  ? 'bg-amber-100 text-amber-900'
                                  : isDue
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-slate-100 text-slate-600'
                              )}
                            >
                              {isTaken
                                ? `Taken ${dose.takenAt}`
                                : isMissed
                                ? 'Missed'
                                : isDue
                                ? 'Due Now'
                                : 'Upcoming'}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-700 mt-0.5">
                            {dose.doseAmount} • {dose.timing}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">{dose.instructions}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="rounded-xl bg-slate-100 p-3 text-xs text-slate-600 leading-relaxed">
            <strong>Note:</strong> Checkboxes record your self-reported intake for your own tracking and doctor review. If you miss a dose, tap the amber icon for guidance.
          </div>
        </div>
      )}

      {/* TAB 2: PRESCRIPTIONS (ACTIVE VS COMPLETED / DISCONTINUED) */}
      {subTab === 'prescriptions' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRxFilter('active')}
              className={cn(
                'flex-1 min-h-[44px] rounded-xl text-xs font-bold border transition-colors',
                rxFilter === 'active'
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-white text-slate-700 border-slate-200'
              )}
            >
              Current ({activeRx.length})
            </button>
            <button
              type="button"
              onClick={() => setRxFilter('past')}
              className={cn(
                'flex-1 min-h-[44px] rounded-xl text-xs font-bold border transition-colors',
                rxFilter === 'past'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200'
              )}
            >
              Completed / Stopped ({pastRx.length})
            </button>
          </div>

          <div className="space-y-3">
            {displayedRx.map(rx => (
              <div
                key={rx.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {rx.name} <span className="text-sm font-semibold text-teal-700">{rx.strength}</span>
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {rx.purpose} • {rx.prescribedBy}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0',
                      rx.status === 'Active'
                        ? 'bg-teal-50 text-teal-800'
                        : rx.status === 'Completed'
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-rose-50 text-rose-700'
                    )}
                  >
                    {rx.status}
                  </span>
                </div>

                {rx.recentlyUpdated && rx.updateNote && (
                  <div className="rounded-xl bg-blue-50 border border-blue-200 p-2.5 text-xs text-blue-900">
                    <strong>Updated:</strong> {rx.updateNote}
                  </div>
                )}

                {rx.discontinuedReason && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-700">
                    <strong>Stopped:</strong> {rx.discontinuedReason}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 rounded-xl p-3">
                  <div>
                    <p className="text-slate-500">Schedule</p>
                    <p className="font-bold text-slate-900 mt-0.5">{rx.frequency}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Meal Timing</p>
                    <p className="font-bold text-slate-900 mt-0.5">{rx.timingLabel}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Course Length</p>
                    <p className="font-bold text-slate-900 tabular-nums mt-0.5">{rx.durationDays} days</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Remaining</p>
                    <p
                      className={cn(
                        'font-bold tabular-nums mt-0.5',
                        rx.status === 'Active' && rx.daysRemaining <= 4
                          ? 'text-amber-700'
                          : 'text-slate-900'
                      )}
                    >
                      {rx.status === 'Active'
                        ? `${rx.daysRemaining} days (${rx.tabletsRemaining} left)`
                        : 'Course ended'}
                    </p>
                  </div>
                </div>

                {rx.status === 'Active' && rx.daysRemaining <= 4 && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-900 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amber-700 shrink-0" />
                    <span>Running low — only {rx.daysRemaining} days left in this supply</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setViewRxModal(rx)}
                    className="flex-1 min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 hover:bg-slate-50"
                  >
                    <FileText className="h-4 w-4 text-blue-600" />
                    Original Rx
                  </button>
                  {rx.status === 'Active' && (
                    <button
                      type="button"
                      disabled={rx.refillRequested}
                      onClick={() => {
                        requestRefill(rx.id);
                        showToast(`Refill request sent to ${rx.prescribedBy}`);
                      }}
                      className={cn(
                        'flex-1 min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors',
                        rx.refillRequested
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : 'bg-teal-600 text-white hover:bg-teal-700'
                      )}
                    >
                      <RefreshCw className="h-4 w-4" />
                      {rx.refillRequested ? 'Refill Requested' : 'Request Refill'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: HOSPITAL PHARMACY (PRESCRIBED ONLY + TRACKING) */}
      {subTab === 'pharmacy' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-blue-50 border border-blue-200 p-3.5 text-xs text-blue-950 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Prescription-Verified Pharmacy:</strong> Only your doctor-prescribed medicines and strengths can be ordered. Patients cannot change dosage or substitute drugs without doctor/pharmacist approval.
            </p>
          </div>

          {/* Active Prescribed Medicines Catalog */}
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900">Your Prescribed Medicines</h2>
            {activeRx.map(med => {
              const qty = selectedForOrder[med.id] || 0;
              return (
                <div
                  key={med.id}
                  className="rounded-2xl bg-white border border-slate-200/80 p-3.5 shadow-2xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {med.name} {med.strength}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {med.prescribedPackLabel} • Rx {med.rxNumber}
                      </p>
                      <p
                        className={cn(
                          'text-xs font-semibold mt-1',
                          med.inStock ? 'text-teal-700' : 'text-rose-700'
                        )}
                      >
                        {med.inStock
                          ? 'In Stock at MedCore Pharmacy'
                          : 'Currently Out of Stock — Pharmacist will arrange'}
                      </p>
                    </div>
                    <p className="text-base font-extrabold text-slate-900 tabular-nums">
                      ₹{med.unitPackPrice}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-xs text-slate-500">Prescribed by {med.prescribedBy}</span>
                    {med.inStock ? (
                      qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => handleToggleOrderQty(med, 1)}
                          className="min-h-[44px] px-4 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700"
                        >
                          Add Prescribed Pack
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 bg-slate-100 rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => handleToggleOrderQty(med, -1)}
                            className="h-9 w-9 rounded-lg bg-white text-slate-900 font-bold shadow-2xs"
                          >
                            -
                          </button>
                          <span className="text-sm font-bold tabular-nums w-6 text-center">{qty}</span>
                          <button
                            type="button"
                            onClick={() => handleToggleOrderQty(med, 1)}
                            className="h-9 w-9 rounded-lg bg-white text-slate-900 font-bold shadow-2xs"
                          >
                            +
                          </button>
                        </div>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          requestRefill(med.id);
                          showToast('Pharmacist notified to arrange stock & call you');
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold hover:bg-slate-200"
                      >
                        Notify When Available
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Order Summary CTA when items selected */}
          {orderItems.length > 0 && (
            <div className="rounded-2xl bg-slate-900 text-white p-4 shadow-lg flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-300">{orderItems.length} prescribed item(s)</p>
                <p className="text-lg font-extrabold tabular-nums">
                  ₹{orderSubtotal + deliveryFee}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="min-h-[44px] px-5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-sm font-extrabold flex items-center gap-2"
              >
                <ShoppingBag className="h-4 w-4" />
                Review Order
              </button>
            </div>
          )}

          {/* Active Order Tracking & Past Order History */}
          <div className="space-y-2.5 pt-2">
            <h2 className="text-sm font-bold text-slate-900">Order Tracking & History</h2>
            {orders.map(order => (
              <div
                key={order.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 tabular-nums">
                    {order.id} • {order.date}
                  </span>
                  <span
                    className={cn(
                      'text-[11px] font-bold px-2 py-0.5 rounded-md',
                      order.stage === 'Delivered'
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-teal-50 text-teal-800'
                    )}
                  >
                    {order.stage}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{order.itemsSummary}</p>
                <p className="text-xs font-medium text-blue-700">{order.etaText}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <span>{order.fulfillment}</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ₹{order.totalAmount} ({order.paymentMethod})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Missed Dose Modal */}
      {missedModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Missed: {missedModal.medicineName} {missedModal.strength}
                </h3>
                <p className="text-xs text-slate-600">{missedModal.timing}</p>
              </div>
              <button
                type="button"
                onClick={() => setMissedModal(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 leading-relaxed">
              Do not double your next dose. Contact your care team or hospital pharmacy if you have missed consecutive doses.
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  resolveMissedDose(missedModal.id, 'taken');
                  setMissedModal(null);
                  showToast('Logged late dose');
                }}
                className="w-full min-h-[44px] rounded-xl bg-teal-600 text-white text-sm font-bold"
              >
                I Just Took It (Log Late)
              </button>
              <button
                type="button"
                onClick={() => {
                  resolveMissedDose(missedModal.id, 'skipped');
                  setMissedModal(null);
                  showToast('Dose skipped safely');
                }}
                className="w-full min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold"
              >
                Skip This Dose
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Original Digital Prescription Modal */}
      {viewRxModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[410px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-teal-700">{viewRxModal.rxNumber}</p>
                <h3 className="text-base font-bold text-slate-900">Signed Hospital Prescription</h3>
                <p className="text-xs text-slate-500">Issued {viewRxModal.prescribedDate}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewRxModal(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-700 bg-slate-50 rounded-2xl p-4">
              <p><strong>Patient:</strong> {activeMember.name} ({activeMember.uhid})</p>
              <p><strong>Prescriber:</strong> {viewRxModal.prescribedBy} ({viewRxModal.department})</p>
              <hr className="border-slate-200 my-2" />
              <p className="text-sm font-bold text-slate-900">
                {viewRxModal.name} {viewRxModal.strength} ({viewRxModal.form})
              </p>
              <p><strong>Dosage:</strong> {viewRxModal.frequency} — {viewRxModal.timingLabel}</p>
              <p><strong>Duration:</strong> {viewRxModal.durationDays} days</p>
              <p><strong>Pack Allowance:</strong> {viewRxModal.prescribedPackLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                downloadRecordDocument(
                  `Prescription ${viewRxModal.rxNumber}`,
                  [
                    `Patient: ${activeMember.name} (${activeMember.uhid})`,
                    `Prescriber: ${viewRxModal.prescribedBy} (${viewRxModal.department})`,
                    `Medicine: ${viewRxModal.name} ${viewRxModal.strength} (${viewRxModal.form})`,
                    `Schedule: ${viewRxModal.frequency} — ${viewRxModal.timingLabel}`,
                    `Duration: ${viewRxModal.durationDays} days`,
                  ],
                  `${viewRxModal.rxNumber}.txt`
                );
                showToast('Downloaded digital prescription copy');
              }}
              className="w-full min-h-[44px] rounded-xl bg-blue-600 text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-blue-700"
            >
              <Download className="h-4 w-4" />
              Download Signed Prescription
            </button>
          </div>
        </div>
      )}

      {/* Pharmacy Order Checkout Sheet */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[410px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Confirm Pharmacy Order</h3>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">Fulfillment Option</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFulfillment('Hospital Pharmacy Pickup')}
                  className={cn(
                    'min-h-[48px] rounded-xl border p-2.5 text-xs font-bold flex items-center justify-center gap-1.5',
                    fulfillment === 'Hospital Pharmacy Pickup'
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 text-slate-700'
                  )}
                >
                  <Store className="h-4 w-4" />
                  Pickup (Free)
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillment('Home Delivery')}
                  className={cn(
                    'min-h-[48px] rounded-xl border p-2.5 text-xs font-bold flex items-center justify-center gap-1.5',
                    fulfillment === 'Home Delivery'
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 text-slate-700'
                  )}
                >
                  <Truck className="h-4 w-4" />
                  Home Delivery (₹40)
                </button>
              </div>
              {fulfillment === 'Home Delivery' && (
                <p className="text-[11px] text-slate-600 bg-slate-50 rounded-lg p-2">
                  Delivering to: {activeMember.commAddress}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">Payment Method</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['UPI', 'Card', 'Pay at Counter'] as const).map(mode => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    className={cn(
                      'min-h-[40px] rounded-xl border text-xs font-bold',
                      paymentMode === mode
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 text-slate-700'
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1.5">
              {orderItems.map(item => (
                <div key={item.id} className="flex justify-between text-slate-700">
                  <span>
                    {item.name} × {selectedForOrder[item.id]}
                  </span>
                  <span className="font-semibold tabular-nums">
                    ₹{item.unitPackPrice * selectedForOrder[item.id]}
                  </span>
                </div>
              ))}
              {deliveryFee > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Fee</span>
                  <span className="tabular-nums">₹{deliveryFee}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-slate-900 pt-1.5 border-t border-slate-200 text-sm">
                <span>Total Payable</span>
                <span className="tabular-nums">₹{orderSubtotal + deliveryFee}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              className="w-full min-h-[48px] rounded-xl bg-teal-600 text-white text-sm font-bold hover:bg-teal-700 flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirm & Order Medicines
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
