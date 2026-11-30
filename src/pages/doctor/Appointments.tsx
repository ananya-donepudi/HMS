import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Play,
  Eye,
  X,
  CheckCircle,
  Clock,
  FileText,
  Activity,
  History,
  Plus,
  BedDouble,
  AlertCircle,
  ChevronDown,
  Calendar,
  Pill,
  Thermometer,
  UserPlus,
  Stethoscope,
  Users
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Drawer } from '@/src/components/ui/drawer';
import { useDoctor } from '@/src/context/DoctorContext';
import { BedManagement } from '@/src/pages/doctor/BedManagement';

export function DoctorAppointments() {
  const { patients, setPatients, convertToIPD } = useDoctor();
  const loginType = localStorage.getItem('doctorLoginType') || 'OP';
  const location = useLocation();
  const navigate = useNavigate();

  const [patientFilter, setPatientFilter] = useState<'All' | 'Waiting' | 'In Progress' | 'Completed' | 'Skipped'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [selectedOPD, setSelectedOPD] = useState<any>(null);
  const [isAdmitDrawerOpen, setIsAdmitDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 3000);
  };

  if (loginType === 'IP') {
    return <BedManagement />;
  }

  const opdPatients = patients.filter(p => p.type === 'OPD');
  const remainingPatients = opdPatients.filter(p => p.status !== 'Done' && p.status !== 'Completed').length;

  const filteredSchedule = opdPatients.filter(apt => {
    // Status filter
    if (patientFilter === 'Waiting' && apt.status !== 'Waiting') return false;
    if (patientFilter === 'In Progress' && apt.status !== 'In Progress' && apt.status !== 'In Consultation') return false;
    if (patientFilter === 'Completed' && apt.status !== 'Done' && apt.status !== 'Completed') return false;
    if (patientFilter === 'Skipped' && apt.status !== 'Skipped') return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = apt.name.toLowerCase().includes(q);
      const matchUhid = apt.uhid.toLowerCase().includes(q);
      const matchComplaint = (apt.complaint || '').toLowerCase().includes(q);
      const matchToken = (apt.token || '').toLowerCase().includes(q);
      if (!matchName && !matchUhid && !matchComplaint && !matchToken) return false;
    }

    return true;
  });

  return (
    <div className="h-full flex flex-col p-4 md:p-6 overflow-hidden relative">
      {/* Toast feedback */}
      {toastMessage && (
        <div className="absolute bottom-4 right-4 z-[100] bg-slate-900 border border-slate-800 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3">
          <div className="w-2 h-2 bg-emerald-500 rounded-full" />
          <p className="text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row gap-5 overflow-hidden">
        {/* Upcoming Schedule Card */}
        <div className={`flex flex-col h-full overflow-hidden transition-all duration-200 ${selectedOPD ? 'w-full md:w-1/2 lg:w-3/5' : 'w-full'}`}>
          <Card className="flex flex-col h-full bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <CardHeader className="p-4 md:p-5 border-b border-slate-100 flex-shrink-0 bg-white">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-xl font-bold text-slate-900">
                      Today's Appointments
                    </CardTitle>
                    <span className="text-sm font-normal text-slate-500">
                      {remainingPatients} Active • {opdPatients.filter(p => p.status === 'Done' || p.status === 'Completed').length} Done
                    </span>
                  </div>

                  {/* Filter Dropdown */}
                  <div className="relative flex items-center gap-2" ref={filterRef}>
                    <Filter className="w-4 h-4 text-slate-400" />
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                        className="flex items-center gap-2 text-sm border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 py-1.5 px-3 border outline-none font-medium transition-colors"
                      >
                        {patientFilter === 'All' ? 'All Patients' : patientFilter}
                        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isFilterDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isFilterDropdownOpen && (
                        <div className="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-xl shadow-[0_4px_24px_-2px_rgba(20,184,166,0.25)] border border-teal-100 py-1.5 overflow-hidden z-50 transform origin-top-right transition-all">
                          {(['All', 'Waiting', 'In Progress', 'Completed', 'Skipped'] as const).map((filter) => (
                            <button
                              key={filter}
                              type="button"
                              className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                                patientFilter === filter
                                  ? 'bg-teal-50 text-teal-700 font-semibold'
                                  : 'text-slate-600 hover:bg-slate-50'
                              }`}
                              onClick={() => {
                                setPatientFilter(filter);
                                setIsFilterDropdownOpen(false);
                              }}
                            >
                              {filter === 'All' ? 'All Patients' : filter}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Search & Category Tabs */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search patient by name, UHID, complaint..."
                      className="w-full pl-9 pr-8 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 bg-slate-50/40">
              {filteredSchedule.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Calendar className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  <p className="font-semibold text-slate-700">No appointments found</p>
                  <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or search terms.</p>
                </div>
              ) : (
                filteredSchedule.map((apt) => {
                  const isSelected = selectedOPD?.id === apt.id;
                  const isDone = apt.status === "Done" || apt.status === "Completed";

                  return (
                    <div
                      key={apt.id}
                      onClick={() => setSelectedOPD(apt)}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 md:p-4 border rounded-xl transition-all cursor-pointer ${
                        isDone
                          ? 'bg-slate-50/70 border-slate-200/80 opacity-45 hover:opacity-75 grayscale-[35%]'
                          : isSelected
                          ? 'bg-white border-teal-500 ring-2 ring-teal-500/20 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-teal-300 hover:bg-slate-50/80 shadow-xs'
                      }`}
                    >
                      <div className="flex items-start sm:items-center space-x-3.5 mb-3 sm:mb-0">
                        <div className="text-center min-w-[65px] shrink-0">
                          <p className={`text-sm font-bold ${isDone ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{apt.time}</p>
                          {apt.token && (
                            <span className={`inline-block mt-1 ${isDone ? 'bg-slate-200/60 text-slate-400' : 'bg-slate-100 text-slate-700'} text-[10px] font-bold px-2 py-0.5 rounded`}>
                              #{apt.token}
                            </span>
                          )}
                        </div>
                        <div className="w-px h-10 bg-slate-200 hidden sm:block shrink-0" />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className={`text-sm font-bold ${isDone ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                              {apt.name}
                            </p>
                            <span className="text-xs text-slate-400 font-normal">({apt.uhid})</span>
                          </div>
                          <p className={`text-xs ${isDone ? 'text-slate-400' : 'text-slate-500'} line-clamp-1 mt-0.5`}>
                            {apt.age} years old {apt.gender === 'M' ? 'Male' : apt.gender === 'F' ? 'Female' : apt.gender} with {apt.complaint || 'General routine consultation'}.
                          </p>
                          {apt.soapNotes && (
                            <div className="flex gap-2 mt-1">
                              {apt.soapNotes.subjective && <span className="text-xs text-slate-400 line-clamp-1"><strong className="text-slate-500">S:</strong> {apt.soapNotes.subjective}</span>}
                              {apt.soapNotes.assessment && <span className="text-xs text-slate-400 line-clamp-1"><strong className="text-slate-500">A:</strong> {apt.soapNotes.assessment}</span>}
                            </div>
                          )}
                          <p className={`text-[11px] ${isDone ? 'text-slate-400' : 'text-teal-700'} mt-1 font-medium`}>General Medicine • Room OP-204</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                        {isDone ? (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                            ✓ Done
                          </span>
                        ) : (
                          (apt.status === "In Progress" || apt.status === "In Consultation") && (
                            <Badge
                              variant="warning"
                              className="text-xs px-2.5 py-0.5"
                            >
                              {apt.status}
                            </Badge>
                          )
                        )}

                        <div className="flex items-center gap-2">
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/doctor/emr?patientId=${apt.id}&noTimer=true`);
                            }}
                            size="sm"
                            variant="outline"
                            className="h-8 border-teal-200 text-teal-700 hover:bg-teal-50 text-xs font-semibold px-3"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" /> View EMR
                          </Button>

                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/doctor/prescriptions?patientId=${apt.id}`);
                            }}
                            size="sm"
                            className="h-8 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3 shadow-xs"
                          >
                            <Pill className="w-3.5 h-3.5 mr-1" /> Write Rx
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel: OPD Consultation Detail */}
        {selectedOPD && (
          <div className="flex-1 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-teal-600" />
                <h2 className="font-bold text-slate-900 text-sm">OPD Consultation & Clinical Toolkit</h2>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-slate-700" onClick={() => setSelectedOPD(null)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                <div className="flex items-center space-x-3.5">
                  <div className="w-14 h-14 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center text-lg font-bold">
                    {selectedOPD.name.split(' ').map((n: string) => n[0]).join('')}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{selectedOPD.name}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{selectedOPD.uhid} • {selectedOPD.age} Yrs • {selectedOPD.gender === 'M' ? 'Male' : 'Female'}</p>
                  </div>
                </div>
                <Badge variant={selectedOPD.status === 'Done' ? 'success' : selectedOPD.status === 'In Progress' ? 'warning' : 'secondary'} className="text-xs px-2.5 py-1">
                  {selectedOPD.status}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2">Visit Information</p>
                  <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div>
                      <p className="text-slate-400 text-xs">Appointment Time</p>
                      <p className="font-semibold text-slate-800">{selectedOPD.time}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs">Token Number</p>
                      <p className="font-semibold text-slate-800">#{selectedOPD.token || 'T-OPD'}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs">Department</p>
                      <p className="font-semibold text-teal-700">General Medicine (Room OP-204)</p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2">Clinical Assessment</p>
                  <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
                    <div>
                      <p className="text-slate-400 text-xs">Chief Complaint</p>
                      <p className="font-semibold text-slate-800 text-sm mt-0.5">{selectedOPD.complaint || 'No specific complaint registered'}</p>
                    </div>
                    {selectedOPD.soapNotes ? (
                      <div className="pt-2 border-t border-slate-200 space-y-1">
                        {selectedOPD.soapNotes.subjective && <p><strong className="text-slate-700">S:</strong> {selectedOPD.soapNotes.subjective}</p>}
                        {selectedOPD.soapNotes.objective && <p><strong className="text-slate-700">O:</strong> {selectedOPD.soapNotes.objective}</p>}
                        {selectedOPD.soapNotes.assessment && <p><strong className="text-slate-700">A:</strong> {selectedOPD.soapNotes.assessment}</p>}
                        {selectedOPD.soapNotes.plan && <p><strong className="text-slate-700">P:</strong> {selectedOPD.soapNotes.plan}</p>}
                      </div>
                    ) : (
                      <p className="text-slate-400 italic pt-1">No SOAP notes recorded yet.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Clinical Toolkit */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Clinical Toolkit</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <Button 
                    variant="outline" 
                    className="text-xs h-9"
                    onClick={() => navigate(`/doctor/prescriptions?patientId=${selectedOPD.id}`)}
                  >
                    <FileText className="w-3.5 h-3.5 mr-1.5 text-teal-600" /> Write Rx
                  </Button>
                  <Button 
                    variant="outline" 
                    className="text-xs h-9"
                    onClick={() => navigate(`/doctor/orders?patientId=${selectedOPD.id}`)}
                  >
                    <Activity className="w-3.5 h-3.5 mr-1.5 text-indigo-600" /> Order Labs
                  </Button>
                  <Button 
                    variant="outline" 
                    className="text-xs h-9 border-amber-200 text-amber-800 hover:bg-amber-50" 
                    onClick={() => setIsAdmitDrawerOpen(true)}
                  >
                    <BedDouble className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> Admit Patient
                  </Button>
                </div>
              </div>

              {/* Status Controls */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Consultation Status Controls</h3>
                <div className="flex flex-wrap gap-2.5">
                  <Button 
                    variant="secondary" 
                    className="flex-1 text-xs h-9 bg-slate-100 hover:bg-slate-200 text-slate-800" 
                    onClick={() => {
                      setPatients(prev => prev.map(p => p.id === selectedOPD.id ? { ...p, status: 'In Progress' } : p));
                      setSelectedOPD((prev: any) => prev ? { ...prev, status: 'In Progress' } : null);
                      showToast(`Marked ${selectedOPD.name} as In Progress`);
                    }}
                  >
                    <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> Mark In Progress
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="flex-1 text-xs h-9 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border-emerald-200 border font-semibold" 
                    onClick={() => {
                      setPatients(prev => prev.map(p => p.id === selectedOPD.id ? { ...p, status: 'Done' } : p));
                      setSelectedOPD((prev: any) => prev ? { ...prev, status: 'Done' } : null);
                      showToast(`Consultation for ${selectedOPD.name} Completed`);
                    }}
                  >
                    <CheckCircle className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> Mark Completed
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Convert OPD to IPD Drawer */}
      <Drawer isOpen={isAdmitDrawerOpen} onClose={() => setIsAdmitDrawerOpen(false)} title="Admit Patient to IPD">
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-800">You are requesting IPD admission for <strong>{selectedOPD?.name}</strong>. Hospital Admin will confirm bed availability.</p>
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Preferred Ward Priority <span className="text-red-500">*</span></label>
              <select className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-teal-500 outline-none bg-white">
                <option value="">Select Ward</option>
                <option value="general">General Ward</option>
                <option value="private">Private Room</option>
                <option value="icu">ICU</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Preferred Bed Type</label>
              <select className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-teal-500 outline-none bg-white">
                <option value="any">Any Available</option>
                <option value="window">Window Side</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Admission Clinical Notes / Reason <span className="text-red-500">*</span></label>
              <textarea 
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-teal-500 outline-none resize-none h-24" 
                placeholder="Specify reason for admission..."
              ></textarea>
            </div>
          </div>
          <div className="pt-4 flex gap-3 border-t border-slate-100">
             <Button className="flex-1 bg-teal-600 hover:bg-teal-700 text-white" onClick={() => { 
                if (selectedOPD) convertToIPD(selectedOPD.id);
                setIsAdmitDrawerOpen(false); 
                showToast('Admission request submitted.'); 
             }}>Submit Request</Button>
             <Button variant="outline" className="flex-1" onClick={() => setIsAdmitDrawerOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
