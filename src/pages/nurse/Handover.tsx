import React from 'react';
import { Repeat, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { useNurse } from '@/src/context/NurseContext';

export function NurseHandover() {
  const { patients } = useNurse();
  
  const criticalCount = patients.filter(p => p.status === 'Critical').length;
  const pendingTasks = patients.reduce((acc, p) => acc + p.tasksDue, 0);

  return (
    <div className="h-full flex flex-col p-4 bg-[#F8FAFC] overflow-y-auto overflow-x-hidden space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Shift Handover</h1>
          <p className="text-xs text-slate-500 mt-0.5">Generate and review handover report for Ward 5B</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" className="bg-white">Save Draft</Button>
          <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white">
            <Repeat className="w-4 h-4 mr-1.5" />
            Sign Off & Submit
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        
        {/* Summary Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-4">
              <h3 className="font-bold text-slate-900 mb-3 border-b pb-2 text-sm">Shift Summary</h3>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Date</span>
                  <span className="font-medium text-slate-900">Sep 6, 2026</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Shift</span>
                  <span className="font-medium text-slate-900">Morning (08:00 - 16:00)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Outgoing Nurse</span>
                  <span className="font-medium text-slate-900">RN Priya</span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-500">Incoming Nurse</span>
                  <select className="border border-slate-200 rounded px-2 py-1 text-xs outline-none focus:border-teal-500 bg-white">
                    <option>Select Nurse</option>
                    <option>RN James</option>
                    <option>RN Sarah</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-4">
              <h3 className="font-bold text-slate-900 mb-3 border-b pb-2 text-sm">Ward Metrics</h3>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                  <p className="text-xl font-bold text-slate-900">{patients.length}</p>
                  <p className="text-[11px] text-slate-500">Total Patients</p>
                </div>
                <div className="bg-red-50 rounded-lg p-2 border border-red-100">
                  <p className="text-xl font-bold text-red-600">{criticalCount}</p>
                  <p className="text-[11px] text-red-600">Critical</p>
                </div>
                <div className="bg-orange-50 rounded-lg p-2 border border-orange-100">
                  <p className="text-xl font-bold text-orange-600">{pendingTasks}</p>
                  <p className="text-[11px] text-orange-600">Pending Tasks</p>
                </div>
                <div className="bg-green-50 rounded-lg p-2 border border-green-100">
                  <p className="text-xl font-bold text-green-600">2</p>
                  <p className="text-[11px] text-green-600">Discharges</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Handover Notes per patient */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-wrap justify-between items-center gap-2 shrink-0">
            <h3 className="font-bold text-slate-900 flex items-center text-sm">
              <FileText className="w-4 h-4 mr-2 text-teal-600" />
              Patient-by-Patient Handover
            </h3>
            <Button variant="outline" size="sm" className="h-8 text-xs text-teal-600 border-teal-200 hover:bg-teal-50">Auto-Generate from Notes</Button>
          </div>
          
          <div className="p-4 space-y-3">
            {patients.slice(0, 4).map(patient => (
              <div key={patient.id} className="border border-slate-200 rounded-lg p-3.5">
                <div className="flex justify-between items-start gap-2 mb-2.5">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">Bed {patient.bed} - {patient.name}</h4>
                    <p className="text-xs text-slate-500">{patient.diagnosis}</p>
                  </div>
                  {patient.status === 'Critical' && <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase shrink-0">Critical</span>}
                </div>
                <textarea 
                  rows={2}
                  className="w-full text-sm p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none resize-none transition-colors"
                  placeholder={`Add specific handover notes for ${patient.name}...`}
                  defaultValue={patient.status === 'Critical' ? 'Patient requires close monitoring of SpO2. IV antibiotics given at 14:00.' : ''}
                />
              </div>
            ))}
            <div className="text-center pt-1">
              <Button variant="ghost" className="text-slate-500 w-full border border-dashed border-slate-300 text-xs">Load Remaining Patients</Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
