
import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  Activity,
  FileCheck,
  Ship,
  Users,
  AlertCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';

const Reports: React.FC = () => {
  const { vessels, permits, monitoringRecords, maintenance } = useApp();

  // 1. Vessel Status Distribution (Real Data)
  const vesselStatusData = useMemo(() => {
    const active = vessels.filter(v => v.status === 'Active').length;
    const maint = vessels.filter(v => v.status === 'Under Maintenance').length;
    const standby = vessels.filter(v => v.status === 'Standby').length;
    return [
      { name: 'Active', value: active, color: '#2563EB' },
      { name: 'Maintenance', value: maint, color: '#F59E0B' },
      { name: 'Standby', value: standby, color: '#64748B' }
    ];
  }, [vessels]);

  // 2. Taskjob Performance Aggregate (Last 7 Days - Real Data)
  const taskjobTrend = useMemo(() => {
    // Grouping by date from monitoring records
    const recent = [...monitoringRecords]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-10);
    
    return recent.map(r => ({
      date: r.date.split('-').slice(1).join('/'),
      prev: r.prevDone,
      corr: r.corrDone
    }));
  }, [monitoringRecords]);

  // 3. Permit/POB Manifest Volumne per Vessel
  const pobManifestData = useMemo(() => {
    return vessels.slice(0, 8).map(v => ({
      name: v.name.split(' ')[0],
      persons: permits.filter(p => p.shipId === v.id).reduce((sum, p) => sum + p.visitors.length, 0)
    }));
  }, [vessels, permits]);

  return (
    <div className="p-8 bg-[#F1F5F9] min-h-screen font-inter">
      {/* Power BI Top Ribbon */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase flex items-center gap-3">
             Fleet Intelligence Center
          </h2>
          <p className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1 ml-1">Integrated Management Report • Institutional Data 2026</p>
        </div>
        <div className="flex gap-3">
           <button className="bg-white border border-gray-200 px-6 py-3 rounded-2xl text-[10px] font-black uppercase text-gray-600 shadow-sm hover:shadow-md flex items-center gap-2">
              <Download className="w-4 h-4 text-blue-600" /> Export Excel
           </button>
           <button className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-blue-600 transition-all flex items-center gap-2">
              <BarChart3 className="w-4 h-4" /> Export Power BI (.pbix)
           </button>
        </div>
      </div>

      {/* KPI Section - Dense Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
         <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600 blur-[60px] opacity-10"></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Fleet Compliance</p>
            <div className="flex items-end gap-3">
               <span className="text-3xl font-black text-gray-900">92.4%</span>
               <span className="text-[10px] font-bold text-green-600 mb-2 flex items-center gap-0.5"><TrendingUp className="w-3 h-3" /> 2.4</span>
            </div>
            <div className="mt-4 w-full h-1 bg-gray-50 rounded-full">
               <div className="w-[92%] h-full bg-blue-600 rounded-full" />
            </div>
         </div>
         <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-600 blur-[60px] opacity-10"></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Active POB Permits</p>
            <div className="flex items-end gap-3">
               <span className="text-3xl font-black text-gray-900">{permits.filter(p => p.status === 'Approved').length}</span>
               <span className="text-[10px] font-bold text-purple-600 mb-2 uppercase tracking-tighter">Live Access</span>
            </div>
            <div className="mt-4 flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
               <span className="text-[9px] font-bold text-gray-400 uppercase">Synchronized with Port Authority</span>
            </div>
         </div>
         <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-600 blur-[60px] opacity-10"></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">PMS Open Taskjobs</p>
            <div className="flex items-end gap-3">
               <span className="text-3xl font-black text-gray-900">{maintenance.filter(m => m.status !== 'Completed').length}</span>
               <span className="text-[10px] font-bold text-amber-600 mb-2 uppercase tracking-tighter">Needs Attention</span>
            </div>
            <div className="mt-4 flex -space-x-2">
               {[1,2,3,4].map(i => <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200" />)}
            </div>
         </div>
         <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-green-600 blur-[60px] opacity-10"></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Active Fleet Assets</p>
            <div className="flex items-end gap-3">
               <span className="text-3xl font-black text-gray-900">{vessels.length}</span>
               <span className="text-[10px] font-bold text-green-600 mb-2 uppercase tracking-tighter">Units Verified</span>
            </div>
            <div className="mt-4 flex items-center gap-2">
               <Ship className="w-4 h-4 text-green-600" />
               <span className="text-[9px] font-bold text-gray-400 uppercase">Registered in Master Fleet</span>
            </div>
         </div>
      </div>

      {/* Main BI Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
         
         {/* Visual 1: Fleet Status Doughnut */}
         <div className="lg:col-span-4 bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
            <h4 className="text-sm font-black text-gray-900 uppercase tracking-tighter mb-8 flex items-center gap-2">
               <Ship className="w-4 h-4 text-blue-600" /> Fleet Status Distribution
            </h4>
            <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie data={vesselStatusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value">
                        {vesselStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                     </Pie>
                     <Tooltip />
                     <Legend verticalAlign="bottom" align="center" iconType="circle" />
                  </PieChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Visual 2: Taskjob Execution Trend */}
         <div className="lg:col-span-8 bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
               <h4 className="text-sm font-black text-gray-900 uppercase tracking-tighter flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-600" /> PMS Taskjob Completion Trend
               </h4>
               <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Aggregate Daily Done</span>
            </div>
            <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={taskjobTrend}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                     <XAxis dataKey="date" fontSize={10} axisLine={false} tickLine={false} />
                     <YAxis fontSize={10} axisLine={false} tickLine={false} />
                     <Tooltip />
                     <Area type="monotone" dataKey="prev" stroke="#2563EB" fillOpacity={0.1} fill="#2563EB" strokeWidth={3} name="Preventive" />
                     <Area type="monotone" dataKey="corr" stroke="#F59E0B" fillOpacity={0.1} fill="#F59E0B" strokeWidth={3} name="Corrective" />
                     <Legend verticalAlign="top" align="right" />
                  </AreaChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Visual 3: POB Manifest Load per Vessel */}
         <div className="lg:col-span-12 bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
               <h4 className="text-sm font-black text-gray-900 uppercase tracking-tighter flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-blue-600" /> Security Access: Person Manifest Load
               </h4>
               <div className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase">
                  <Users className="w-4 h-4" /> Total Boarded Person Count
               </div>
            </div>
            <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pobManifestData}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                     <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                     <YAxis fontSize={10} axisLine={false} tickLine={false} />
                     <Tooltip cursor={{ fill: '#F8FAFC' }} />
                     <Bar dataKey="persons" fill="#2563EB" radius={[8, 8, 0, 0]} barSize={40} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Visual 4: Actionable Insights */}
         <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 p-6 rounded-[32px] text-white flex flex-col justify-between">
               <div>
                  <AlertCircle className="w-8 h-8 text-blue-500 mb-6" />
                  <h5 className="text-xl font-black uppercase tracking-tighter leading-tight mb-2">PMS Integrity Alert</h5>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                     Detection engine found 3 vessels with preventive task backlog over 10 units.
                  </p>
               </div>
               <button className="w-full mt-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">
                  Open Audit Log
               </button>
            </div>
            <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm border-l-8 border-l-blue-600">
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Top Performing Vessel</p>
               <h5 className="text-2xl font-black text-gray-900 uppercase mb-2">Malahayati Baruna</h5>
               <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">100% PMS Compliance this month</p>
            </div>
            <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm border-l-8 border-l-amber-500">
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Critical Maintenance Alert</p>
               <h5 className="text-2xl font-black text-gray-900 uppercase mb-2">Rasuna Baruna</h5>
               <p className="text-[10px] text-amber-600 font-bold uppercase tracking-widest">Corrective tasks exceeded threshold</p>
            </div>
         </div>

      </div>
    </div>
  );
};

export default Reports;
