import React, { useState } from 'react';
import { 
  Pill, 
  Syringe, 
  Clock, 
  CheckCircle2, 
  AlertCircle
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';

const mockMeds = [
  {
    id: 1,
    name: 'Paracetamol 500mg',
    patient: 'Rajesh Kumar',
    bed: '101',
    route: 'Oral',
    time: '10:00 AM',
    status: 'Pending',
    type: 'pill'
  },
  {
    id: 2,
    name: 'Amoxicillin 250mg',
    patient: 'Anita Sharma',
    bed: '102',
    route: 'IV',
    time: '10:30 AM',
    status: 'Pending',
    type: 'syringe'
  },
  {
    id: 3,
    name: 'Insulin Glargine 10U',
    patient: 'Suresh Gupta',
    bed: '108',
    route: 'SubQ',
    time: '08:00 AM',
    status: 'Overdue',
    type: 'pill',
    highAlert: true
  },
  {
    id: 4,
    name: 'Pantoprazole 40mg',
    patient: 'Priya Patel',
    bed: '105',
    route: 'Oral',
    time: '07:00 AM',
    status: 'Given',
    givenAt: '07:15 AM',
    type: 'pill'
  }
];

export function NurseMedications() {
  const [activeTab, setActiveTab] = useState('Pending');

  const getFilteredMeds = () => {
    return mockMeds.filter(med => {
      if (activeTab === 'Pending') return med.status === 'Pending';
      if (activeTab === 'Overdue') return med.status === 'Overdue';
      if (activeTab === 'Given') return med.status === 'Given';
      return true;
    });
  };

  return (
    <div className="p-4 h-full flex flex-col bg-[#F8FAFC] overflow-y-auto overflow-x-hidden space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Medication Administration Record</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Morning Shift</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 p-3.5 border-b border-slate-100 bg-slate-50/50 shrink-0">
          <button 
            onClick={() => setActiveTab('Pending')}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeTab === 'Pending' ? 'bg-teal-100 text-teal-800' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            Pending (2)
          </button>
          <button 
            onClick={() => setActiveTab('Overdue')}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeTab === 'Overdue' ? 'bg-red-100 text-red-800' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            Overdue (1)
          </button>
          <button 
            onClick={() => setActiveTab('Given')}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeTab === 'Given' ? 'bg-green-100 text-green-800' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            Given (1)
          </button>
        </div>

        {/* List */}
        <div className="p-4 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
          {getFilteredMeds().map((med) => (
            <div 
              key={med.id} 
              className={`flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center p-4 rounded-xl border ${
                med.status === 'Overdue' ? 'border-red-200 bg-red-50/30' : 
                med.status === 'Given' ? 'border-slate-100 bg-slate-50/50' : 
                'border-slate-200 bg-white shadow-sm'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${med.status === 'Given' ? 'bg-slate-200 text-slate-500' : 'bg-teal-50 text-teal-600'}`}>
                  {med.type === 'pill' ? <Pill className="w-6 h-6" /> : <Syringe className="w-6 h-6" />}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={`text-lg font-bold ${med.status === 'Given' ? 'text-slate-500' : 'text-slate-900'}`}>{med.name}</h3>
                    {med.highAlert && (
                      <span className="flex items-center text-xs font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                        <AlertCircle className="w-3 h-3 mr-1" /> High Alert
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 font-medium mb-1">
                    <span className="text-slate-700">{med.patient}</span> | Bed {med.bed}
                  </p>
                  <p className="text-xs text-slate-400">Route: {med.route}</p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-3 w-full sm:w-auto">
                <div className="flex items-center gap-3">
                  <div className="flex items-center text-slate-500 text-sm font-semibold">
                    <Clock className="w-4 h-4 mr-1.5" /> {med.time}
                  </div>
                  {med.status === 'Pending' && <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2.5 py-1 rounded">Pending</span>}
                  {med.status === 'Overdue' && <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded">Overdue</span>}
                  {med.status === 'Given' && <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded">Given</span>}
                </div>

                {(med.status === 'Pending' || med.status === 'Overdue') ? (
                  <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                    <Button variant="outline" className="flex-1 sm:flex-none text-red-600 border-red-200 hover:bg-red-50">Skip</Button>
                    <Button variant="outline" className="flex-1 sm:flex-none text-orange-600 border-orange-200 hover:bg-orange-50">Delay</Button>
                    <Button className="flex-1 sm:flex-none bg-teal-600 hover:bg-teal-700 text-white font-bold px-6">
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Administer
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center text-sm font-semibold text-green-600 mt-2 sm:mt-0">
                    <CheckCircle2 className="w-4 h-4 mr-1.5" /> Given at {med.givenAt}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
