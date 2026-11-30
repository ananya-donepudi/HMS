import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Eye, ArrowLeft } from 'lucide-react';
import { Button } from '@/src/components/ui/button';

export function PendingLabs() {
  const navigate = useNavigate();

  return (
    <div className="h-full overflow-y-auto p-4 md:p-6 bg-slate-50/50">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (window.history.state && window.history.state.idx > 0) {
                  navigate(-1);
                } else {
                  navigate('/doctor');
                }
              }}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 shadow-2xs"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3 text-orange-600" /> 
              Pending Lab Results
            </h1>
          </div>
        </div>
        
        <div className="space-y-4">
          {[
            { patient: "Amit Kumar", uhid: "UHID-1002", test: "Complete Blood Count", time: "10:30 AM" },
            { patient: "Sneha Reddy", uhid: "UHID-1004", test: "Lipid Profile", time: "09:15 AM" },
            { patient: "Rajesh Gupta", uhid: "UHID-1006", test: "HbA1c", time: "Yesterday" },
            { patient: "Priya Patel", uhid: "UHID-1008", test: "Liver Function Test", time: "2 Days Ago" }
          ].map((lab, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 flex justify-between items-center shadow-sm hover:shadow-md transition-shadow">
              <div>
                <h4 className="font-bold text-lg text-slate-900">{lab.patient} <span className="text-sm font-normal text-slate-500">({lab.uhid})</span></h4>
                <p className="text-slate-600 mt-1 font-medium">{lab.test}</p>
                <p className="text-sm text-slate-400 mt-1">Ordered: {lab.time}</p>
              </div>
              <Button 
                variant="outline" 
                className="text-teal-600 border-teal-200 hover:bg-teal-50"
                onClick={() => navigate('/doctor/lab-report-blank')}
              >
                <Eye className="w-4 h-4 mr-2" /> View Report
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
