import React, { useState } from 'react';
import { 
  Activity, 
  Droplet, 
  Thermometer, 
  Heart, 
  ChevronDown
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockChartData = [
  { time: '04:00 AM', value: 98 },
  { time: '06:00 AM', value: 97 },
  { time: '08:00 AM', value: 94 },
  { time: '10:00 AM', value: 89 },
  { time: '11:30 AM', value: 86 },
];

export function NurseVitals() {
  const [selectedPatient, setSelectedPatient] = useState('Anita Sharma (Bed 102 - Critical)');

  return (
    <div className="p-4 h-full flex flex-col bg-[#F8FAFC] overflow-y-auto overflow-x-hidden space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center">
          <Activity className="w-7 h-7 text-rose-600 mr-2.5 shrink-0" />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Vitals &amp; Monitoring</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Select a patient to record or view vitals</p>
          </div>
        </div>
        
        <div className="relative w-full sm:w-64">
          <select 
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
            className="w-full appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-3.5 pr-9 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm font-medium"
          >
            <option>Anita Sharma (Bed 102 - Critical)</option>
            <option>Rajesh Kumar (Bed 101)</option>
            <option>Priya Patel (Bed 105)</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl shadow-sm border border-red-200 p-3.5 relative overflow-hidden">
            <div className="flex justify-between items-start mb-1.5">
              <span className="text-xs font-bold text-red-600 uppercase">SPO2</span>
              <Droplet className="w-4 h-4 text-red-400" />
            </div>
            <div className="text-2xl font-bold text-red-700 mb-1">
              86<span className="text-base">%</span>
            </div>
            <div className="text-xs font-semibold text-red-600 flex items-center">
              <Activity className="w-3.5 h-3.5 mr-1" /> Dropping
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-3.5">
            <div className="flex justify-between items-start mb-1.5">
              <span className="text-xs font-bold text-slate-500 uppercase">BP</span>
              <Heart className="w-4 h-4 text-slate-300" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mb-1">
              110<span className="text-sm text-slate-500">/70</span>
            </div>
            <div className="text-xs text-slate-400 flex items-center">
              <Activity className="w-3.5 h-3.5 mr-1" /> Stable
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-3.5">
            <div className="flex justify-between items-start mb-1.5">
              <span className="text-xs font-bold text-slate-500 uppercase">Temp</span>
              <Thermometer className="w-4 h-4 text-slate-300" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mb-1">
              99.2<span className="text-sm text-slate-500">°F</span>
            </div>
            <div className="text-xs text-slate-400 flex items-center">
              <Activity className="w-3.5 h-3.5 mr-1" /> Stable
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-3.5">
            <div className="flex justify-between items-start mb-1.5">
              <span className="text-xs font-bold text-slate-500 uppercase">Heart Rate</span>
              <Activity className="w-4 h-4 text-slate-300" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mb-1">
              88<span className="text-sm text-slate-500">bpm</span>
            </div>
            <div className="text-xs text-slate-400 flex items-center">
              <Activity className="w-3.5 h-3.5 mr-1" /> Stable
            </div>
          </div>
        </div>

        {/* Record New Vitals Form */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-slate-800 flex items-center">
              <span className="text-slate-400 mr-2 text-lg font-light">+</span> Record New Vitals
            </h2>
            <p className="text-xs text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
              Recording for: <span className="font-bold text-slate-900">{selectedPatient}</span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="flex items-center text-xs font-semibold text-slate-700 mb-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-500 mr-1.5" /> Blood Pressure
              </label>
              <div className="flex items-center gap-2">
                <input type="text" placeholder="Systolic" className="w-full border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:border-teal-500" />
                <span className="text-slate-400">/</span>
                <input type="text" placeholder="Diastolic" className="w-full border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:border-teal-500" />
              </div>
            </div>

            <div>
              <label className="flex items-center text-xs font-semibold text-slate-700 mb-1.5">
                <Activity className="w-3.5 h-3.5 text-orange-500 mr-1.5" /> Heart Rate (bpm)
              </label>
              <input type="text" placeholder="e.g. 75" className="w-full border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:border-teal-500" />
            </div>

            <div>
              <label className="flex items-center text-xs font-semibold text-slate-700 mb-1.5">
                <Thermometer className="w-3.5 h-3.5 text-red-500 mr-1.5" /> Temperature (°F)
              </label>
              <input type="text" placeholder="e.g. 98.6" className="w-full border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:border-teal-500" />
            </div>

            <div>
              <label className="flex items-center text-xs font-semibold text-slate-700 mb-1.5">
                <Droplet className="w-3.5 h-3.5 text-blue-500 mr-1.5" /> SpO2 (%)
              </label>
              <input type="text" placeholder="e.g. 98" className="w-full border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:border-teal-500" />
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <Button className="w-full sm:w-auto px-6 bg-rose-600 hover:bg-rose-700 text-white font-bold h-10 text-sm">
              Save Vitals
            </Button>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col min-h-[320px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800 flex items-center text-sm sm:text-base">
              <Activity className="w-4 h-4 mr-2" /> Vitals History
            </h3>
              <div className="relative">
                <select className="appearance-none bg-white border border-slate-200 text-slate-700 py-1.5 pl-3 pr-8 rounded text-sm focus:outline-none focus:border-teal-500">
                  <option>SpO2 Trend</option>
                  <option>Heart Rate Trend</option>
                  <option>BP Trend</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              </div>
            </div>
            
            <div className="w-full h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockChartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="time" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }} 
                    dy={10} 
                  />
                  <YAxis 
                    domain={[80, 100]} 
                    axisLine={false} 
                    tickLine={false} 
                    tick={false} 
                    hide 
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#ef4444" 
                    strokeWidth={3} 
                    dot={{ fill: '#ef4444', strokeWidth: 0, r: 4 }} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between mt-2 text-xs font-semibold text-slate-400 px-2">
              <span>04:00 AM</span>
              <span>06:00 AM</span>
              <span>08:00 AM</span>
              <span>10:00 AM</span>
              <span className="text-red-500">11:30 AM (Now)</span>
            </div>
        </div>
      </div>
    </div>
  );
}
