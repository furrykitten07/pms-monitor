
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  ChevronLeft, 
  ShoppingCart, 
  Plus, 
  FileText, 
  Eye, 
  X, 
  UploadCloud, 
  FileBadge, 
  ArrowRight,
  Target,
  FileSearch,
  CheckCircle2,
  Clock
} from 'lucide-react';

const ROMonitoring: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vessels, requestOrders, addRequestOrder } = useApp();
  
  const vessel = vessels.find(v => v.id === id);
  const shipROs = useMemo(() => {
    return requestOrders
      .filter(ro => ro.shipId === id)
      .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
  }, [requestOrders, id]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPDF, setSelectedPDF] = useState<string | null>(null);

  const [form, setForm] = useState({
    orderNo: '',
    maintenanceDate: new Date().toISOString().split('T')[0],
    orderDate: new Date().toISOString().split('T')[0],
    pdfFileName: ''
  });

  if (!vessel) return <div className="p-8">Ship not found.</div>;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addRequestOrder({ 
      ...form, 
      shipId: vessel.id, 
      status: 'Sent' 
    });
    setIsModalOpen(false);
    setForm({
      orderNo: '',
      maintenanceDate: new Date().toISOString().split('T')[0],
      orderDate: new Date().toISOString().split('T')[0],
      pdfFileName: ''
    });
  };

  return (
    <div className="p-12 bg-slate-50 min-h-screen font-inter">
      <div className="max-w-7xl mx-auto">
        
        {/* Breadcrumb Header */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
          <div className="flex items-center gap-8">
            <button 
              onClick={() => navigate('/monitoring/ros')}
              className="w-14 h-14 bg-white border border-gray-200 rounded-2xl flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div>
               <div className="flex items-center gap-3 mb-1">
                  <ShoppingCart className="w-6 h-6 text-emerald-600" />
                  <h2 className="text-4xl font-black text-gray-900 uppercase tracking-tighter leading-none">{vessel.name}</h2>
               </div>
               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.3em]">Technical Procurement Registry & RO Assets</p>
            </div>
          </div>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-8 py-5 bg-slate-900 text-white rounded-[24px] font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:bg-blue-600 transition-all flex items-center gap-4"
          >
            <Plus className="w-5 h-5" /> Register New RO
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
           
           {/* LEFT: RO HISTORY TABLE */}
           <div className="xl:col-span-8">
              <div className="bg-white rounded-[48px] border border-gray-200 shadow-sm overflow-hidden">
                 <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
                    <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Vessel Procurement Ledger</h3>
                    <div className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-400"><FileSearch className="w-5 h-5" /></div>
                 </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                       <thead className="bg-white text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                          <tr>
                             <th className="px-10 py-6">Order Identification</th>
                             <th className="px-10 py-6">Timeline</th>
                             <th className="px-10 py-6">Status</th>
                             <th className="px-10 py-6 text-right">Registry File</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-gray-100">
                          {shipROs.map(ro => (
                             <tr key={ro.id} className="hover:bg-emerald-50/30 transition-colors group">
                                <td className="px-10 py-8">
                                   <div className="flex items-center gap-4">
                                      <div className="w-1.5 h-6 bg-emerald-600 rounded-full" />
                                      <div>
                                         <p className="font-black text-gray-900 text-base leading-none uppercase">{ro.orderNo}</p>
                                         <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-1.5">Asset ID: RO-{ro.id.slice(-4)}</p>
                                      </div>
                                   </div>
                                </td>
                                <td className="px-10 py-8">
                                   <div className="space-y-1">
                                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Order: {ro.orderDate}</p>
                                      <p className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">Target: {ro.maintenanceDate}</p>
                                   </div>
                                </td>
                                <td className="px-10 py-8">
                                   {ro.status === 'Sent' ? (
                                      <span className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-[9px] font-black uppercase border border-blue-100 w-fit">
                                         <Clock className="w-3 h-3" /> Transmitted
                                      </span>
                                   ) : (
                                      <span className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-[9px] font-black uppercase border border-green-100 w-fit">
                                         <CheckCircle2 className="w-3 h-3" /> Completed
                                      </span>
                                   )}
                                </td>
                                <td className="px-10 py-8 text-right">
                                   {ro.pdfFileName ? (
                                      <button 
                                        onClick={() => setSelectedPDF(ro.pdfFileName!)}
                                        className="w-12 h-12 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-emerald-600 hover:border-emerald-200 transition-all shadow-sm"
                                      >
                                         <Eye className="w-6 h-6" />
                                      </button>
                                   ) : (
                                      <span className="text-[10px] text-gray-300 font-black italic uppercase">No Doc</span>
                                   )}
                                </td>
                             </tr>
                          ))}
                          {shipROs.length === 0 && (
                             <tr>
                                <td colSpan={4} className="px-10 py-24 text-center">
                                   <div className="flex flex-col items-center opacity-20">
                                      <ShoppingCart className="w-12 h-12 mb-4" />
                                      <p className="text-sm font-black uppercase tracking-[0.3em]">No RO entries for this ship</p>
                                   </div>
                                </td>
                             </tr>
                          )}
                       </tbody>
                    </table>
                 </div>
              </div>
           </div>

           {/* RIGHT: INSIGHTS SIDEBAR */}
           <div className="xl:col-span-4 space-y-10">
              <div className="bg-slate-900 rounded-[48px] p-10 text-white relative overflow-hidden group shadow-2xl">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600 blur-[120px] opacity-10"></div>
                 <div className="relative z-10">
                    <Target className="w-10 h-10 text-emerald-400 mb-8" />
                    <h4 className="text-3xl font-black uppercase tracking-tighter leading-none mb-6">Asset Readiness Summary</h4>
                    <div className="space-y-6 pt-6 border-t border-white/10">
                       <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Total RO Logged</span>
                          <span className="text-2xl font-black">{shipROs.length}</span>
                       </div>
                       <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Documentation Rate</span>
                          <span className="text-2xl font-black text-emerald-400">
                             {shipROs.length > 0 ? Math.round((shipROs.filter(r => r.pdfFileName).length / shipROs.length) * 100) : 0}%
                          </span>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="bg-white rounded-[48px] p-10 border border-gray-200 shadow-sm">
                 <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-8">Technical Compliance Note</h4>
                 <div className="p-6 bg-slate-50 rounded-3xl border border-gray-100 italic text-xs text-gray-500 leading-relaxed font-medium">
                    "Ensure all RO entries are cross-referenced with the physical PMS log book before digital commitment."
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* RO ENTRY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-white rounded-[48px] w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border-4 border-white">
              <div className="p-10 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                 <div>
                    <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none">New Entry</h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-2">Request Order Registry</p>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors"><X className="w-10 h-10" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-10 space-y-8">
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1 block">Official Order Number</label>
                    <div className="relative">
                       <FileBadge className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-blue-500" />
                       <input 
                        type="text" 
                        className="w-full border-2 border-gray-100 rounded-3xl p-6 pl-16 text-lg font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner"
                        placeholder="e.g. RO/2026/BARUNA/001"
                        value={form.orderNo}
                        onChange={e => setForm({...form, orderNo: e.target.value})}
                        required
                      />
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div>
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1 block">Order Date</label>
                       <input 
                        type="date" 
                        className="w-full border-2 border-gray-100 rounded-3xl p-6 text-sm font-black bg-gray-50 outline-none focus:bg-white focus:border-blue-500 shadow-sm"
                        value={form.orderDate}
                        onChange={e => setForm({...form, orderDate: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1 block">Mainten. Target</label>
                       <input 
                        type="date" 
                        className="w-full border-2 border-gray-100 rounded-3xl p-6 text-sm font-black bg-gray-50 outline-none focus:bg-white focus:border-blue-500 shadow-sm"
                        value={form.maintenanceDate}
                        onChange={e => setForm({...form, maintenanceDate: e.target.value})}
                        required
                      />
                    </div>
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1 block">Technical Document (PDF)</label>
                    <div 
                       onClick={() => document.getElementById('ro-upload-deck')?.click()}
                       className="border-4 border-dashed border-gray-100 rounded-[40px] p-10 text-center hover:border-emerald-400 hover:bg-emerald-50 transition-all cursor-pointer group bg-gray-50/50"
                    >
                       <UploadCloud className="w-12 h-12 text-gray-200 mx-auto mb-4 group-hover:text-emerald-500 transition-colors" />
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Technical Scans</p>
                       <input 
                        id="ro-upload-deck" 
                        type="file" 
                        accept="application/pdf" 
                        className="hidden" 
                        onChange={e => setForm({...form, pdfFileName: e.target.files?.[0]?.name || ''})}
                       />
                       {form.pdfFileName && <div className="mt-4 p-3 bg-green-50 text-green-700 text-[10px] font-black rounded-2xl border border-green-100">{form.pdfFileName}</div>}
                    </div>
                 </div>
                 <div className="flex gap-4 pt-4">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Discard</button>
                    <button type="submit" className="flex-[2] py-6 bg-slate-900 text-white rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl hover:bg-emerald-600 transition-all">Commit to Ledger</button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* PDF PREVIEW MODAL */}
      {selectedPDF && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-slate-900/95 backdrop-blur-2xl">
           <div className="bg-white rounded-[60px] w-full max-w-5xl h-full flex flex-col shadow-2xl overflow-hidden border-8 border-white/20">
              <div className="p-12 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                 <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center shadow-inner font-black">PDF</div>
                    <div>
                       <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Document Viewer</h3>
                       <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Registry Ref: {selectedPDF}</p>
                    </div>
                 </div>
                 <button onClick={() => setSelectedPDF(null)} className="w-16 h-16 rounded-[24px] bg-white border border-gray-200 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all group">
                    <X className="w-10 h-10 text-gray-300 group-hover:text-red-500" />
                 </button>
              </div>
              <div className="flex-1 bg-slate-800 p-20 overflow-y-auto flex items-center justify-center custom-scrollbar">
                 <div className="bg-white w-[800px] min-h-[1100px] shadow-2xl p-24 flex flex-col justify-between">
                    <div>
                       <div className="flex justify-between items-start mb-24 border-b-8 border-slate-900 pb-16">
                          <div>
                             <h2 className="text-5xl font-black uppercase text-slate-900 tracking-tighter leading-none">Request Order</h2>
                             <p className="text-slate-400 font-bold uppercase tracking-[0.3em] mt-3 ml-1 text-xs">Baruna Integrated PMS • Fleet Audit</p>
                          </div>
                          <div className="text-right">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Doc Ref ID</p>
                             <p className="text-xl font-black text-slate-900 font-mono">{selectedPDF.split('.')[0]}</p>
                          </div>
                       </div>
                       <div className="grid grid-cols-2 gap-20 mb-20">
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Vessel Asset</p>
                             <p className="text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none">{vessel.name}</p>
                          </div>
                          <div className="text-right">
                             <div className="bg-slate-900 text-white p-6 rounded-[32px] inline-block shadow-xl">
                                <p className="text-[10px] font-black text-slate-500 uppercase mb-3">Audit Stamp</p>
                                <div className="px-4 py-2 border border-white/20 rounded-xl font-black text-[10px]">DIGITALLY VERIFIED</div>
                             </div>
                          </div>
                       </div>
                       <div className="space-y-6 pt-16 border-t border-slate-100">
                          <div className="h-4 bg-slate-50 w-full rounded-full" />
                          <div className="h-4 bg-slate-50 w-3/4 rounded-full" />
                          <div className="h-4 bg-slate-50 w-full rounded-full" />
                          <div className="h-40 bg-slate-50/50 w-full rounded-[40px] flex items-center justify-center border-4 border-dashed border-slate-100 mt-12">
                             <p className="text-[10px] text-slate-300 font-black uppercase tracking-[0.4em]">Audit Trail Encrypted Content</p>
                          </div>
                       </div>
                    </div>
                    <div className="flex justify-between items-end border-t-4 border-slate-100 pt-20">
                       <div className="space-y-4">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-16">Authorized Superintendent</p>
                          <div className="w-64 h-px bg-slate-900" />
                          <p className="text-sm font-black text-slate-900 uppercase">Fikri Haikal • IT Analyst</p>
                       </div>
                       <div className="text-right">
                          <p className="text-[9px] font-black text-slate-300 uppercase italic tracking-widest">Certified Operational Asset @ 2026</p>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 20px; border: 2px solid transparent; background-clip: content-box; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CBD5E1; }
      `}</style>
    </div>
  );
};

export default ROMonitoring;
