
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShoppingCart, 
  Search, 
  Filter, 
  FileText, 
  ChevronRight, 
  Eye,
  FileBadge,
  CheckCircle2,
  Clock,
  X
} from 'lucide-react';

const RequestOrderDashboard: React.FC = () => {
  const { requestOrders, vessels } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPDF, setSelectedPDF] = useState<string | null>(null);

  const filteredROs = useMemo(() => {
    return requestOrders.filter(ro => {
      const vessel = vessels.find(v => v.id === ro.shipId);
      return ro.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) || 
             vessel?.name.toLowerCase().includes(searchTerm.toLowerCase());
    }).sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
  }, [requestOrders, vessels, searchTerm]);

  return (
    <div className="p-8 bg-[#F8FAFC] min-h-screen font-inter">
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase flex items-center gap-3">
            <ShoppingCart className="text-blue-600 w-8 h-8" /> Request Orders
          </h2>
          <p className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1 ml-1">Fleet Technical Procurement Tracking</p>
        </div>

        <div className="flex items-center gap-4">
           <div className="bg-white border border-gray-200 rounded-xl px-4 py-2 flex items-center gap-3 shadow-sm">
              <Search className="w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search RO or Ship..." 
                className="text-xs font-bold outline-none w-64 text-gray-700" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-black uppercase text-gray-500 hover:bg-gray-50 transition-all">
              <Filter className="w-4 h-4" /> Filter Status
           </button>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-8 py-5">Order No</th>
                <th className="px-8 py-5">Vessel Asset</th>
                <th className="px-8 py-5">Order Date</th>
                <th className="px-8 py-5">Mainten. Reference</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredROs.map((ro) => {
                const vessel = vessels.find(v => v.id === ro.shipId);
                return (
                  <tr key={ro.id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                          <FileText className="w-4 h-4" />
                        </div>
                        <span className="font-black text-gray-900 text-sm tracking-tight">{ro.orderNo}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-bold text-gray-700 uppercase">{vessel?.name}</span>
                    </td>
                    <td className="px-8 py-6 font-mono text-xs font-bold text-gray-500">
                      {ro.orderDate}
                    </td>
                    <td className="px-8 py-6 font-mono text-xs font-bold text-gray-500">
                      {ro.maintenanceDate}
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        {ro.status === 'Completed' ? (
                          <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full text-[9px] font-black uppercase border border-green-100">
                            <CheckCircle2 className="w-3 h-3" /> {ro.status}
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-[9px] font-black uppercase border border-blue-100">
                            <Clock className="w-3 h-3" /> {ro.status}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      {ro.pdfFileName ? (
                        <button 
                          onClick={() => setSelectedPDF(ro.pdfFileName!)}
                          className="p-2 bg-gray-50 text-gray-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                      ) : (
                        <span className="text-[9px] font-black text-gray-300 uppercase italic">No Doc Attached</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredROs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center opacity-20">
                      <ShoppingCart className="w-12 h-12 mb-3" />
                      <p className="text-xs font-black uppercase tracking-widest">No procurement records found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PDF Viewer Mockup */}
      {selectedPDF && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-slate-900/90 backdrop-blur-xl">
           <div className="bg-white rounded-[40px] w-full max-w-4xl h-full flex flex-col shadow-2xl overflow-hidden border-8 border-white/20">
              <div className="p-10 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center"><FileBadge className="w-7 h-7" /></div>
                    <div>
                       <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Request Order Document</h3>
                       <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Ref: {selectedPDF}</p>
                    </div>
                 </div>
                 <button onClick={() => setSelectedPDF(null)} className="w-12 h-12 rounded-2xl bg-white border border-gray-200 text-gray-400 hover:text-red-500 transition-all flex items-center justify-center shadow-sm">
                    <X className="w-8 h-8" />
                 </button>
              </div>
              <div className="flex-1 bg-slate-800 p-4 overflow-hidden flex items-center justify-center">
                 {selectedPDF.startsWith('http') ? (
                   <iframe 
                     src={selectedPDF} 
                     className="w-full h-full rounded-2xl bg-white"
                     title="PDF Viewer"
                   />
                 ) : (
                   <div className="bg-white w-[750px] aspect-[1/1.414] shadow-2xl p-20 flex flex-col justify-between overflow-y-auto custom-scrollbar">
                      <div>
                         <div className="flex justify-between items-start mb-12 border-b-4 border-slate-900 pb-8">
                            <div>
                               <h2 className="text-3xl font-black uppercase text-slate-900 tracking-tight">Request Order</h2>
                               <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mt-2">Baruna Maritime Integrated PMS System</p>
                            </div>
                            <div className="text-right">
                               <p className="text-[10px] font-black text-slate-400 uppercase">Document Ref</p>
                               <p className="text-sm font-black text-slate-900 font-mono tracking-tighter">{selectedPDF.split('.')[0]}</p>
                            </div>
                         </div>
                         
                         <div className="grid grid-cols-2 gap-10 mb-10">
                            <div>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Asset Assignment</p>
                               <p className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
                                  {vessels.find(v => filteredROs.find(ro => ro.pdfFileName === selectedPDF)?.shipId === v.id)?.name || 'N/A'}
                               </p>
                            </div>
                            <div className="text-right">
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">System Stamp</p>
                               <div className="bg-slate-900 text-white px-4 py-2 rounded-lg inline-block text-[10px] font-black">VALIDATED BY ANALYST</div>
                            </div>
                         </div>
  
                         <div className="space-y-6 pt-10 border-t border-slate-100">
                            <div className="h-4 bg-slate-50 w-full rounded" />
                            <div className="h-4 bg-slate-50 w-5/6 rounded" />
                            <div className="h-4 bg-slate-50 w-full rounded" />
                            <div className="h-32 bg-slate-50/50 w-full rounded-2xl flex items-center justify-center border-2 border-dashed border-slate-100">
                               <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">Digital Audit Trail Content</p>
                            </div>
                         </div>
                      </div>
                      
                      <div className="flex justify-between items-end border-t border-slate-100 pt-10">
                         <div className="space-y-6">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-16">Superintendent Sign-Off</p>
                            <div className="w-48 h-px bg-slate-900"></div>
                            <p className="text-xs font-black text-slate-900 uppercase">Fikri Haikal</p>
                         </div>
                         <div className="text-right">
                            <p className="text-[8px] font-black text-slate-300 uppercase italic">Generated by Enterprise BI Engine</p>
                         </div>
                      </div>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CBD5E1; }
      `}</style>
    </div>
  );
};

export default RequestOrderDashboard;
