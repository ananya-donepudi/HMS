import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, FileText, Activity, Clock, CheckCircle, AlertTriangle, Eye, Download, ArrowLeft } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Tabs } from '@/src/components/ui/tabs';

const mockOrders = [
  { id: 'ORD-2001', patient: 'Priya Patel', uhid: 'UHID-1002', date: 'Oct 16, 2023', status: 'Pending', tests: ['Complete Blood Count (CBC)', 'Lipid Profile'], priority: 'Normal' },
  { id: 'ORD-2002', patient: 'Rahul Sharma', uhid: 'UHID-1001', date: 'Oct 15, 2023', status: 'Completed', tests: ['HbA1c', 'Fasting Blood Sugar'], priority: 'Urgent' },
  { id: 'ORD-2003', patient: 'Amit Kumar', uhid: 'UHID-1003', date: 'Oct 15, 2023', status: 'Completed', tests: ['Chest X-Ray'], priority: 'Normal' },
];

export function LabOrders() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('active');
  const [selectedOrder, setSelectedOrder] = useState<any>(mockOrders[1]); // Default to completed for demo

  return (
    <div className="h-full flex flex-col md:flex-row gap-4 p-4 overflow-hidden">
      {/* Left Panel: Orders List */}
      <div className={`w-full flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shrink-0 transition-all ${selectedOrder ? 'md:w-1/3 lg:w-1/4' : 'md:w-full'}`}>
        <div className="p-4 border-b border-slate-200 space-y-4 bg-slate-50/50">
          <div className="flex justify-between items-center gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (window.history.state && window.history.state.idx > 0) {
                    navigate(-1);
                  } else {
                    navigate('/doctor');
                  }
                }}
                className="p-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700"
                title="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h2 className="font-semibold text-slate-900 text-sm sm:text-base">Lab & Radiology Orders</h2>
            </div>
            <Button size="sm" className="h-8 text-xs shrink-0"><Plus className="w-3 h-3 mr-1" /> New Order</Button>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search orders, patients..." 
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:border-teal-500 outline-none"
            />
          </div>
        </div>

        <div className="border-b border-slate-200 px-4 pt-2">
          <Tabs 
            tabs={[
              { id: 'active', label: 'Active' },
              { id: 'completed', label: 'Completed' }
            ]} 
            activeTab={activeTab} 
            onChange={setActiveTab} 
          />
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {mockOrders.filter(o => activeTab === 'active' ? o.status === 'Pending' : o.status === 'Completed').map((order) => (
            <div 
              key={order.id} 
              onClick={() => setSelectedOrder(order)}
              className={`p-3 rounded-lg border cursor-pointer transition-all ${
                selectedOrder?.id === order.id ? 'bg-teal-50 border-teal-200' : 'bg-white border-slate-100 hover:border-slate-300'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded">{order.id}</span>
                <Badge variant={
                  order.status === 'Completed' ? 'success' : 'warning'
                } className="text-[10px]">
                  {order.status}
                </Badge>
              </div>
              <div className="mb-2">
                <p className="font-medium text-slate-900 leading-tight">{order.patient}</p>
                <p className="text-xs text-slate-500 mt-0.5">{order.uhid} • {order.date}</p>
              </div>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100/50">
                <p className="text-xs text-slate-600 truncate flex-1">{order.tests.length} Test(s)</p>
                {order.priority === 'Urgent' && <Badge variant="destructive" className="text-[10px] bg-red-100 text-red-700 border-none">Urgent</Badge>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel: Order Details & Results */}
      {selectedOrder && (
        <div className="flex-1 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900 flex items-center">
                Order Details <span className="mx-2 text-slate-300">|</span> <span className="text-slate-500 font-normal">{selectedOrder.id}</span>
              </h2>
            </div>
            <div className="flex gap-2">
              {selectedOrder.status === 'Completed' && (
                <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-2" /> Download Report</Button>
              )}
              <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(null)}>
                <span className="sr-only">Close</span>
                <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </Button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between pb-6 border-b border-slate-100">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center text-lg font-bold">
                  {selectedOrder.patient.split(' ').map((n: string) => n[0]).join('')}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedOrder.patient}</h2>
                  <p className="text-sm text-slate-500 mt-1">{selectedOrder.uhid}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">Ordered: {selectedOrder.date}</p>
                <p className="text-sm text-slate-500 mt-1">By: Dr. Smith</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Requested Tests</h3>
              <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100 text-slate-600 font-medium border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Test Name</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedOrder.tests.map((test: string, i: number) => (
                      <tr key={i} className="bg-white">
                        <td className="px-4 py-3 font-medium text-slate-900">{test}</td>
                        <td className="px-4 py-3 text-slate-500">{test.includes('X-Ray') ? 'Radiology' : 'Pathology'}</td>
                        <td className="px-4 py-3">
                          <Badge variant={selectedOrder.status === 'Completed' ? 'success' : 'warning'} className="text-[10px]">
                            {selectedOrder.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedOrder.status === 'Completed' && (
              <div className="space-y-4 pt-6 border-t border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider flex items-center">
                  <Activity className="w-4 h-4 mr-2 text-teal-600" /> Results Summary
                </h3>
                
                {selectedOrder.tests.includes('HbA1c') ? (
                  <div className="space-y-4">
                    <div className="p-4 border border-red-200 bg-red-50 rounded-xl flex items-start space-x-3">
                      <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-red-900">Abnormal Result Detected</h4>
                        <p className="text-sm text-red-700 mt-1">HbA1c levels are elevated (7.2%). Indicates poor blood sugar control.</p>
                      </div>
                    </div>
                    
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-3">Parameter</th>
                            <th className="px-4 py-3">Result</th>
                            <th className="px-4 py-3">Reference Range</th>
                            <th className="px-4 py-3">Unit</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <tr className="bg-white">
                            <td className="px-4 py-3 font-medium text-slate-900">HbA1c</td>
                            <td className="px-4 py-3 font-bold text-red-600">7.2 <span className="text-red-500 text-xs ml-1">↑</span></td>
                            <td className="px-4 py-3 text-slate-500">4.0 - 5.6</td>
                            <td className="px-4 py-3 text-slate-500">%</td>
                          </tr>
                          <tr className="bg-white">
                            <td className="px-4 py-3 font-medium text-slate-900">Fasting Blood Sugar</td>
                            <td className="px-4 py-3 font-bold text-red-600">145 <span className="text-red-500 text-xs ml-1">↑</span></td>
                            <td className="px-4 py-3 text-slate-500">70 - 100</td>
                            <td className="px-4 py-3 text-slate-500">mg/dL</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 border border-green-200 bg-green-50 rounded-xl flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-green-900">All Results Normal</h4>
                      <p className="text-sm text-green-700 mt-1">No significant abnormalities detected in the requested tests.</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
