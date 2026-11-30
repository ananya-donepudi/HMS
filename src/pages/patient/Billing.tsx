import React, { useState } from 'react';
import {
  IndianRupee,
  Download,
  CheckCircle2,
  Shield,
  CreditCard,
  X,
} from 'lucide-react';
import { usePatient } from '@/src/context/PatientContext';
import {
  PatientLoadingSkeleton,
  PatientEmptyState,
  PatientErrorState,
} from '@/src/components/patient/PatientStateView';
import { downloadRecordDocument } from '@/src/lib/calendarUtils';
import { cn } from '@/src/lib/utils';

interface BillItem {
  id: string;
  date: string;
  desc: string;
  amount: number;
  status: 'Pending' | 'Paid';
  receiptNo?: string;
}

const initialBills: BillItem[] = [
  { id: 'INV-2026-812', date: '22 Nov 2026', desc: 'Endocrinology Follow-up & HbA1c Lab', amount: 890, status: 'Pending' },
  { id: 'INV-2026-790', date: '12 Nov 2026', desc: 'OPD Consultation — Dr. Sarah Johnson', amount: 600, status: 'Paid', receiptNo: 'RCP-44109' },
  { id: 'INV-2026-744', date: '02 Oct 2026', desc: 'Day-Care Observation & Pharmacy', amount: 2150, status: 'Paid', receiptNo: 'RCP-41982' },
];

export function PatientBilling() {
  const { activeMember, viewState } = usePatient();
  const [bills, setBills] = useState<BillItem[]>(initialBills);
  const [payTarget, setPayTarget] = useState<BillItem | null>(null);
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  if (viewState === 'loading') return <PatientLoadingSkeleton cards={3} />;
  if (viewState === 'error') return <PatientErrorState />;
  if (viewState === 'empty') {
    return (
      <PatientEmptyState
        title="No hospital invoices yet"
        description={`Consultation bills and digital payment receipts for ${activeMember.name} will appear here.`}
      />
    );
  }

  const outstandingTotal = bills
    .filter(b => b.status === 'Pending')
    .reduce((sum, b) => sum + b.amount, 0);

  const handleConfirmPayment = () => {
    if (!payTarget) return;
    const receipt = `RCP-${Math.floor(45000 + Math.random() * 4999)}`;
    setBills(prev =>
      prev.map(b => (b.id === payTarget.id ? { ...b, status: 'Paid', receiptNo: receipt } : b))
    );
    showToast(`Paid ₹${payTarget.amount} via ${paymentMode} • Receipt ${receipt}`);
    setPayTarget(null);
  };

  const handleDownloadReceipt = (bill: BillItem) => {
    downloadRecordDocument(
      `Hospital Receipt ${bill.receiptNo || bill.id}`,
      [
        `Patient: ${activeMember.name} (${activeMember.uhid})`,
        `Invoice ID: ${bill.id}`,
        `Receipt Number: ${bill.receiptNo || 'Pending Settlement'}`,
        `Date: ${bill.date}`,
        `Description: ${bill.desc}`,
        `Amount: INR ${bill.amount}`,
        `Status: ${bill.status}`,
      ],
      `${bill.id.toLowerCase()}-receipt.txt`
    );
    showToast(`Downloaded digital receipt for ${bill.id}`);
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
        <h1 className="text-xl font-bold text-slate-900">Bills & Digital Receipts</h1>
        <p className="text-xs text-slate-600 mt-0.5">
          Transparent hospital billing for {activeMember.name}
        </p>
      </div>

      {/* Outstanding Balance & Insurance Summary */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Outstanding</p>
            <p className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">
              ₹{outstandingTotal}
            </p>
          </div>
          {outstandingTotal > 0 ? (
            <button
              type="button"
              onClick={() => setPayTarget(bills.find(b => b.status === 'Pending') || null)}
              className="min-h-[44px] px-4 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5"
            >
              <IndianRupee className="h-4 w-4" />
              Pay Now
            </button>
          ) : (
            <span className="text-xs font-bold text-teal-700 bg-teal-50 px-3 py-1.5 rounded-xl flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" /> All Settled
            </span>
          )}
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-blue-600 shrink-0" />
            <div>
              <p className="font-bold text-slate-900">HealthGuard Corporate Policy</p>
              <p className="text-slate-500">Policy #POL-5542 • Cashless Active</p>
            </div>
          </div>
          <span className="font-bold text-teal-700 tabular-nums">₹4,50,000</span>
        </div>
      </div>

      {/* Invoice Cards */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Invoices & Receipts</h2>
        {bills.map(bill => (
          <div
            key={bill.id}
            className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-500 tabular-nums">
                  {bill.id} • {bill.date}
                </p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{bill.desc}</p>
              </div>
              <p className="text-base font-extrabold text-slate-900 tabular-nums shrink-0">
                ₹{bill.amount}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span
                className={cn(
                  'text-xs font-bold px-2 py-0.5 rounded-md',
                  bill.status === 'Paid'
                    ? 'bg-teal-50 text-teal-800'
                    : 'bg-amber-50 text-amber-800'
                )}
              >
                {bill.status === 'Paid' ? `Paid • ${bill.receiptNo}` : 'Payment Due'}
              </span>

              {bill.status === 'Pending' ? (
                <button
                  type="button"
                  onClick={() => setPayTarget(bill)}
                  className="min-h-[40px] px-4 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700"
                >
                  Pay ₹{bill.amount}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleDownloadReceipt(bill)}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-1.5 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5 text-blue-600" />
                  Receipt
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Payment Checkout Modal */}
      {payTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Pay Hospital Bill</h3>
                <p className="text-xs text-slate-600">{payTarget.id} • {payTarget.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Amount Due</span>
              <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                ₹{payTarget.amount}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['UPI', 'Card', 'NetBanking'] as const).map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaymentMode(mode)}
                  className={cn(
                    'min-h-[44px] rounded-xl border text-xs font-bold',
                    paymentMode === mode
                      ? 'border-blue-600 bg-blue-50 text-blue-800'
                      : 'border-slate-200 text-slate-700'
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleConfirmPayment}
              className="w-full min-h-[48px] rounded-xl bg-teal-600 text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-teal-700"
            >
              <CreditCard className="h-4 w-4" />
              Pay ₹{payTarget.amount} Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
