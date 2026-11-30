import React, { useState } from 'react';
import { FileText, Save } from 'lucide-react';
import { Button } from '@/src/components/ui/button';

export function NurseNotes() {
  const [selectedPatient, setSelectedPatient] = useState('Anita Sharma (Bed 102 - Critical)');
  const [noteContent, setNoteContent] = useState('');

  return (
    <div className="p-4 h-full flex flex-col bg-[#F8FAFC] overflow-y-auto overflow-x-hidden space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Nursing Notes</h1>
          <p className="text-xs text-slate-500 mt-0.5">Record progress notes, observations, and care provided</p>
        </div>
        
        <div className="w-full sm:w-64">
          <select 
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
            className="w-full appearance-none bg-white border border-slate-200 text-slate-700 py-2 px-3.5 text-sm rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 font-medium"
          >
            <option>Anita Sharma (Bed 102 - Critical)</option>
            <option>Rajesh Kumar (Bed 101)</option>
            <option>Priya Patel (Bed 105)</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h2 className="font-bold text-slate-800 flex items-center">
            <FileText className="w-5 h-5 mr-2 text-teal-600" />
            New Progress Note
          </h2>
          <span className="text-xs font-medium text-slate-400 bg-white px-2 py-1 rounded border border-slate-200">
            {new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
          </span>
        </div>
        
        <div className="p-4 flex-1 flex flex-col">
          <textarea
            className="flex-1 w-full p-4 border border-slate-200 rounded-lg resize-none focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-slate-700 text-sm placeholder:text-slate-400"
            placeholder="Type your nursing notes here... Use SOAP format if applicable."
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
          />
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <Button className="bg-teal-600 hover:bg-teal-700 text-white px-6">
            <Save className="w-4 h-4 mr-2" />
            Save Note
          </Button>
        </div>
      </div>
    </div>
  );
}
