
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Ship, 
  Search, 
  ChevronRight, 
  MonitorPlay,
  AlertCircle,
  Clock,
  LayoutList,
  ChevronLeft
} from 'lucide-react';

const MonitoringVesselSelector: React.FC = () => {
  const { vessels, monitoringRecords, requestOrders } = useApp();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  const filteredVessels = useMemo(() => {
    return vessels.filter(v => v.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [vessels, searchTerm]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredVessels.length / itemsPerPage);
  const paginatedVessels = filteredVessels.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="p-10 bg-slate-50 min-h-screen font-inter">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Ribbon */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-10">
          <div className="flex items-center gap-5">
            <div className="p-3.5 bg-slate-900 rounded-2xl text-white shadow-xl">
               <MonitorPlay className="w-7 h-7" />
            </div>
            <div>
               <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none">Fleet Monitoring</h2>
               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.3em] mt-1.5">Consolidated Operational Surveillance Table</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search registry..." 
                className="bg-white border border-gray-200 rounded-2xl pl-12 pr-6 py-4 text-xs font-bold text-gray-700 w-[340px] outline-none focus:border-blue-500 shadow-sm transition-all"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-2xl border border-gray-200 shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Show:</span>
              <select 
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-transparent border-none text-xs font-bold text-slate-600 focus:outline-none"
              >
                <option value={20}>20 Records</option>
                <option value={50}>50 Records</option>
              </select>
            </div>
          </div>
        </div>

        {/* Operational Table */}
        <div className="bg-white rounded-[32px] border border-gray-200 shadow-sm overflow-hidden">
           <div className="p-6 bg-gray-50/50 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <LayoutList className="w-4 h-4 text-slate-400" />
                 <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Fleet Asset Ledger</span>
              </div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{filteredVessels.length} Total Assets</span>
           </div>
           
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                 <thead className="bg-white text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                    <tr>
                       <th className="px-8 py-5">Asset Identification</th>
                       <th className="px-8 py-5">Current Status</th>
                       <th className="px-8 py-5">Last Digital Audit</th>
                       <th className="px-8 py-5">RO Monitoring</th>
                       <th className="px-8 py-5 text-right">Action</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-100">
                    {paginatedVessels.map((v) => {
                       const records = [...monitoringRecords].filter(r => r.shipId === v.id).sort((a,b) => b.date.localeCompare(a.date));
                       const lastLog = records[0];
                       const pendingROs = requestOrders.filter(ro => ro.shipId === v.id && ro.status === 'On Progress');

                       return (
                          <tr key={v.id} className="hover:bg-blue-50/20 transition-colors group">
                             <td className="px-8 py-6">
                                <div className="flex items-center gap-4">
                                   <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black text-base shadow-sm group-hover:bg-blue-600 transition-colors">
                                      {v.name.charAt(0)}
                                   </div>
                                   <div>
                                      <p className="font-black text-gray-900 text-sm uppercase leading-none tracking-tight">{v.name}</p>
                                      <p className="text-[9px] text-gray-400 font-bold uppercase mt-1.5 tracking-widest">ID: {v.id.toUpperCase()}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="px-8 py-6">
                                <span className={`px-3 py-1 text-[9px] font-black uppercase rounded-full border ${
                                   v.status === 'Active' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                                }`}>
                                   {v.status}
                                </span>
                             </td>
                             <td className="px-8 py-6">
                                <div className="flex items-center gap-2">
                                   <Clock className="w-3.5 h-3.5 text-slate-300" />
                                   <span className="text-xs font-black text-gray-600 font-mono">{lastLog?.date || '---'}</span>
                                </div>
                             </td>
                             <td className="px-8 py-6">
                                {pendingROs.length > 0 ? (
                                   <div className="flex items-center gap-2 text-amber-600 animate-pulse">
                                      <AlertCircle className="w-3.5 h-3.5" />
                                      <span className="text-[10px] font-black uppercase tracking-widest">{pendingROs.length} On Progress</span>
                                   </div>
                                ) : (
                                   <span className="text-[10px] text-gray-300 font-black uppercase tracking-widest">No Pending RO</span>
                                )}
                             </td>
                             <td className="px-8 py-6 text-right">
                                <button 
                                   onClick={() => navigate(`/monitoring/${v.id}`)}
                                   className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl text-[10px] font-black uppercase text-gray-500 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                >
                                   Open Deck <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                             </td>
                          </tr>
                       );
                    })}
                 </tbody>
              </table>
           </div>

           {/* Pagination Footer */}
           {totalPages > 1 && (
             <div className="p-6 border-t border-gray-100 flex items-center justify-between bg-gray-50/30">
               <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                 Showing <span className="text-gray-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="text-gray-900">{Math.min(currentPage * itemsPerPage, filteredVessels.length)}</span> of <span className="text-gray-900">{filteredVessels.length}</span> vessels
               </p>
               <div className="flex items-center gap-2">
                 <button 
                   disabled={currentPage === 1}
                   onClick={() => setCurrentPage(prev => prev - 1)}
                   className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:bg-white disabled:opacity-30 transition-all"
                 >
                   <ChevronLeft className="w-5 h-5" />
                 </button>
                 <div className="flex items-center gap-1">
                   {[...Array(totalPages)].map((_, i) => (
                     <button
                       key={i}
                       onClick={() => setCurrentPage(i + 1)}
                       className={`w-10 h-10 rounded-xl text-xs font-black transition-all ${
                         currentPage === i + 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-gray-400 hover:bg-white'
                       }`}
                     >
                       {i + 1}
                     </button>
                   ))}
                 </div>
                 <button 
                   disabled={currentPage === totalPages}
                   onClick={() => setCurrentPage(prev => prev + 1)}
                   className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:bg-white disabled:opacity-30 transition-all"
                 >
                   <ChevronRight className="w-5 h-5" />
                 </button>
               </div>
             </div>
           )}
        </div>
        
        <div className="mt-8 flex items-center justify-center">
           <p className="text-[10px] text-gray-300 font-black uppercase tracking-[0.4em]">Baruna Integrated Monitoring Console</p>
        </div>
      </div>
    </div>
  );
};

export default MonitoringVesselSelector;
