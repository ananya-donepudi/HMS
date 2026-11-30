import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Search,
  Eye,
  Download,
  ExternalLink,
  HeartPulse,
  FileText,
  X,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { usePatient, MedicalRecordDoc } from '@/src/context/PatientContext';
import {
  PatientLoadingSkeleton,
  PatientEmptyState,
  PatientErrorState,
} from '@/src/components/patient/PatientStateView';
import { downloadRecordDocument } from '@/src/lib/calendarUtils';
import { cn } from '@/src/lib/utils';

type RecordCategoryFilter =
  | 'All'
  | 'Lab Reports'
  | 'Radiology & Imaging'
  | 'Prescriptions'
  | 'Discharge Summaries'
  | 'Health Summary';

export function PatientRecords() {
  const location = useLocation();
  const { activeMember, records, viewState } = usePatient();

  const [category, setCategory] = useState<RecordCategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [previewDoc, setPreviewDoc] = useState<MedicalRecordDoc | null>(null);
  const [dicomModalDoc, setDicomModalDoc] = useState<MedicalRecordDoc | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const st = location.state as { category?: RecordCategoryFilter } | null;
    if (st?.category) setCategory(st.category);
  }, [location.state]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  if (viewState === 'loading') return <PatientLoadingSkeleton cards={3} />;
  if (viewState === 'error') return <PatientErrorState />;

  const memberRecords = records.filter(r => r.memberId === activeMember.id);
  const doctors = ['All', ...Array.from(new Set(memberRecords.map(r => r.doctor)))];

  if (viewState === 'empty') {
    return (
      <PatientEmptyState
        title="No medical records found"
        description={`Lab reports, prescriptions, and discharge summaries for ${activeMember.name} will appear here as soon as your doctor finalizes them.`}
      />
    );
  }

  const filteredRecords = memberRecords.filter(r => {
    const matchCategory = category === 'All' || r.category === category;
    const matchDoc = doctorFilter === 'All' || r.doctor === doctorFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.doctor.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q);
    return matchCategory && matchDoc && matchQuery;
  });

  const handleDownload = (doc: MedicalRecordDoc) => {
    const lines = [
      `Patient: ${activeMember.name} (${activeMember.uhid})`,
      `Category: ${doc.category}`,
      `Date: ${doc.date}`,
      `Doctor: ${doc.doctor} (${doc.department})`,
      `Summary: ${doc.summary}`,
      `Plain-Language Explanation: ${doc.plainLanguageNote}`,
    ];
    if (doc.labRows) {
      lines.push('', 'LAB PARAMETERS:');
      doc.labRows.forEach(row => {
        lines.push(`- ${row.parameter}: ${row.value} ${row.unit} (Ref: ${row.range}) [${row.flag}]`);
      });
    }
    if (doc.dischargePlan) {
      lines.push('', `Follow-Up Date: ${doc.dischargePlan.followUpDate}`, 'Warning Signs:');
      doc.dischargePlan.warningSigns.forEach(w => lines.push(`- ${w}`));
    }
    downloadRecordDocument(doc.title, lines, `${doc.id.toLowerCase()}-report.txt`);
    showToast(`Downloaded ${doc.title}`);
  };

  const categories: RecordCategoryFilter[] = [
    'All',
    'Lab Reports',
    'Radiology & Imaging',
    'Prescriptions',
    'Discharge Summaries',
    'Health Summary',
  ];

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
        <h1 className="text-xl font-bold text-slate-900">Medical Records & Summary</h1>
        <p className="text-xs text-slate-600 mt-0.5">
          Reports, prescriptions, imaging, and discharge plans for {activeMember.name}
        </p>
      </div>

      {/* Category Filter Strip */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={cn(
              'min-h-[40px] px-3 rounded-xl text-xs font-bold whitespace-nowrap border transition-colors',
              category === cat
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            )}
          >
            {cat === 'Radiology & Imaging'
              ? 'Imaging'
              : cat === 'Discharge Summaries'
              ? 'Discharge Plans'
              : cat}
          </button>
        ))}
      </div>

      {/* Health Summary Dedicated View */}
      {category === 'Health Summary' ? (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <HeartPulse className="h-5 w-5 text-teal-700" />
              <h2 className="text-base font-bold text-slate-900">Clinical Health Summary</h2>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Blood Pressure</p>
                <p className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">118 / 76 mmHg</p>
                <p className="text-[11px] text-teal-700 font-semibold mt-0.5">Normal</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">HbA1c (3-mo Sugar)</p>
                <p className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">6.4%</p>
                <p className="text-[11px] text-teal-700 font-semibold mt-0.5">Improved from 7.1%</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Resting Heart Rate</p>
                <p className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">74 bpm</p>
                <p className="text-[11px] text-slate-600 mt-0.5">Checked 20 Nov</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Blood Group</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{activeMember.bloodGroup}</p>
                <p className="text-[11px] text-slate-600 mt-0.5">ABHA Linked</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2.5 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Allergies & Conditions</h3>
            <div>
              <p className="text-slate-500 font-medium">Known Allergies</p>
              <p className="font-bold text-rose-700 mt-0.5">{activeMember.allergies.join(', ')}</p>
            </div>
            <div>
              <p className="text-slate-500 font-medium">Ongoing Conditions</p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {activeMember.chronicConditions.join(', ')}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Search + Doctor Filter */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search test, doctor, or visit..."
                className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-900 outline-none focus:border-teal-600"
              />
            </div>
            <select
              value={doctorFilter}
              onChange={e => setDoctorFilter(e.target.value)}
              className="min-h-[44px] max-w-[130px] rounded-xl bg-white border border-slate-200 px-2.5 text-xs font-semibold text-slate-700"
              aria-label="Filter by doctor"
            >
              {doctors.map(doc => (
                <option key={doc} value={doc}>
                  {doc === 'All' ? 'All Doctors' : doc}
                </option>
              ))}
            </select>
          </div>

          {/* Records List */}
          {filteredRecords.length === 0 ? (
            <PatientEmptyState
              title="No matching documents"
              description="Try clearing your search or switching record categories."
              actionLabel="Show All Records"
              onAction={() => {
                setCategory('All');
                setDoctorFilter('All');
                setSearchQuery('');
              }}
            />
          ) : (
            <div className="space-y-3">
              {filteredRecords.map(doc => (
                <div
                  key={doc.id}
                  className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-blue-700">
                          {doc.category}
                        </span>
                        {doc.isNew && (
                          <span className="text-[10px] font-bold bg-teal-100 text-teal-800 px-1.5 py-0.5 rounded-md">
                            New
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">{doc.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {doc.date} • {doc.doctor}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 bg-slate-50 rounded-xl p-2.5 leading-relaxed">
                    {doc.plainLanguageNote}
                  </p>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="flex-1 min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 hover:bg-slate-50"
                    >
                      <Eye className="h-4 w-4 text-blue-600" />
                      View
                    </button>

                    {doc.dicomStudyId ? (
                      <button
                        type="button"
                        onClick={() => setDicomModalDoc(doc)}
                        className="flex-1 min-h-[44px] rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-blue-700"
                      >
                        <ExternalLink className="h-4 w-4" />
                        DICOM Viewer
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDownload(doc)}
                        className="flex-1 min-h-[44px] rounded-xl bg-teal-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-teal-700"
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* In-App Document / PDF Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-3">
          <div className="w-full max-w-[420px] max-h-[88vh] overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-teal-700">{previewDoc.category}</p>
                <h3 className="text-base font-bold text-slate-900">{previewDoc.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {previewDoc.date} • {previewDoc.doctor}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-xs text-blue-950 space-y-1">
              <p className="font-bold">Doctor Summary (Plain Language)</p>
              <p>{previewDoc.plainLanguageNote}</p>
            </div>

            {previewDoc.labRows && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Test Parameters
                </h4>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                  {previewDoc.labRows.map(row => (
                    <div key={row.parameter} className="p-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{row.parameter}</p>
                        <p className="text-slate-500 mt-0.5">Normal range: {row.range}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-extrabold text-slate-900 tabular-nums">
                          {row.value} {row.unit}
                        </p>
                        <span
                          className={cn(
                            'inline-block text-[11px] font-bold mt-0.5',
                            row.flag === 'Normal' ? 'text-teal-700' : 'text-amber-700'
                          )}
                        >
                          {row.flag === 'Normal' ? 'Normal' : 'Out of Range'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {previewDoc.dischargePlan && (
              <div className="space-y-3 text-xs">
                <div className="rounded-xl bg-teal-50 border border-teal-200 p-3">
                  <p className="font-bold text-teal-900">Follow-up Visit</p>
                  <p className="text-teal-800 mt-0.5">{previewDoc.dischargePlan.followUpDate}</p>
                </div>
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 space-y-1">
                  <p className="font-bold text-rose-900 flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4" /> When to Return Immediately
                  </p>
                  {previewDoc.dischargePlan.warningSigns.map((s, i) => (
                    <p key={i} className="text-rose-900">• {s}</p>
                  ))}
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                  <p className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-700" /> Home Care & Diet
                  </p>
                  {previewDoc.dischargePlan.activityDiet.map((s, i) => (
                    <p key={i} className="text-slate-700">• {s}</p>
                  ))}
                </div>
              </div>
            )}

            {!previewDoc.labRows && !previewDoc.dischargePlan && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <FileText className="h-4 w-4 text-blue-600" />
                  <span>{previewDoc.visitLabel}</span>
                </div>
                <p>{previewDoc.summary}</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => handleDownload(previewDoc)}
              className="w-full min-h-[48px] rounded-xl bg-teal-600 text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-teal-700"
            >
              <Download className="h-4 w-4" />
              Download Copy to Device
            </button>
          </div>
        </div>
      )}

      {/* Secure DICOM Viewer Launcher Sheet */}
      {dicomModalDoc && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-base font-bold text-slate-900">Secure PACS / DICOM Viewer</h3>
                <p className="text-xs text-slate-600 mt-0.5">{dicomModalDoc.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setDicomModalDoc(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 space-y-1.5 leading-relaxed">
              <p>
                <strong>Study ID:</strong> <span className="font-mono">{dicomModalDoc.dicomStudyId}</span>
              </p>
              <p>
                Large multi-slice radiology scans (CT/MRI/X-Ray) open in our encrypted zero-footprint web PACS viewer so your phone storage stays free.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  handleDownload(dicomModalDoc);
                  setDicomModalDoc(null);
                }}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 text-xs font-bold text-slate-800"
              >
                Download PDF Report
              </button>
              <button
                type="button"
                onClick={() => {
                  setDicomModalDoc(null);
                  showToast('Launched tokenized PACS image session (expires in 15 mins)');
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Open Web Viewer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
