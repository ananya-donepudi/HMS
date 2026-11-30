import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Badge } from "@/src/components/ui/badge";
import {
  Users,
  Clock,
  FileText,
  Activity,
  AlertTriangle,
  Play,
  Eye,
  Plus,
  FileSignature,
  Stethoscope,
  Filter,
  ChevronDown,
  BedDouble,
  Bell,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Calendar,
  MapPin
} from "lucide-react";

import { useDoctor } from "@/src/context/DoctorContext";
export function DoctorDashboard() {
  const navigate = useNavigate();
  const { patients: schedule, setPatients } = useDoctor();
  const [patientFilter, setPatientFilter] = useState("All");
  const loginType = localStorage.getItem('doctorLoginType') || 'OP';
  
  // If IP login, we force the initial tab concept or just use the same state.
  // Actually, we'll keep mainTab but for IP we might just ignore it or default to IPD.
  const [mainTab, setMainTab] = useState<'opd' | 'ipd'>(loginType === 'IP' ? 'ipd' : 'opd');
  const [ipSortType, setIpSortType] = useState<'all'|'floor'|'ward'|'doctor'>('all');

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const [isDoctorFilterOpen, setIsDoctorFilterOpen] = useState(false);
  const [isWardFilterOpen, setIsWardFilterOpen] = useState(false);
  const [isFloorFilterOpen, setIsFloorFilterOpen] = useState(false);
  const [selectedWard, setSelectedWard] = useState("All");
  const [selectedDoctor, setSelectedDoctor] = useState("All");
  const [selectedFloor, setSelectedFloor] = useState("All");

  const wardsList = ["All", "General", "ICU", "Maternity", "Pediatrics"];
  const floorsList = ["All", "Floor 1", "Floor 2", "Floor 3", "Floor 4"];
  const doctorsList = ["All", "Dr. Smith", "Dr. Adams", "Dr. Johnson"];

  const juniorDoctors = [
    { name: "Dr. A. Sharma", spec: "General Medicine" },
    { name: "Dr. B. Reddy", spec: "Internal Medicine" },
    { name: "Dr. C. Patel", spec: "Surgery Resident" },
    { name: "Dr. D. Gupta", spec: "Cardiology Fellow" },
    { name: "Dr. E. Kumar", spec: "Pediatrics" },
  ];
  const [assignPatientId, setAssignPatientId] = useState<string | null>(null);

  const [showPendingLabs, setShowPendingLabs] = useState(false);
  const [showScheduledOps, setShowScheduledOps] = useState(false);
  const [showPatientsSeen, setShowPatientsSeen] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);
  const [isEmergencyAcknowledged, setIsEmergencyAcknowledged] = useState(false);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const totalPatients = schedule.filter(apt => loginType === 'IP' ? apt.type === 'IPD' : apt.type.toLowerCase() === mainTab.toLowerCase()).length;
  const remainingPatients = schedule.filter(apt => loginType === 'IP' ? (apt.type === 'IPD' && apt.status === 'Waiting') : (apt.type.toLowerCase() === mainTab.toLowerCase() && apt.status === 'Waiting')).length;
  const completedPatients = schedule.filter(apt => loginType === 'IP' ? (apt.type === 'IPD' && (apt.status === 'Done' || apt.status === 'Completed')) : (apt.type.toLowerCase() === mainTab.toLowerCase() && (apt.status === 'Done' || apt.status === 'Completed')));

  const filteredSchedule = (() => {
    let filtered = schedule.filter((apt) => {
      if (loginType === 'OP' && apt.type.toLowerCase() !== mainTab.toLowerCase()) return false;
      if (loginType === 'IP' && apt.type !== 'IPD') return false; // IP doctor only sees IPD
      
      if (loginType === 'IP') {
        if (ipSortType === 'ward' && selectedWard !== "All" && apt.ward !== selectedWard) return false;
        if (ipSortType === 'doctor' && selectedDoctor !== "All" && apt.assignedDoctor !== selectedDoctor) return false;
        if (ipSortType === 'floor' && selectedFloor !== "All" && apt.floor !== selectedFloor) return false;
      }

      if (patientFilter === "All") return true;
      if (patientFilter === "Completed") return apt.status === "Done" || apt.status === "Completed";
      if (patientFilter === "Waiting") return apt.status === "Waiting";
      if (patientFilter === "Skipped") return apt.status === "Skipped";
      if (patientFilter === "ICU") return apt.ward === "ICU";
      return true;
    });

    if (loginType === 'IP' && ipSortType === 'ward') {
      filtered.sort((a, b) => (a.ward || '').localeCompare(b.ward || ''));
    } else if (loginType === 'IP' && ipSortType === 'doctor') {
      filtered.sort((a, b) => (a.assignedDoctor || '').localeCompare(b.assignedDoctor || ''));
    } else if (loginType === 'IP' && ipSortType === 'floor') {
      filtered.sort((a, b) => (a.floor || '').localeCompare(b.floor || ''));
    }

    return filtered;
  })();

  // Upcoming schedule contains only patients that are upcoming/active (done/completed patients removed)
  const upcomingSchedule = filteredSchedule.filter(
    apt => apt.status !== 'Done' && apt.status !== 'Completed'
  );

  const currentDate = new Date();
  const dateFormatted = currentDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  const dayName = currentDate.toLocaleDateString('en-GB', { weekday: 'long' });

  return (
    <div className="h-full overflow-y-auto p-3 md:p-4 space-y-3 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">
            Welcome, Dr. Smith {loginType === 'IP' ? '(IP)' : '(OP)'}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="destructive" size="sm" onClick={() => setShowEmergency(true)} className="h-9">
            <AlertTriangle className="w-4 h-4 mr-1.5" /> Emergency
          </Button>
        </div>
      </div>

      {/* Top Summary & Statistics Cards (Compact Unified Grid) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {/* 1. Date Card */}
        <Card className="border border-slate-200 shadow-2xs rounded-xl overflow-hidden bg-white">
          <CardContent className="p-3 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium text-slate-500">Current Date</span>
              <Calendar className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            </div>
            <div className="mt-1">
              <h3 className="text-sm font-bold text-slate-900 leading-tight">{dateFormatted}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{dayName}</p>
            </div>
          </CardContent>
        </Card>

        {/* 2. Combined Location & Branch Card */}
        <Card className="border border-slate-200 shadow-2xs rounded-xl overflow-hidden bg-white">
          <CardContent className="p-3 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium text-slate-500">Location & Branch</span>
              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            </div>
            <div className="mt-1">
              <h3 className="text-sm font-bold text-slate-900 leading-tight">Hyderabad</h3>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">Jubilee Hills</p>
            </div>
          </CardContent>
        </Card>

        {/* 3. Department / Assigned Ward Card */}
        <Card className="border border-slate-200 shadow-2xs rounded-xl overflow-hidden bg-white">
          <CardContent className="p-3 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium text-slate-500">
                {loginType === 'OP' ? 'Department' : 'Assigned Ward'}
              </span>
              <Stethoscope className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            </div>
            <div className="mt-1">
              <h3 className="text-sm font-bold text-slate-900 leading-tight">
                {loginType === 'OP' ? 'General Medicine' : 'ICU'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                {loginType === 'OP' ? 'Room OP-204' : 'Floor 3'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 4. Patients / Bed Occupancy Card */}
        <Card 
          className="border border-slate-200 shadow-2xs rounded-xl overflow-hidden bg-white cursor-pointer hover:border-teal-500 hover:shadow-xs transition-all"
          onClick={() => navigate('/doctor/appointments')}
        >
          <CardContent className="p-3 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium text-slate-500">
                {loginType === 'IP' ? 'Bed Occupancy' : "Today's Patients"}
              </span>
              {loginType === 'IP' ? (
                <BedDouble className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              ) : (
                <Users className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              )}
            </div>
            <div className="mt-1">
              {loginType === 'IP' ? (
                <>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm font-bold text-slate-900">57</span>
                    <span className="text-[11px] text-slate-500">Total Beds</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    <span className="text-rose-600 font-semibold">45 Occupied</span> • <span className="text-emerald-600 font-semibold">12 Empty</span>
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm font-bold text-slate-900">{totalPatients}</span>
                    <span className="text-[11px] text-slate-500">Patients</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    <span className="text-emerald-600 font-semibold">{completedPatients.length} Done</span> • <span className="text-teal-700 font-semibold">{remainingPatients} Left</span>
                  </p>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 5. Procedures Scheduled Today / Operations Card */}
        <Card 
          className="border border-slate-200 shadow-2xs rounded-xl overflow-hidden bg-white cursor-pointer hover:border-teal-500 hover:shadow-xs transition-all col-span-2 sm:col-span-1"
          onClick={() => setShowScheduledOps(true)}
        >
          <CardContent className="p-3 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium text-slate-500">
                {loginType === 'IP' ? "Today's Operations" : "Procedures Scheduled"}
              </span>
              <Activity className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            </div>
            <div className="mt-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-bold text-teal-600">{loginType === 'IP' ? '5' : '2'}</span>
                <span className="text-[11px] text-slate-500">{loginType === 'IP' ? 'Operations' : 'Procedures'}</span>
              </div>
              <p className="text-[11px] text-teal-700 font-medium mt-0.5 hover:underline flex items-center">
                Scheduled Today <ChevronRight className="w-3 h-3 ml-0.5" />
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 h-[calc(100vh-210px)]">
        <div className="h-full">
          {loginType === 'IP' ? (
            /* Upcoming Schedule / Ward Patient Queue for IP */
            <Card className="flex flex-col h-full cursor-pointer hover:border-teal-500 transition-colors min-h-0" onClick={() => navigate('/doctor/appointments')}>
            <CardHeader className="pb-2 flex flex-col gap-4 flex-shrink-0">
                <div className="flex flex-row items-center justify-between">
                  <CardTitle>
                    Ward Patient Queue
                  </CardTitle>
                  <div className="relative flex items-center gap-2" ref={filterRef}>
                    <Filter className="w-4 h-4 text-slate-400" />
                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setIsFilterOpen(!isFilterOpen); }}
                        className="flex items-center gap-2 text-sm border-slate-200 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-700 py-1.5 px-3 border outline-none font-medium transition-colors"
                      >
                        {patientFilter === "All" ? "All Patients" : patientFilter}
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isFilterOpen ? "rotate-180" : ""}`}
                        />
                      </button>

                      {isFilterOpen && (
                        <div className="absolute right-0 top-full mt-1.5 w-40 bg-white rounded-xl shadow-[0_4px_24px_-2px_rgba(20,184,166,0.25)] border border-teal-100 py-1.5 overflow-hidden z-50 transform origin-top-right transition-all">
                          {["All", "Waiting", "Skipped", "ICU"].map(
                            (filter) => (
                              <button
                                key={filter}
                                type="button"
                                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                                  patientFilter === filter
                                    ? "bg-teal-50 text-teal-700 font-semibold"
                                    : "text-slate-600 hover:bg-slate-50"
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPatientFilter(filter);
                                  setIsFilterOpen(false);
                                }}
                              >
                                {filter === "All" ? "All Patients" : filter}
                              </button>
                            ),
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2 mt-2 relative">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <button
                        onClick={(e) => { e.stopPropagation(); setIsSortDropdownOpen(!isSortDropdownOpen); }}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <Filter className="w-3.5 h-3.5" /> 
                        {ipSortType === 'all' ? 'Filter By' : 
                         ipSortType === 'floor' ? 'Floor Wise' : 
                         ipSortType === 'ward' ? 'Ward Wise' : 
                         'Doctor Wise'}
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      {isSortDropdownOpen && (
                        <div className="absolute left-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-50">
                          <button
                            onClick={(e) => { e.stopPropagation(); setIpSortType('all'); setIsSortDropdownOpen(false); }}
                            className={`w-full text-left px-4 py-2 text-sm ${ipSortType === 'all' ? 'bg-teal-50 text-teal-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                          >
                            All Patients
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setIpSortType('floor'); setIsSortDropdownOpen(false); }}
                            className={`w-full text-left px-4 py-2 text-sm ${ipSortType === 'floor' ? 'bg-teal-50 text-teal-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                          >
                            Floor Wise
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setIpSortType('ward'); setIsSortDropdownOpen(false); }}
                            className={`w-full text-left px-4 py-2 text-sm ${ipSortType === 'ward' ? 'bg-teal-50 text-teal-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                          >
                            Ward Wise
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setIpSortType('doctor'); setIsSortDropdownOpen(false); }}
                            className={`w-full text-left px-4 py-2 text-sm ${ipSortType === 'doctor' ? 'bg-teal-50 text-teal-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                          >
                            Doctor Wise
                          </button>
                        </div>
                      )}
                    </div>
                
                    <div className="flex relative items-center">
                      {ipSortType === 'floor' && (
                        <div className="relative">
                          <button
                            onClick={(e) => { e.stopPropagation(); setIsFloorFilterOpen(!isFloorFilterOpen); }}
                            className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 transition-colors bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-sm"
                          >
                            <Filter className="w-3.5 h-3.5" /> Floors ({selectedFloor}) {" "}
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          {isFloorFilterOpen && (
                            <div className="absolute left-0 top-full mt-1 w-40 bg-white rounded-md shadow-lg border border-slate-100 py-1.5 z-50">
                              {floorsList.map(f => (
                                <button
                                  key={f}
                                  onClick={(e) => { e.stopPropagation(); setSelectedFloor(f); setIsFloorFilterOpen(false); }}
                                  className="w-full text-left px-4 py-1.5 text-sm hover:bg-slate-50 text-slate-700"
                                >
                                  {f}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {ipSortType === 'ward' && (
                        <div className="relative">
                          <button
                            onClick={(e) => { e.stopPropagation(); setIsWardFilterOpen(!isWardFilterOpen); }}
                            className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 transition-colors bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-sm"
                          >
                            <Filter className="w-3.5 h-3.5" /> Wards ({selectedWard}) {" "}
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          {isWardFilterOpen && (
                            <div className="absolute left-0 top-full mt-1 w-40 bg-white rounded-md shadow-lg border border-slate-100 py-1.5 z-50">
                              {wardsList.map(w => (
                                <button
                                  key={w}
                                  onClick={(e) => { e.stopPropagation(); setSelectedWard(w); setIsWardFilterOpen(false); }}
                                  className="w-full text-left px-4 py-1.5 text-sm hover:bg-slate-50 text-slate-700"
                                >
                                  {w}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {ipSortType === 'doctor' && (
                        <div className="relative">
                          <button
                            onClick={(e) => { e.stopPropagation(); setIsDoctorFilterOpen(!isDoctorFilterOpen); }}
                            className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 transition-colors bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-sm"
                          >
                            <Filter className="w-3.5 h-3.5" /> Doctors ({selectedDoctor}) {" "}
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          {isDoctorFilterOpen && (
                            <div className="absolute left-0 top-full mt-1 w-48 bg-white rounded-md shadow-lg border border-slate-100 py-1.5 z-50">
                              {doctorsList.map(d => (
                                <button
                                  key={d}
                                  onClick={(e) => { e.stopPropagation(); setSelectedDoctor(d); setIsDoctorFilterOpen(false); }}
                                  className="w-full text-left px-4 py-1.5 text-sm hover:bg-slate-50 text-slate-700"
                                >
                                  {d}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto min-h-0 pr-2">
                <div className="space-y-4">
                  {filteredSchedule.map((apt, i) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between p-3 border rounded-lg transition-colors ${
                        apt.ward === 'ICU' 
                          ? 'bg-red-50/50 border-red-200 hover:bg-red-50' 
                          : 'border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {apt.name} <span className="text-slate-500 font-normal ml-1">({apt.uhid})</span>
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {apt.age} years old {apt.gender === 'M' ? 'Male' : apt.gender === 'F' ? 'Female' : apt.gender} with {apt.complaint || apt.diagnosis || 'no specific listed complaint'}
                            {apt.type === 'IPD' && apt.ward ? ` in ${apt.ward} ward${apt.bedNo ? ` (Bed ${apt.bedNo})` : ''}` : ''}.
                          </p>
                          {apt.soapNotes && (
                            <div className="flex gap-2 mt-1">
                              {apt.soapNotes.subjective && <span className="text-xs text-slate-500 line-clamp-1"><strong className="text-slate-700">S:</strong> {apt.soapNotes.subjective}</span>}
                              {apt.soapNotes.assessment && <span className="text-xs text-slate-500 line-clamp-1"><strong className="text-slate-700">A:</strong> {apt.soapNotes.assessment}</span>}
                            </div>
                          )}
                          <p className="text-xs text-indigo-600 mt-1 font-medium">{apt.ward}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/doctor/emr?patientId=${apt.id}`);
                          }}
                          size="sm"
                          className="h-8 bg-teal-600 hover:bg-teal-700 text-white"
                        >
                          <FileText className="w-3 h-3 mr-1" /> Open EMR
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Upcoming Schedule: Patient List for OP (Outpatient) (Categories removed) */
            <Card className="flex flex-col h-full border border-slate-200 shadow-sm min-h-0 bg-white">
              <CardHeader className="pb-3 border-b border-slate-100 flex-shrink-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-xl font-bold text-slate-900">
                        Upcoming Schedule
                      </CardTitle>
                      <Badge variant="secondary" className="bg-teal-50 text-teal-700 border border-teal-200 font-semibold px-2.5 py-0.5">
                        {upcomingSchedule.length} Patients to be Treated
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Today's Outpatient queue for General Medicine (Room OP-204)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => navigate('/doctor/appointments')}
                      size="sm"
                      className="bg-teal-600 hover:bg-teal-700 text-white shadow-xs text-xs h-8 flex items-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Appointments Tab
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
                {upcomingSchedule.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
                    <p className="font-semibold text-slate-800 text-sm">No upcoming appointments</p>
                    <p className="text-xs text-slate-400 mt-0.5">All scheduled consultations are completed.</p>
                  </div>
                ) : (
                  upcomingSchedule.map((apt, i) => (
                    <div
                      key={apt.id || i}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 border rounded-xl transition-colors gap-3 ${
                        apt.status === 'In Consultation' || apt.status === 'In Progress'
                          ? 'bg-teal-50/70 border-teal-200 hover:bg-teal-50'
                          : 'bg-white border-slate-200 hover:border-teal-300 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        {/* Token & Time */}
                        <div className="w-14 text-center shrink-0">
                          <span className="block text-xs font-bold text-teal-700 bg-teal-50 border border-teal-100 rounded px-1.5 py-0.5">
                            {apt.token || `T-${i+1}`}
                          </span>
                          <span className="block text-[11px] text-slate-500 font-medium mt-1">
                            {apt.time}
                          </span>
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-slate-900">
                              {apt.name}
                            </p>
                            <span className="text-xs text-slate-500">
                              ({apt.uhid})
                            </span>
                            <span className="text-xs text-slate-500">
                              {apt.age}y / {apt.gender}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">
                            <span className="font-medium text-slate-700">Complaint:</span> {apt.complaint || 'Routine checkup and consultation'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        {(apt.status === 'In Consultation' || apt.status === 'In Progress') && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border bg-teal-100 text-teal-800 border-teal-300">
                            {apt.status}
                          </span>
                        )}

                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/doctor/emr?patientId=${apt.id}`);
                          }}
                          size="sm"
                          className="h-8 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3 shadow-2xs"
                        >
                          <FileText className="w-3 h-3 mr-1" /> Open EMR
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {assignPatientId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-semibold text-slate-900">Assign to Junior</h3>
              <button onClick={() => setAssignPatientId(null)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            <div className="p-2 flex-1 overflow-y-auto max-h-[60vh]">
              {juniorDoctors.map((doc, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    // For now just close the modal
                    setAssignPatientId(null);
                  }}
                  className="w-full flex flex-col items-start p-3 hover:bg-slate-50 transition-colors border-b last:border-0 border-slate-100 rounded-lg text-left"
                >
                  <span className="font-bold text-slate-900">{doc.name} <span className="text-slate-500 font-normal ml-1">({doc.spec})</span></span>
                </button>
              ))}
            </div>
            <div className="p-3 border-t border-slate-100 bg-slate-50">
              <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white" onClick={() => setAssignPatientId(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {showPendingLabs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-900 flex items-center"><FileText className="w-5 h-5 mr-2 text-orange-600" /> Pending Lab Results</h3>
              <button onClick={() => setShowPendingLabs(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-slate-50/50">
              {[
                { patient: "Amit Kumar", uhid: "UHID-1002", test: "Complete Blood Count", time: "10:30 AM" },
                { patient: "Sneha Reddy", uhid: "UHID-1004", test: "Lipid Profile", time: "09:15 AM" },
                { patient: "Rajesh Gupta", uhid: "UHID-1006", test: "HbA1c", time: "Yesterday" }
              ].map((lab, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-lg p-4 flex justify-between items-center shadow-sm">
                  <div>
                    <h4 className="font-bold text-slate-900">{lab.patient} <span className="text-xs font-normal text-slate-500">({lab.uhid})</span></h4>
                    <p className="text-sm text-slate-600 mt-1">{lab.test}</p>
                    <p className="text-xs text-slate-400 mt-1">Ordered: {lab.time}</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-teal-600 border-teal-200 hover:bg-teal-50 text-xs"
                    onClick={() => {
                      setShowPendingLabs(false);
                      navigate('/doctor/lab-report-blank');
                    }}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" /> View Report
                  </Button>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-slate-100 bg-white">
              <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white"  onClick={() => setShowPendingLabs(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {showScheduledOps && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-900 flex items-center"><Activity className="w-5 h-5 mr-2 text-red-600" /> Scheduled Operations</h3>
              <button onClick={() => setShowScheduledOps(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-slate-50/50">
              {[
                { patient: "Ramesh Gupta", patientId: "P-1003", type: "Appendectomy", time: "02:00 PM", ot: "OT-1" },
                { patient: "Anita Sharma", patientId: "P-1016", type: "Cholecystectomy", time: "04:30 PM", ot: "OT-2" }
              ].map((op, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-lg p-4 flex justify-between items-center shadow-sm">
                  <div>
                    <h4 className="font-bold text-slate-900">{op.patient}</h4>
                    <p className="text-sm font-semibold text-slate-700 mt-1">{op.type}</p>
                    <div className="flex gap-3 mt-2 text-xs text-slate-500">
                      <span><Clock className="w-3 h-3 inline mr-1" />{op.time}</span>
                      <span><BedDouble className="w-3 h-3 inline mr-1" />{op.ot}</span>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    className="bg-teal-600 hover:bg-teal-700 text-white"
                    onClick={() => {
                      setShowScheduledOps(false);
                      navigate(`/doctor/emr?patientId=${op.patientId}`);
                    }}
                  >
                    View Details
                  </Button>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-slate-100 bg-white">
              <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white"  onClick={() => setShowScheduledOps(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {showPatientsSeen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-900 flex items-center"><Users className="w-5 h-5 mr-2 text-teal-600" /> Patients Seen Today</h3>
              <button onClick={() => setShowPatientsSeen(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-slate-50/50">
              {completedPatients.map((apt, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-lg p-4 flex justify-between items-center shadow-sm">
                  <div>
                    <h4 className="font-bold text-slate-900">{apt.name} <span className="text-xs font-normal text-slate-500">({apt.uhid})</span></h4>
                    <p className="text-sm text-slate-600 mt-1">Consulted at {apt.time}</p>
                  </div>
                  <Button size="sm"  className="bg-teal-600 hover:bg-teal-700 text-white" onClick={() => {
                    setShowPatientsSeen(false);
                    navigate(`/doctor/emr?patientId=${apt.id}&viewMode=true`);
                  }}>
                    <FileText className="w-4 h-4 mr-2" /> EMR Note
                  </Button>
                </div>
              ))}
              {completedPatients.length === 0 && (
                <div className="text-center py-8 text-slate-500">No patients seen yet today.</div>
              )}
            </div>
            <div className="p-4 border-t border-slate-100 bg-white">
              <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white"  onClick={() => setShowPatientsSeen(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}
      {showEmergency && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col border border-red-200">
            <div className="p-4 border-b border-red-100 flex justify-between items-center bg-red-50">
              <h3 className="font-bold text-lg text-red-700 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" /> Active Emergencies
              </h3>
              <button onClick={() => setShowEmergency(false)} className="text-red-400 hover:text-red-600">
                ✕
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-white">
              <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="text-xs font-bold text-red-500 uppercase tracking-wider">Trauma - Ward 1</span>
                    <h4 className="font-bold text-slate-900 text-lg">Unknown Male (~40s)</h4>
                  </div>
                  <Badge variant="destructive">Code Red</Badge>
                </div>
                <p className="text-sm text-slate-700 mb-3">Severe trauma from RTA. Incoming ETA: 2 mins.</p>
                <Button 
                  className={`w-full font-semibold transition-all ${
                    isEmergencyAcknowledged 
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                      : 'bg-teal-600 hover:bg-teal-700 text-white'
                  }`}
                  disabled={isEmergencyAcknowledged}
                  onClick={() => {
                    setIsEmergencyAcknowledged(true);
                    setTimeout(() => {
                      setShowEmergency(false);
                      setIsEmergencyAcknowledged(false);
                    }, 1000);
                  }}
                >
                  {isEmergencyAcknowledged ? (
                    <span className="flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Acknowledged
                    </span>
                  ) : (
                    "Acknowledge & Prepare"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
