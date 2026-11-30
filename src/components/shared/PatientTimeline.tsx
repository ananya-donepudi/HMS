import React from 'react';
import { Clock, Activity, FileText, Pill, FlaskConical, ImageIcon } from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';

interface TimelineEvent {
  date: string;
  time: string;
  type: 'Admission' | 'Vitals' | 'Lab' | 'Prescription' | 'Radiology' | 'Discharge';
  title: string;
  notes: string;
}

const timeline: TimelineEvent[] = [
  { date: 'Today', time: '09:00 AM', type: 'Vitals', title: 'Vitals Checked', notes: 'BP 120/80, Temp 98.6°F, SpO2 99%' },
  { date: 'Today', time: '08:30 AM', type: 'Lab', title: 'CBC Test Complete', notes: 'Hb 12.5, WBC 8000' },
  { date: 'Yesterday', time: '07:00 PM', type: 'Prescription', title: 'Medication Added', notes: 'Paracetamol 500mg SOS' },
  { date: 'Yesterday', time: '11:00 AM', type: 'Admission', title: 'Patient Admitted', notes: 'Admitted to Ward A, Bed 4 by Dr. Smith' }
];

const TypeIcon: Record<string, React.FC<any>> = {
  'Admission': FileText,
  'Vitals': Activity,
  'Lab': FlaskConical,
  'Prescription': Pill,
  'Radiology': ImageIcon,
  'Discharge': FileText
};

export function PatientTimeline() {
  return (
    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent pt-4">
      {timeline.map((event, idx) => {
        const Icon = TypeIcon[event.type];
        return (
          <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-slate-200 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 group-hover:bg-teal-600 group-hover:text-white transition-colors">
              <Icon className="w-5 h-5" />
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between space-x-2 mb-1">
                <div className="font-bold text-slate-900">{event.title}</div>
                <time className="font-mono text-xs font-medium text-teal-600">{event.date} • {event.time}</time>
              </div>
              <div className="text-sm text-slate-500">{event.notes}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
