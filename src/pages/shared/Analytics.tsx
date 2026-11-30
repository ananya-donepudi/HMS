import React, { useState } from 'react';
import { BarChart3, TrendingUp, Users, BedDouble, Calendar } from 'lucide-react';

export function AdvancedAnalytics() {
  return (
    <div className="h-full flex flex-col p-4 bg-slate-50/50">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-teal-600" /> Advanced Analytics
          </h1>
          <p className="text-slate-500 text-sm mt-1">Enterprise hospital performance metrics.</p>
        </div>
        <div className="flex gap-2">
           <select className="border border-slate-200 rounded-lg p-2 text-sm bg-white"><option>This Month</option></select>
           <button className="bg-white border p-2 rounded-lg text-sm font-medium hover:bg-slate-50">Export Report</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm opacity-90 transition-opacity hover:opacity-100">
            <div className="flex items-center gap-3 mb-2"><Users className="text-blue-500 w-5 h-5"/> <h3 className="font-semibold text-slate-700">Patient Growth</h3></div>
            <p className="text-3xl font-bold">+18%</p>
            <p className="text-xs text-slate-500 mt-1">vs Last Month (1,240 Total OPD)</p>
         </div>
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm opacity-90 transition-opacity hover:opacity-100">
            <div className="flex items-center gap-3 mb-2"><TrendingUp className="text-green-500 w-5 h-5"/> <h3 className="font-semibold text-slate-700">Revenue (Monthly)</h3></div>
            <p className="text-3xl font-bold">₹ 14.5L</p>
            <p className="text-xs text-slate-500 mt-1">Pharmacy is the leading department</p>
         </div>
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm opacity-90 transition-opacity hover:opacity-100">
            <div className="flex items-center gap-3 mb-2"><BedDouble className="text-purple-500 w-5 h-5"/> <h3 className="font-semibold text-slate-700">Bed Utilization</h3></div>
            <p className="text-3xl font-bold">85%</p>
            <p className="text-xs text-slate-500 mt-1">ICU at 95% capacity</p>
         </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex-1 p-6 flex flex-col items-center justify-center text-slate-400">
         <BarChart3 className="w-16 h-16 text-slate-200 mb-4" />
         <p className="text-lg font-medium text-slate-600">Charts Component Area</p>
         <p className="text-sm">(Integrate Recharts here for visual lines / pies mapping to the API data)</p>
      </div>
    </div>
  );
}
