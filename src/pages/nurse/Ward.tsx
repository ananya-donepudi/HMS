import React, { useState } from 'react';
import { BedDouble, Users, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/src/components/ui/card';

const mockWards = [
  { id: 'ward-5b', name: 'Ward 5B (General)', totalBeds: 24, occupied: 18, free: 6 },
  { id: 'icu-1', name: 'ICU 1', totalBeds: 12, occupied: 11, free: 1 },
  { id: 'maternity-2', name: 'Maternity 2', totalBeds: 15, occupied: 15, free: 0 },
];

const mockPatients = [
  { bed: '501', name: 'Rajesh Kumar', uhid: 'UHID-8901', status: 'Admitted' },
  { bed: '502', name: 'Anita Sharma', uhid: 'UHID-8902', status: 'Critical' },
  { bed: '503', name: 'Empty', status: 'Available' },
  { bed: '504', name: 'Priya Patel', uhid: 'UHID-8904', status: 'Admitted' },
  { bed: '505', name: 'Empty', status: 'Available' },
];

export function NurseWard() {
  const [selectedWard, setSelectedWard] = useState<string | null>(null);

  return (
    <div className="p-4 h-full flex flex-col bg-[#F8FAFC] overflow-y-auto overflow-x-hidden space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Ward / Beds</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Manage ward occupancy and bed assignments</p>
      </div>

      {!selectedWard ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {mockWards.map(ward => (
            <Card 
              key={ward.id} 
              className="cursor-pointer hover:shadow-md transition-all border-slate-200 hover:border-teal-500 overflow-hidden group"
              onClick={() => setSelectedWard(ward.id)}
            >
              <div className="h-2 w-full bg-teal-500 group-hover:bg-teal-600 transition-colors"></div>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center">
                    <BedDouble className="w-5 h-5 mr-2 text-teal-600 shrink-0" />
                    {ward.name}
                  </h2>
                </div>
                
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <p className="text-[11px] text-slate-500 font-bold uppercase mb-1">Total</p>
                    <p className="text-xl font-bold text-slate-900">{ward.totalBeds}</p>
                  </div>
                  <div className="bg-orange-50 p-2.5 rounded-lg border border-orange-100">
                    <p className="text-[11px] text-orange-600 font-bold uppercase mb-1">Occupied</p>
                    <p className="text-xl font-bold text-orange-700">{ward.occupied}</p>
                  </div>
                  <div className="bg-green-50 p-2.5 rounded-lg border border-green-100">
                    <p className="text-[11px] text-green-600 font-bold uppercase mb-1">Free</p>
                    <p className="text-xl font-bold text-green-700">{ward.free}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 space-y-4">
          <div className="flex items-center flex-wrap gap-3">
            <button 
              onClick={() => setSelectedWard(null)}
              className="text-teal-600 hover:text-teal-700 font-medium text-xs sm:text-sm flex items-center bg-teal-50 px-3 py-1.5 rounded-md"
            >
              ← Back to Wards
            </button>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              {mockWards.find(w => w.id === selectedWard)?.name} - Bed List
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-3.5 py-3 font-medium">Bed</th>
                  <th className="px-3.5 py-3 font-medium">Patient Name</th>
                  <th className="px-3.5 py-3 font-medium">UHID</th>
                  <th className="px-3.5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mockPatients.map((patient, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3.5 py-3 font-bold text-slate-900">Bed {patient.bed}</td>
                    <td className={`px-3.5 py-3 font-medium ${patient.status === 'Available' ? 'text-slate-400 italic' : 'text-slate-800'}`}>
                      {patient.name}
                    </td>
                    <td className="px-3.5 py-3 text-slate-500">{patient.uhid || '-'}</td>
                    <td className="px-3.5 py-3">
                      {patient.status === 'Available' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800">
                          Available
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                          {patient.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
