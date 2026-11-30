import React from 'react';
import { CheckSquare, Filter, ChevronDown, CheckCircle } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';

export function NurseTasks() {
  return (
    <div className="h-full flex flex-col p-4 bg-[#F8FAFC] overflow-y-auto overflow-x-hidden space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Task List</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage and track your shift duties</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" className="bg-white">
            <Filter className="w-4 h-4 mr-1.5" />
            Filter
          </Button>
          <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white">
            <CheckSquare className="w-4 h-4 mr-1.5" />
            Add Custom Task
          </Button>
        </div>
      </div>

      {/* Task Filters */}
      <div className="flex flex-wrap gap-2">
        <Badge className="bg-slate-800 hover:bg-slate-700 px-3 py-1 cursor-pointer">All Tasks (15)</Badge>
        <Badge variant="outline" className="bg-white hover:bg-slate-50 px-3 py-1 cursor-pointer">Medications (8)</Badge>
        <Badge variant="outline" className="bg-white hover:bg-slate-50 px-3 py-1 cursor-pointer">Vitals (4)</Badge>
        <Badge variant="outline" className="bg-white hover:bg-slate-50 px-3 py-1 cursor-pointer">Procedures (2)</Badge>
        <Badge variant="outline" className="bg-white hover:bg-slate-50 px-3 py-1 cursor-pointer">Investigations (1)</Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Overdue */}
        <div className="bg-red-50/50 border border-red-100 rounded-xl flex flex-col overflow-hidden">
          <div className="p-3 border-b border-red-100 bg-red-100/50 flex justify-between items-center shrink-0">
            <h3 className="font-bold text-red-800 text-sm flex items-center">
              <span className="w-2 h-2 rounded-full bg-red-600 mr-2"></span>
              OVERDUE
            </h3>
            <span className="text-xs font-bold bg-red-200 text-red-800 px-2 py-0.5 rounded-full">2</span>
          </div>
          <div className="p-3 space-y-3">
            <div className="bg-white p-3 rounded-lg border border-red-200 shadow-sm">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-slate-900 text-sm">Bed 502</span>
                <span className="text-xs font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">09:00</span>
              </div>
              <p className="text-sm font-medium text-slate-800 mb-1">Administer IV Antibiotic</p>
              <p className="text-xs text-slate-500 mb-3">Patient: Ramesh Kumar</p>
              <Button size="sm" className="w-full h-8 bg-red-600 hover:bg-red-700 text-white text-xs">Complete Task</Button>
            </div>
            <div className="bg-white p-3 rounded-lg border border-red-200 shadow-sm">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-slate-900 text-sm">Bed 508</span>
                <span className="text-xs font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">09:30</span>
              </div>
              <p className="text-sm font-medium text-slate-800 mb-1">Neurological Obs (GCS)</p>
              <p className="text-xs text-slate-500 mb-3">Patient: Kavita Rao</p>
              <Button size="sm" className="w-full h-8 bg-red-600 hover:bg-red-700 text-white text-xs">Complete Task</Button>
            </div>
          </div>
        </div>

        {/* Due Soon */}
        <div className="bg-orange-50/50 border border-orange-100 rounded-xl flex flex-col overflow-hidden">
          <div className="p-3 border-b border-orange-100 bg-orange-100/50 flex justify-between items-center shrink-0">
            <h3 className="font-bold text-orange-800 text-sm flex items-center">
              <span className="w-2 h-2 rounded-full bg-orange-500 mr-2"></span>
              DUE SOON
            </h3>
            <span className="text-xs font-bold bg-orange-200 text-orange-800 px-2 py-0.5 rounded-full">3</span>
          </div>
          <div className="p-3 space-y-3">
            <div className="bg-white p-3 rounded-lg border border-orange-200 shadow-sm">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-slate-900 text-sm">Bed 501</span>
                <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">10:00</span>
              </div>
              <p className="text-sm font-medium text-slate-800 mb-1">Record Vitals</p>
              <p className="text-xs text-slate-500 mb-3">Patient: Anita Sharma</p>
              <Button size="sm" className="w-full h-8 bg-teal-600 hover:bg-teal-700 text-white text-xs">Start Task</Button>
            </div>
          </div>
        </div>

        {/* Upcoming */}
        <div className="bg-blue-50/50 border border-blue-100 rounded-xl flex flex-col overflow-hidden">
          <div className="p-3 border-b border-blue-100 bg-blue-100/50 flex justify-between items-center shrink-0">
            <h3 className="font-bold text-blue-800 text-sm flex items-center">
              <span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
              UPCOMING
            </h3>
            <span className="text-xs font-bold bg-blue-200 text-blue-800 px-2 py-0.5 rounded-full">10</span>
          </div>
          <div className="p-3 space-y-3">
            <div className="bg-white p-3 rounded-lg border border-blue-200 shadow-sm">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-slate-900 text-sm">Bed 506</span>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">10:30</span>
              </div>
              <p className="text-sm font-medium text-slate-800 mb-1">Blood Sample (CBC)</p>
              <p className="text-xs text-slate-500 mb-3">Patient: Rahul Verma</p>
              <Button size="sm" variant="outline" className="w-full h-8 text-xs border-slate-200">View Details</Button>
            </div>
            <div className="bg-white p-3 rounded-lg border border-blue-200 shadow-sm">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-slate-900 text-sm">Bed 503</span>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">11:00</span>
              </div>
              <p className="text-sm font-medium text-slate-800 mb-1">Wound Dressing</p>
              <p className="text-xs text-slate-500 mb-3">Patient: Priya Patel</p>
              <Button size="sm" variant="outline" className="w-full h-8 text-xs border-slate-200">View Details</Button>
            </div>
          </div>
        </div>

        {/* Completed */}
        <div className="bg-slate-100/50 border border-slate-200 rounded-xl flex flex-col overflow-hidden opacity-80 hover:opacity-100 transition-opacity">
          <div className="p-3 border-b border-slate-200 bg-slate-200/50 flex justify-between items-center shrink-0">
            <h3 className="font-bold text-slate-700 text-sm flex items-center">
              <CheckCircle className="w-4 h-4 text-slate-500 mr-1.5" />
              COMPLETED
            </h3>
            <span className="text-xs font-bold bg-slate-300 text-slate-700 px-2 py-0.5 rounded-full">5</span>
          </div>
          <div className="p-3 space-y-3">
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-slate-500 text-sm line-through">Bed 510</span>
                <span className="text-xs font-semibold text-slate-400">08:00</span>
              </div>
              <p className="text-sm font-medium text-slate-500 mb-1 line-through">Morning Meds</p>
              <p className="text-xs text-slate-400">Completed at 08:15 by RN Priya</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
