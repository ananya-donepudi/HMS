import React, { useState } from 'react';
import { 
  FlaskConical, 
  Activity, 
  Search, 
  Filter, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  ChevronRight, 
  TestTube,
  FileText,
  Printer,
  X,
  Stethoscope,
  Microscope,
  Calendar,
  CheckSquare,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent } from '@/src/components/ui/card';

// --- MOCK DATA ---
type InvType = 'Laboratory' | 'Imaging' | 'Cardiology' | 'Other';
type InvStatus = 'Collection Due' | 'Sample Sent' | 'Processing' | 'Scheduled' | 'Result Available' | 'Critical Result';
type Priority = 'Routine' | 'Urgent' | 'STAT';

interface TimelineEvent {
  status: string;
  time: string;
  by?: string;
  completed: boolean;
}

interface Investigation {
  id: string;
  patientName: string;
  uhid: string;
  bed: string;
  testName: string;
  type: InvType;
  status: InvStatus;
  priority: Priority;
  orderedAt: string;
  orderedBy: string;
  sampleType?: string;
  container?: string;
  timeline: TimelineEvent[];
  prepChecklist?: { id: string; item: string; checked: boolean }[];
  results?: any;
}

const mockInvestigations: Investigation[] = [
  {
    id: "INV-001",
    patientName: "Ramesh Kumar",
    uhid: "YH123456",
    bed: "502",
    testName: "Complete Blood Count (CBC)",
    type: "Laboratory",
    status: "Collection Due",
    priority: "Routine",
    orderedAt: "10:30 AM",
    orderedBy: "Dr. XYZ",
    sampleType: "Blood",
    container: "EDTA (Purple Top)",
    timeline: [
      { status: "Ordered", time: "10:30 AM", by: "Dr. XYZ", completed: true },
      { status: "Acknowledged", time: "10:35 AM", by: "RN Priya", completed: true },
      { status: "Sample Collected", time: "--:--", completed: false },
      { status: "Sent to Lab", time: "--:--", completed: false },
      { status: "Lab Received", time: "--:--", completed: false },
      { status: "Result Available", time: "--:--", completed: false }
    ]
  },
  {
    id: "INV-002",
    patientName: "Priya Sharma",
    uhid: "YH123457",
    bed: "506",
    testName: "CT Abdomen",
    type: "Imaging",
    status: "Scheduled",
    priority: "Routine",
    orderedAt: "09:30 AM",
    orderedBy: "Dr. Adams",
    timeline: [
      { status: "Ordered", time: "09:30 AM", by: "Dr. Adams", completed: true },
      { status: "Scheduled for 14:00", time: "09:45 AM", by: "Imaging Dept", completed: true },
      { status: "Patient Prepared", time: "--:--", completed: false },
      { status: "Transported", time: "--:--", completed: false },
      { status: "Completed", time: "--:--", completed: false }
    ],
    prepChecklist: [
      { id: "p1", item: "Fasting confirmed (4-6 hours)", checked: false },
      { id: "p2", item: "IV access confirmed (18G/20G)", checked: false },
      { id: "p3", item: "Creatinine checked (< 1.5 mg/dL)", checked: true },
      { id: "p4", item: "Contrast allergy check completed", checked: false }
    ]
  },
  {
    id: "INV-003",
    patientName: "Ahmed Khan",
    uhid: "YH123458",
    bed: "504",
    testName: "Blood Culture",
    type: "Laboratory",
    status: "Processing",
    priority: "STAT",
    orderedAt: "08:15 AM",
    orderedBy: "Dr. Smith",
    sampleType: "Blood",
    container: "Aerobic & Anaerobic Bottles",
    timeline: [
      { status: "Ordered", time: "08:15 AM", by: "Dr. Smith", completed: true },
      { status: "Sample Collected", time: "08:30 AM", by: "RN Priya", completed: true },
      { status: "Sent to Lab", time: "08:35 AM", by: "Ward Boy", completed: true },
      { status: "Lab Received", time: "08:45 AM", by: "Lab Tech", completed: true },
      { status: "Processing (48-72h)", time: "09:00 AM", completed: true },
      { status: "Result Available", time: "Pending", completed: false }
    ]
  },
  {
    id: "INV-004",
    patientName: "Anita Sharma",
    uhid: "YH123459",
    bed: "501",
    testName: "Serum Potassium",
    type: "Laboratory",
    status: "Critical Result",
    priority: "Urgent",
    orderedAt: "07:00 AM",
    orderedBy: "Dr. Smith",
    sampleType: "Blood",
    container: "SST (Yellow Top)",
    timeline: [
      { status: "Ordered", time: "07:00 AM", completed: true },
      { status: "Sample Collected", time: "07:10 AM", completed: true },
      { status: "Sent to Lab", time: "07:15 AM", completed: true },
      { status: "Result Available", time: "08:20 AM", by: "Lab System", completed: true }
    ],
    results: {
      items: [
        { name: "Serum Potassium", value: "6.2", unit: "mEq/L", ref: "3.5 - 5.1", isCritical: true, flag: "HIGH" }
      ],
      reportedAt: "08:20 AM"
    }
  },
  {
    id: "INV-005",
    patientName: "Sunita Devi",
    uhid: "YH123460",
    bed: "505",
    testName: "Chest X-Ray (PA)",
    type: "Imaging",
    status: "Result Available",
    priority: "Routine",
    orderedAt: "Yesterday 18:00",
    orderedBy: "Dr. XYZ",
    timeline: [
      { status: "Ordered", time: "Yesterday", completed: true },
      { status: "Completed", time: "Yesterday", completed: true },
      { status: "Result Available", time: "Today 08:30 AM", completed: true }
    ],
    results: {
      report: "Cardiomegaly noted. No active focal infiltrates. Costophrenic angles are clear. Mild prominent interstitial markings suggestive of early fluid overload.",
      reportedAt: "08:30 AM",
      reportedBy: "Dr. Radiologist"
    }
  },
  {
    id: "INV-006",
    patientName: "Rahul Verma",
    uhid: "YH123461",
    bed: "506",
    testName: "ECG 12-Lead",
    type: "Cardiology",
    status: "Collection Due",
    priority: "STAT",
    orderedAt: "10:45 AM",
    orderedBy: "Dr. Cardiology",
    timeline: [
      { status: "Ordered", time: "10:45 AM", completed: true },
      { status: "Performed", time: "--:--", completed: false }
    ]
  },
  {
    id: "INV-007",
    patientName: "Suresh Pillai",
    uhid: "YH123462",
    bed: "507",
    testName: "Renal Function Test (RFT)",
    type: "Laboratory",
    status: "Sample Sent",
    priority: "Routine",
    orderedAt: "09:00 AM",
    orderedBy: "Dr. Nephro",
    sampleType: "Blood",
    container: "SST (Yellow Top)",
    timeline: [
      { status: "Ordered", time: "09:00 AM", completed: true },
      { status: "Sample Collected", time: "09:30 AM", completed: true },
      { status: "Sent to Lab", time: "09:35 AM", completed: true },
      { status: "Lab Received", time: "--:--", completed: false }
    ]
  },
  {
    id: "INV-008",
    patientName: "Kavita Rao",
    uhid: "YH123463",
    bed: "508",
    testName: "Urine Routine & Microscopy",
    type: "Laboratory",
    status: "Collection Due",
    priority: "Routine",
    orderedAt: "10:00 AM",
    orderedBy: "Dr. Neuro",
    sampleType: "Urine",
    container: "Sterile Urine Container",
    timeline: [
      { status: "Ordered", time: "10:00 AM", completed: true },
      { status: "Sample Collected", time: "--:--", completed: false }
    ]
  },
  {
    id: "INV-009",
    patientName: "Divya Kapoor",
    uhid: "YH123465",
    bed: "510",
    testName: "Ultrasound Abdomen",
    type: "Imaging",
    status: "Scheduled",
    priority: "Urgent",
    orderedAt: "10:15 AM",
    orderedBy: "Dr. Surgery",
    timeline: [
      { status: "Ordered", time: "10:15 AM", completed: true },
      { status: "Scheduled for 11:30", time: "10:20 AM", completed: true },
      { status: "Patient Prepared", time: "--:--", completed: false }
    ],
    prepChecklist: [
      { id: "p1", item: "Full bladder required", checked: false },
      { id: "p2", item: "Patient informed", checked: true }
    ]
  }
];

export function NurseInvestigations() {
  const [activeTab, setActiveTab] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [investigations, setInvestigations] = useState<Investigation[]>(mockInvestigations);
  
  // Modals / Drawers State
  const [drawerData, setDrawerData] = useState<Investigation | null>(null);
  const [activeModal, setActiveModal] = useState<{ type: string; data: Investigation } | null>(null);

  // Counters
  const pendingActionCount = investigations.filter(i => i.status === 'Collection Due' || i.status === 'Critical Result' || (i.status === 'Scheduled' && i.prepChecklist?.some(c => !c.checked))).length;
  const toCollectCount = investigations.filter(i => i.status === 'Collection Due').length;
  const scheduledCount = investigations.filter(i => i.status === 'Scheduled').length;
  const resultsAvailableCount = investigations.filter(i => i.status === 'Result Available').length;
  const criticalCount = investigations.filter(i => i.status === 'Critical Result').length;

  // Filtering
  const filteredData = investigations.filter(i => {
    const matchesTab = 
      activeTab === 'All' ? true :
      activeTab === 'Pending' ? (i.status === 'Collection Due' || i.status === 'Scheduled' || i.status === 'Sample Sent') :
      i.status === activeTab;
    
    const matchesType = typeFilter === 'All' ? true : i.type === typeFilter;
    const matchesSearch = i.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          i.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          i.uhid.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesTab && matchesType && matchesSearch;
  });

  // Extract actionable items
  const actionableItems = investigations.filter(i => 
    (i.priority === 'STAT' || i.priority === 'Urgent' || i.status === 'Critical Result') &&
    (i.status === 'Critical Result' || 
    i.status === 'Collection Due' || 
    (i.status === 'Scheduled' && i.prepChecklist?.some(c => !c.checked)))
  ).sort((a, b) => {
    if (a.status === 'Critical Result') return -1;
    if (b.status === 'Critical Result') return 1;
    if (a.priority === 'STAT' || a.priority === 'Urgent') return -1;
    return 0;
  });

  // Status Badge Helper
  const getStatusBadge = (status: InvStatus) => {
    switch(status) {
      case 'Collection Due': return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200"><TestTube className="w-3 h-3 mr-1" /> Collection Due</Badge>;
      case 'Sample Sent': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Sample Sent</Badge>;
      case 'Processing': return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200"><Microscope className="w-3 h-3 mr-1" /> Processing</Badge>;
      case 'Scheduled': return <Badge variant="outline" className="bg-sky-50 text-sky-700 border-sky-200"><Calendar className="w-3 h-3 mr-1" /> Scheduled</Badge>;
      case 'Result Available': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200"><CheckCircle className="w-3 h-3 mr-1" /> Result Available</Badge>;
      case 'Critical Result': return <Badge variant="destructive" className="bg-red-600 text-white font-bold uppercase tracking-wider text-[10px]"><AlertTriangle className="w-3 h-3 mr-1" /> Critical Result</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: Priority) => {
    switch(priority) {
      case 'STAT': return <span className="text-red-600 font-bold text-xs bg-red-50 px-2 py-0.5 rounded">STAT</span>;
      case 'Urgent': return <span className="text-orange-600 font-bold text-xs bg-orange-50 px-2 py-0.5 rounded">URGENT</span>;
      case 'Routine': return <span className="text-slate-500 font-medium text-xs bg-slate-100 px-2 py-0.5 rounded">Routine</span>;
    }
  };

  const getTypeIcon = (type: InvType) => {
    switch(type) {
      case 'Laboratory': return <FlaskConical className="w-4 h-4 text-blue-500" />;
      case 'Imaging': return <Activity className="w-4 h-4 text-purple-500" />;
      case 'Cardiology': return <Stethoscope className="w-4 h-4 text-rose-500" />;
      default: return <FileText className="w-4 h-4 text-slate-500" />;
    }
  };

  // Actions
  const handleActionClick = (e: React.MouseEvent, type: string, inv: Investigation) => {
    e.stopPropagation();
    setActiveModal({ type, data: inv });
  };

  const handleSimulateAction = (invId: string, newStatus: InvStatus) => {
    setInvestigations(prev => prev.map(inv => inv.id === invId ? { ...inv, status: newStatus } : inv));
    setActiveModal(null);
  };

  return (
    <div className="h-full flex flex-col p-4 bg-[#F8FAFC] overflow-y-auto overflow-x-hidden space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Lab Orders</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Track patient lab orders, sample collection, preparation and results.</p>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <div className="bg-white border border-slate-200 rounded-lg p-2 text-center shadow-2xs">
            <p className="text-[10px] text-slate-500 font-semibold uppercase">Pending</p>
            <p className="text-lg font-bold text-slate-900">{pendingActionCount}</p>
          </div>
          <div className="bg-orange-50 border border-orange-100 rounded-lg p-2 text-center shadow-2xs">
            <p className="text-[10px] text-orange-600 font-semibold uppercase">To Collect</p>
            <p className="text-lg font-bold text-orange-700">{toCollectCount}</p>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-2 text-center shadow-2xs">
            <p className="text-[10px] text-blue-600 font-semibold uppercase">Scheduled</p>
            <p className="text-lg font-bold text-blue-700">{scheduledCount}</p>
          </div>
          <div className="bg-green-50 border border-green-100 rounded-lg p-2 text-center shadow-2xs">
            <p className="text-[10px] text-green-600 font-semibold uppercase">Results</p>
            <p className="text-lg font-bold text-green-700">{resultsAvailableCount}</p>
          </div>
          {criticalCount > 0 && (
            <div className="bg-red-600 border border-red-700 rounded-lg p-2 text-center shadow-2xs col-span-2 sm:col-span-1">
              <p className="text-[10px] text-red-100 font-semibold uppercase">Critical</p>
              <p className="text-lg font-bold text-white">{criticalCount}</p>
            </div>
          )}
        </div>
      </div>

      {/* Needs Action Banner Section */}
      {actionableItems.length > 0 && (
        <div className="shrink-0">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5 flex items-center">
            <AlertTriangle className="w-4 h-4 mr-1.5 text-orange-500" />
            Needs Action
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {actionableItems.map(item => (
              <Card 
                key={item.id} 
                className={`border-l-4 cursor-pointer hover:shadow-md transition-shadow ${
                  item.status === 'Critical Result' ? 'border-l-red-500 bg-red-50/30' : 
                  'border-l-orange-500'
                }`}
                onClick={() => setDrawerData(item)}
              >
                <CardContent className="p-3.5">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div className="min-w-0">
                      <span className="font-bold text-slate-900 block text-sm">Bed {item.bed}</span>
                      <span className="text-xs font-medium text-slate-500 truncate block">{item.patientName}</span>
                    </div>
                    {getStatusBadge(item.status)}
                  </div>
                  
                  <div className="mb-3">
                    <p className="font-semibold text-slate-800 flex items-center text-sm">
                      {getTypeIcon(item.type)}
                      <span className="ml-1.5 truncate">{item.testName}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-1">Ordered: {item.orderedAt}</p>
                  </div>

                  {item.status === 'Collection Due' && (
                    <Button 
                      size="sm" 
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white shadow-sm h-8 text-xs"
                      onClick={(e) => handleActionClick(e, 'collect', item)}
                    >
                      <TestTube className="w-3.5 h-3.5 mr-1.5" /> Collect Sample
                    </Button>
                  )}

                  {item.status === 'Scheduled' && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="w-full border-orange-200 text-orange-700 hover:bg-orange-50 shadow-sm h-8 text-xs"
                      onClick={(e) => handleActionClick(e, 'prepare', item)}
                    >
                      <CheckSquare className="w-3.5 h-3.5 mr-1.5" /> View Preparation
                    </Button>
                  )}

                  {item.status === 'Critical Result' && (
                    <Button 
                      size="sm" 
                      variant="destructive"
                      className="w-full bg-red-600 hover:bg-red-700 shadow-sm font-bold h-8 text-xs"
                      onClick={(e) => handleActionClick(e, 'critical', item)}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 mr-1.5" /> Acknowledge Result
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Main List Section */}
      <div className="flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Filters Top Bar */}
        <div className="p-3 border-b border-slate-100 flex flex-col gap-2.5 bg-slate-50 shrink-0">
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Pending', 'Collection Due', 'Scheduled', 'Processing', 'Result Available'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  activeTab === tab 
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full">
            <select 
              className="text-xs border border-slate-200 rounded-md px-2 py-1.5 outline-none focus:border-teal-500 bg-white"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              <option value="Laboratory">Laboratory</option>
              <option value="Imaging">Imaging</option>
              <option value="Cardiology">Cardiology</option>
            </select>
            
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text"
                placeholder="Search patient, test, UHID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-md bg-white focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              />
            </div>
            <Button variant="outline" size="icon" className="h-7 w-7 shrink-0">
              <Filter className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Tablet-Friendly Investigations List (zero horizontal scroll) */}
        <div className="divide-y divide-slate-100">
          {filteredData.length > 0 ? filteredData.map(item => (
            <div
              key={item.id}
              onClick={() => setDrawerData(item)}
              className="p-3.5 hover:bg-slate-50 cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="mt-0.5 shrink-0">{getTypeIcon(item.type)}</div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <p className="font-semibold text-sm text-slate-900">{item.testName}</p>
                    <span className="text-[11px] text-slate-400">({item.id})</span>
                    {getPriorityBadge(item.priority)}
                  </div>
                  <p className="text-xs text-slate-600">
                    <span className="font-medium text-slate-800">{item.patientName}</span> • Bed {item.bed} • {item.uhid}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {item.type} • Ordered: {item.orderedAt}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pl-7 sm:pl-0">
                {getStatusBadge(item.status)}
                {item.status === 'Collection Due' && (
                   <Button size="sm" variant="outline" className="h-7 text-xs border-teal-200 text-teal-700 hover:bg-teal-50" onClick={(e) => handleActionClick(e, 'collect', item)}>Collect</Button>
                )}
                {item.status === 'Scheduled' && (
                   <Button size="sm" variant="outline" className="h-7 text-xs border-orange-200 text-orange-700 hover:bg-orange-50" onClick={(e) => handleActionClick(e, 'prepare', item)}>Prepare</Button>
                )}
                {(item.status === 'Sample Sent' || item.status === 'Processing') && (
                   <Button size="sm" variant="ghost" className="h-7 text-xs text-slate-500" onClick={(e) => handleActionClick(e, 'track', item)}>Track</Button>
                )}
                {item.status === 'Result Available' && (
                   <Button size="sm" variant="outline" className="h-7 text-xs border-green-200 text-green-700 hover:bg-green-50" onClick={(e) => handleActionClick(e, 'result', item)}>View Result</Button>
                )}
                {item.status === 'Critical Result' && (
                   <Button size="sm" variant="destructive" className="h-7 text-xs font-bold" onClick={(e) => handleActionClick(e, 'critical', item)}>Alert</Button>
                )}
              </div>
            </div>
          )) : (
            <div className="px-4 py-12 text-center text-slate-500">
              <FlaskConical className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="text-sm">No investigations found matching the current filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* --- DRAWERS & MODALS --- */}

      {/* Investigation Details Drawer */}
      {drawerData && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/20 backdrop-blur-sm transition-opacity">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right-8 duration-300">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center shrink-0">
              <h2 className="font-bold text-slate-900">Investigation Details</h2>
              <button onClick={() => setDrawerData(null)} className="text-slate-400 hover:text-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Header Info */}
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold text-slate-900">{drawerData.testName}</h3>
                  {getStatusBadge(drawerData.status)}
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="flex items-center text-slate-600 bg-slate-100 px-2 py-1 rounded font-medium">{getTypeIcon(drawerData.type)} <span className="ml-1">{drawerData.type}</span></span>
                  <span className="flex items-center text-slate-600 bg-slate-100 px-2 py-1 rounded font-medium">ID: {drawerData.id}</span>
                  {getPriorityBadge(drawerData.priority)}
                </div>
              </div>

              {/* Patient Info */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Patient Information</h4>
                <div className="grid grid-cols-2 gap-y-3 text-sm">
                  <div>
                    <p className="text-slate-500 text-xs">Name</p>
                    <p className="font-medium text-slate-900">{drawerData.patientName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">Bed</p>
                    <p className="font-medium text-slate-900">{drawerData.bed}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">UHID</p>
                    <p className="font-medium text-slate-900">{drawerData.uhid}</p>
                  </div>
                </div>
              </div>

              {/* Order Info */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Order Details</h4>
                <div className="grid grid-cols-2 gap-y-3 text-sm">
                  <div>
                    <p className="text-slate-500 text-xs">Ordered By</p>
                    <p className="font-medium text-slate-900">{drawerData.orderedBy}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">Ordered At</p>
                    <p className="font-medium text-slate-900">{drawerData.orderedAt}</p>
                  </div>
                  {drawerData.sampleType && (
                    <>
                      <div>
                        <p className="text-slate-500 text-xs">Sample Type</p>
                        <p className="font-medium text-slate-900">{drawerData.sampleType}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs">Container</p>
                        <p className="font-medium text-slate-900">{drawerData.container}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Tracking Timeline */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center justify-between">
                  Activity Tracking
                  {drawerData.status === 'Processing' && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold normal-case animate-pulse">Live</span>}
                </h4>
                <div className="relative border-l-2 border-slate-200 ml-3 space-y-5 pb-2">
                  {drawerData.timeline.map((event, idx) => (
                    <div key={idx} className="relative pl-5">
                      <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 bg-white ${event.completed ? 'border-teal-500' : 'border-slate-300'}`}>
                        {event.completed && <div className="absolute inset-0.5 bg-teal-500 rounded-full"></div>}
                      </div>
                      <div className="flex justify-between items-start">
                        <div>
                          <p className={`text-sm font-medium ${event.completed ? 'text-slate-900' : 'text-slate-500'}`}>{event.status}</p>
                          {event.by && <p className="text-xs text-slate-500 mt-0.5">{event.by}</p>}
                        </div>
                        <span className={`text-xs ${event.completed ? 'text-slate-600 font-medium' : 'text-slate-400'}`}>{event.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons in Drawer */}
              <div className="pt-4 border-t border-slate-200 flex flex-col gap-2">
                {drawerData.status === 'Collection Due' && (
                  <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white" onClick={() => { setDrawerData(null); setActiveModal({ type: 'collect', data: drawerData }); }}>
                    <TestTube className="w-4 h-4 mr-2" /> Collect Sample
                  </Button>
                )}
                {drawerData.status === 'Scheduled' && (
                  <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white" onClick={() => { setDrawerData(null); setActiveModal({ type: 'prepare', data: drawerData }); }}>
                    <CheckSquare className="w-4 h-4 mr-2" /> Complete Patient Preparation
                  </Button>
                )}
                {(drawerData.status === 'Result Available' || drawerData.status === 'Critical Result') && (
                  <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white" onClick={() => { setDrawerData(null); setActiveModal({ type: drawerData.status === 'Critical Result' ? 'critical' : 'result', data: drawerData }); }}>
                    <FileText className="w-4 h-4 mr-2" /> View Report
                  </Button>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Collect Sample Modal */}
      {activeModal?.type === 'collect' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-teal-50/50">
              <h2 className="text-lg font-bold text-slate-900 flex items-center">
                <TestTube className="w-5 h-5 mr-2 text-teal-600" />
                Sample Collection
              </h2>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-5 text-sm">
                <div className="grid grid-cols-2 gap-y-2">
                  <span className="text-slate-500">Patient:</span>
                  <span className="font-bold text-slate-900">{activeModal.data.patientName} (Bed {activeModal.data.bed})</span>
                  <span className="text-slate-500">Investigation:</span>
                  <span className="font-bold text-slate-900">{activeModal.data.testName}</span>
                  <span className="text-slate-500">Sample/Container:</span>
                  <span className="font-medium text-slate-900">{activeModal.data.sampleType} — {activeModal.data.container}</span>
                </div>
              </div>
              
              <h3 className="text-sm font-bold text-slate-900 mb-3">Safety Verification</h3>
              <div className="space-y-3 mb-6">
                <label className="flex items-start gap-3 cursor-pointer p-2 rounded hover:bg-slate-50">
                  <input type="checkbox" className="mt-1 w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500" />
                  <span className="text-sm text-slate-700">Patient identity verified (Name & UHID)</span>
                </label>
                <label className="flex items-start gap-3 cursor-pointer p-2 rounded hover:bg-slate-50">
                  <input type="checkbox" className="mt-1 w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500" />
                  <span className="text-sm text-slate-700">Correct investigation order verified</span>
                </label>
                <label className="flex items-start gap-3 cursor-pointer p-2 rounded hover:bg-slate-50">
                  <input type="checkbox" className="mt-1 w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500" />
                  <span className="text-sm text-slate-700">Correct sample container selected</span>
                </label>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setActiveModal(null)}>Cancel</Button>
                <Button className="flex-1 bg-teal-600 hover:bg-teal-700 text-white" onClick={() => handleSimulateAction(activeModal.data.id, 'Sample Sent')}>
                  <Printer className="w-4 h-4 mr-2" /> Collect & Label
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prepare Patient Modal (Imaging) */}
      {activeModal?.type === 'prepare' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-orange-50">
              <h2 className="text-lg font-bold text-slate-900 flex items-center">
                <CheckSquare className="w-5 h-5 mr-2 text-orange-600" />
                Patient Preparation
              </h2>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-slate-900 mb-1">{activeModal.data.testName}</h3>
              <p className="text-sm text-slate-500 mb-4">{activeModal.data.patientName} (Bed {activeModal.data.bed})</p>
              
              <div className="bg-white border border-slate-200 rounded-lg mb-5 overflow-hidden">
                <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">Preparation Checklist</div>
                <div className="p-2">
                  {activeModal.data.prepChecklist?.map(item => (
                    <label key={item.id} className="flex items-start gap-3 cursor-pointer p-2 rounded hover:bg-slate-50">
                      <input type="checkbox" defaultChecked={item.checked} className="mt-1 w-4 h-4 text-orange-500 rounded border-slate-300 focus:ring-orange-500" />
                      <span className="text-sm text-slate-700">{item.item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-6 space-y-2">
                <label className="text-sm font-semibold text-slate-700">Transport Required</label>
                <select className="w-full p-2.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-teal-500">
                  <option>Wheelchair</option>
                  <option>Stretcher</option>
                  <option>Ambulatory (Walking)</option>
                  <option>Portable (Done at bedside)</option>
                </select>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setActiveModal(null)}>Cancel</Button>
                <Button className="flex-1 bg-orange-500 hover:bg-orange-600 text-white" onClick={() => handleSimulateAction(activeModal.data.id, 'Processing')}>
                  Mark Ready & Arrange
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Critical Result Modal */}
      {activeModal?.type === 'critical' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200 border-t-8 border-red-600">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1">CRITICAL RESULT ALERT</h2>
              <p className="text-slate-500 mb-6">{activeModal.data.testName} • {activeModal.data.patientName} (Bed {activeModal.data.bed})</p>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left">
                {activeModal.data.results?.items.map((res: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="font-semibold text-slate-900">{res.name}</span>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-red-600">{res.value}</span>
                      <span className="text-sm text-slate-500 ml-1">{res.unit}</span>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Ref: {res.ref}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <Button 
                  className="w-full h-12 text-md font-bold bg-red-600 hover:bg-red-700 text-white" 
                  onClick={() => handleSimulateAction(activeModal.data.id, 'Result Available')}
                >
                  ACKNOWLEDGE RESULT
                </Button>
                <Button variant="outline" className="w-full" onClick={() => setActiveModal(null)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Routine Result Modal */}
      {activeModal?.type === 'result' && (
        <div className="fixed inset-0 z-[60] flex justify-end bg-slate-900/20 backdrop-blur-sm transition-opacity">
          <div className="w-full max-w-[768px] bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right-8 duration-300">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="font-bold text-slate-900 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-slate-500" />
                Investigation Report
              </h2>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-8">
              <div className="text-center mb-8 border-b border-slate-200 pb-6">
                <h1 className="text-2xl font-bold text-slate-900 uppercase tracking-wider mb-2">{activeModal.data.testName}</h1>
                <p className="text-slate-600">Patient: <span className="font-semibold text-slate-900">{activeModal.data.patientName}</span> | UHID: {activeModal.data.uhid}</p>
                <p className="text-sm text-slate-500 mt-1">Reported: {activeModal.data.results?.reportedAt || "Unknown"}</p>
              </div>
              
              <div className="prose prose-sm max-w-none text-slate-800">
                {activeModal.data.results?.report ? (
                  <div>
                    <h3 className="text-lg font-bold mb-3">Findings & Interpretation</h3>
                    <p className="whitespace-pre-wrap bg-slate-50 p-4 rounded-lg border border-slate-200">{activeModal.data.results.report}</p>
                    {activeModal.data.results.reportedBy && (
                      <p className="mt-6 font-medium text-slate-600 text-right">Signed by: {activeModal.data.results.reportedBy}</p>
                    )}
                  </div>
                ) : (
                  <div className="text-center p-12 text-slate-500 border-2 border-dashed border-slate-200 rounded-xl">
                    <p>Detailed structured results will appear here.</p>
                  </div>
                )}
              </div>
            </div>
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
              <Button variant="outline" className="mr-2" onClick={() => setActiveModal(null)}>Close</Button>
              <Button className="bg-teal-600 hover:bg-teal-700 text-white"><Printer className="w-4 h-4 mr-2" /> Print Report</Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
