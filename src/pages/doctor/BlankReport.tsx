import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, Download, FileText } from 'lucide-react';
import { Button } from '@/src/components/ui/button';

export function BlankReport() {
  const navigate = useNavigate();

  return (
    <div className="h-full flex flex-col bg-slate-100 overflow-y-auto">
      {/* Top action bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
          </Button>
          <div className="h-5 w-px bg-slate-200" />
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal-600" />
            <span className="font-semibold text-sm text-slate-800">Lab Diagnostic Report</span>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded">Blank Document</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="text-xs h-8">
            <Printer className="w-3.5 h-3.5 mr-1" /> Print
          </Button>
          <Button variant="outline" size="sm" className="text-xs h-8">
            <Download className="w-3.5 h-3.5 mr-1" /> Download PDF
          </Button>
        </div>
      </div>

      {/* Blank Document Canvas */}
      <div className="flex-1 p-6 md:p-8 flex justify-center items-start">
        <div className="bg-white w-full max-w-4xl min-h-[750px] shadow-md border border-slate-200 rounded-sm p-12 flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-200 pb-4 mb-6 flex justify-between items-start">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">City Hospital Central Laboratory</h1>
                <p className="text-xs text-slate-500">123 Health Avenue, Medical District • Tel: +91 80 2345 6789</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-slate-400 uppercase">Doc Ref: LAB-REPORT-BLANK</span>
              </div>
            </div>

            {/* Blank content space as requested */}
            <div className="h-96 flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-100 rounded-xl">
              <FileText className="w-12 h-12 mb-2 stroke-1" />
              <p className="text-sm font-medium text-slate-400">Blank Lab Report Document</p>
              <p className="text-xs text-slate-300 mt-1">Diagnostic findings and laboratory parameters will appear here.</p>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 flex justify-between text-xs text-slate-400">
            <span>Confidential Medical Document</span>
            <span>Page 1 of 1</span>
          </div>
        </div>
      </div>
    </div>
  );
}
