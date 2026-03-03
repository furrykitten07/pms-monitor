
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { uploadFile } from '../lib/storage';
import { 
  ChevronLeft, 
  ChevronRight,
  Activity, 
  ShoppingCart, 
  Plus, 
  X, 
  UploadCloud, 
  CheckCircle,
  ArrowRight,
  Calendar,
  Eye,
  FileBadge,
  TrendingUp,
  LayoutGrid,
  Clock,
  AlertCircle,
  CheckCircle2,
  Package,
  Save,
  FileText
} from 'lucide-react';
import { RequestOrder } from '../types';

const FleetMonitoringDeck: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vessels, monitoringRecords, addMonitoring, requestOrders, addRequestOrder, updateROStatus } = useApp();
  
  const vessel = vessels.find(v => v.id === id);
  const shipRecords = useMemo(() => {
    return [...monitoringRecords]
      .filter(r => r.shipId === id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [monitoringRecords, id]);

  const activeROs = useMemo(() => {
    return requestOrders.filter(ro => ro.shipId === id);
  }, [requestOrders, id]);

  const [isROModalOpen, setIsROModalOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [selectedPDF, setSelectedPDF] = useState<string | null>(null);

  // Pagination for Audit History
  const [historyPage, setHistoryPage] = useState(1);
  const historyPerPage = 5;
  const totalHistoryPages = Math.ceil(shipRecords.length / historyPerPage);
  const paginatedHistory = shipRecords.slice((historyPage - 1) * historyPerPage, historyPage * historyPerPage);

  // Pagination for Operational Procurement
  const [roPage, setRoPage] = useState(1);
  const roPerPage = 5;
  const totalRoPages = Math.ceil(activeROs.length / roPerPage);
  const paginatedROs = activeROs.slice((roPage - 1) * roPerPage, roPage * roPerPage);

  // Monitoring Inputs
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    prevOngoing: 0,
    prevDone: 0,
    corrOngoing: 0,
    corrDone: 0
  });

  // Draft RO for current session
  const [draftROs, setDraftROs] = useState<Omit<RequestOrder, 'id' | 'timestamp' | 'shipId' | 'status'>[]>([]);

  // RO Form
  const [roForm, setRoForm] = useState({
    orderNo: '',
    maintenanceDate: new Date().toISOString().split('T')[0],
    orderDate: new Date().toISOString().split('T')[0],
    pdfFileName: ''
  });

  if (!vessel) return <div className="p-8">Asset not found.</div>;

  const handleSubmitAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Submit all draft ROs first
      for (const ro of draftROs) {
        await addRequestOrder({ ...ro, shipId: vessel.id });
      }
      // 2. Submit the monitoring record
      await addMonitoring({ ...form, shipId: vessel.id, requestOrderIds: [] });
      
      setForm({ ...form, prevOngoing: 0, prevDone: 0, corrOngoing: 0, corrDone: 0 });
      setDraftROs([]);
      setIsAuditModalOpen(false);
      alert('Audit session committed successfully.');
    } catch (error) {
      console.error('Error committing audit:', error);
      alert('Failed to commit audit session.');
    }
  };

  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setRoForm({ ...roForm, pdfFileName: file.name });
    }
  };

  const addDraftRO = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      let finalPdfName = roForm.pdfFileName;
      if (selectedFile) {
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `ro-${Date.now()}.${fileExt}`;
        const filePath = `request_orders/${fileName}`;
        const publicUrl = await uploadFile('pdfs', filePath, selectedFile);
        finalPdfName = publicUrl;
      }
      
      setDraftROs([...draftROs, { ...roForm, pdfFileName: finalPdfName }]);
      setIsROModalOpen(false);
      setRoForm({
        orderNo: '',
        maintenanceDate: form.date,
        orderDate: new Date().toISOString().split('T')[0],
        pdfFileName: ''
      });
      setSelectedFile(null);
    } catch (error) {
      console.error('Error uploading RO file:', error);
      alert('Failed to upload file. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-10 bg-slate-50 min-h-screen font-inter">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Ribbon - Clean Power BI Style */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8">
           <div className="flex items-center gap-5">
              <button 
                onClick={() => navigate('/monitoring')}
                className="w-12 h-12 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                 <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none">{vessel.name}</h2>
                 <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.3em] mt-1.5">Technical & Operational Surveillance Deck</p>
              </div>
           </div>

           <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsAuditModalOpen(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Start Audit Session
              </button>
           </div>
        </div>

        <div className="space-y-10">
           
           {/* SECTION 1: ACTIVE RO TRACKER */}
           <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-emerald-50/30">
                 <div className="flex items-center gap-3">
                    <ShoppingCart className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-xs font-black uppercase tracking-widest text-emerald-800">Operational Procurement Monitoring</h3>
                 </div>
                 <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{activeROs.filter(r => r.status === 'On Progress').length} Active</span>
                    <div className="flex items-center gap-2">
                      <button 
                        disabled={roPage === 1}
                        onClick={() => setRoPage(prev => prev - 1)}
                        className="p-1.5 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-[10px] font-black text-slate-400">{roPage}/{totalRoPages || 1}</span>
                      <button 
                        disabled={roPage === totalRoPages || totalRoPages === 0}
                        onClick={() => setRoPage(prev => prev + 1)}
                        className="p-1.5 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                 </div>
              </div>
              
              <div className="overflow-x-auto">
                 <table className="w-full text-left">
                    <thead className="bg-white text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                       <tr>
                          <th className="px-8 py-4">RO Reference</th>
                          <th className="px-8 py-4 text-center">Creation Date</th>
                          <th className="px-8 py-4 text-center">Status Track</th>
                          <th className="px-8 py-4 text-center">System Reminder</th>
                          <th className="px-8 py-4 text-right">Operation</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                       {paginatedROs.map(ro => (
                          <tr key={ro.id} className="hover:bg-slate-50/50 transition-colors group">
                             <td className="px-8 py-6">
                                <div className="flex items-center gap-3">
                                   <div className="w-9 h-9 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center"><FileText className="w-4 h-4" /></div>
                                   <span className="text-xs font-black text-gray-900 uppercase tracking-tight">{ro.orderNo}</span>
                                </div>
                             </td>
                             <td className="px-8 py-6 text-center">
                                <span className="text-[10px] font-bold text-gray-500 font-mono">{ro.orderDate}</span>
                             </td>
                             <td className="px-8 py-6 text-center">
                                {ro.status === 'On Progress' ? (
                                   <span className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-[9px] font-black uppercase border border-amber-100">
                                      <Clock className="w-3 h-3" /> On Progress
                                   </span>
                                ) : (
                                   <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-[9px] font-black uppercase border border-green-100">
                                      <CheckCircle2 className="w-3 h-3" /> Completed
                                   </span>
                                )}
                             </td>
                             <td className="px-8 py-6 text-center">
                                {ro.status === 'On Progress' ? (
                                   <div className="flex items-center justify-center gap-2 text-red-600 animate-pulse">
                                      <AlertCircle className="w-3.5 h-3.5" />
                                      <span className="text-[9px] font-black uppercase tracking-widest">Awaiting Verification</span>
                                   </div>
                                ) : (
                                   <span className="text-[9px] text-gray-300 font-black uppercase tracking-widest italic">Verified Archive</span>
                                )}
                             </td>
                             <td className="px-8 py-6 text-right">
                                <div className="flex items-center justify-end gap-4">
                                   {ro.pdfFileName && (
                                      <button onClick={() => setSelectedPDF(ro.pdfFileName!)} className="text-gray-400 hover:text-blue-600 transition-colors"><Eye className="w-4 h-4" /></button>
                                   )}
                                   {ro.status === 'On Progress' ? (
                                      <button 
                                         onClick={() => updateROStatus(ro.id, 'Completed')}
                                         className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all border border-emerald-100"
                                      >
                                         Selesaikan RO
                                      </button>
                                   ) : (
                                      <CheckCircle className="w-4 h-4 text-green-500" />
                                   )}
                                </div>
                             </td>
                          </tr>
                       ))}
                       {activeROs.length === 0 && (
                          <tr>
                             <td colSpan={5} className="px-8 py-12 text-center text-[10px] text-gray-300 font-bold uppercase italic tracking-[0.2em]">No operational request orders registered</td>
                          </tr>
                       )}
                    </tbody>
                 </table>
              </div>
           </div>

           {/* SECTION 2: AUDIT HISTORY LIST */}
           <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden mb-12">
              <div className="px-8 py-5 border-b border-gray-100 bg-gray-50/20 flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <LayoutGrid className="w-4 h-4 text-gray-400" />
                    <h3 className="text-xs font-black uppercase tracking-widest text-gray-700">Audit History Timeline</h3>
                 </div>
                 <div className="flex items-center gap-2">
                    <button 
                      disabled={historyPage === 1}
                      onClick={() => setHistoryPage(prev => prev - 1)}
                      className="p-1.5 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[10px] font-black text-slate-400">{historyPage}/{totalHistoryPages || 1}</span>
                    <button 
                      disabled={historyPage === totalHistoryPages || totalHistoryPages === 0}
                      onClick={() => setHistoryPage(prev => prev + 1)}
                      className="p-1.5 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                 </div>
              </div>
              <div className="overflow-x-auto">
                 <table className="w-full text-left">
                    <thead className="bg-white text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                       <tr>
                          <th className="px-8 py-4">Audit Date</th>
                          <th className="px-8 py-4 text-center">Prev Result (O/D)</th>
                          <th className="px-8 py-4 text-center">Corr Result (O/D)</th>
                          <th className="px-8 py-4 text-right">Audit Integrity ID</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                       {paginatedHistory.map(rec => (
                          <tr key={rec.id} className="hover:bg-slate-50 transition-colors">
                             <td className="px-8 py-6 font-mono text-gray-900 text-xs font-bold">{rec.date}</td>
                             <td className="px-8 py-6 text-center">
                                <span className="text-blue-600 text-xs font-black">{rec.prevOngoing}</span> <span className="text-gray-300 mx-1">/</span> <span className="text-green-600 text-xs font-black">{rec.prevDone}</span>
                             </td>
                             <td className="px-8 py-6 text-center">
                                <span className="text-amber-600 text-xs font-black">{rec.corrOngoing}</span> <span className="text-gray-300 mx-1">/</span> <span className="text-green-600 text-xs font-black">{rec.corrDone}</span>
                             </td>
                             <td className="px-8 py-6 text-right">
                                <span className="text-[10px] text-gray-300 uppercase font-bold tracking-widest">BARUNA-AUD-{rec.id.slice(-6).toUpperCase()}</span>
                             </td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>
      </div>

      {/* DIGITAL AUDIT WORKSHEET MODAL */}
      {isAuditModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-white rounded-[40px] w-full max-w-4xl max-h-[90vh] shadow-2xl overflow-hidden border-4 border-white flex flex-col animate-in zoom-in-95 duration-200">
              <div className="p-10 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                 <div>
                    <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Digital Audit Worksheet</h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-2 tracking-widest">Technical & Operational Surveillance Deck</p>
                 </div>
                 <button onClick={() => setIsAuditModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors"><X className="w-8 h-8" /></button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                <div className="flex items-center gap-4 bg-slate-50 border border-gray-200 rounded-2xl px-6 py-4">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <div className="flex flex-col flex-1">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Audit Reference Date</span>
                    <input 
                      type="date" 
                      className="text-sm font-black text-gray-900 bg-transparent outline-none cursor-pointer"
                      value={form.date}
                      onChange={e => setForm({...form, date: e.target.value})}
                    />
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                      <tr>
                        <th className="px-8 py-4">Maintenance Category</th>
                        <th className="px-8 py-4 text-center">Ongoing Units</th>
                        <th className="px-8 py-4 text-center">Completed Units</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      <tr className="hover:bg-slate-50 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-blue-600 rounded-full" />
                            <span className="text-xs font-black text-gray-800 uppercase">Preventive Taskjobs</span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <input 
                            type="number" 
                            className="w-32 mx-auto block bg-slate-50 border border-gray-100 rounded-xl px-4 py-3 text-center text-sm font-black text-blue-700 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner"
                            value={form.prevOngoing}
                            onChange={e => setForm({...form, prevOngoing: parseInt(e.target.value) || 0})}
                          />
                        </td>
                        <td className="px-8 py-6">
                          <input 
                            type="number" 
                            className="w-32 mx-auto block bg-slate-50 border border-gray-100 rounded-xl px-4 py-3 text-center text-sm font-black text-green-700 focus:bg-white focus:border-green-500 outline-none transition-all shadow-inner"
                            value={form.prevDone}
                            onChange={e => setForm({...form, prevDone: parseInt(e.target.value) || 0})}
                          />
                        </td>
                      </tr>
                      <tr className="hover:bg-slate-50 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-amber-600 rounded-full" />
                            <span className="text-xs font-black text-gray-800 uppercase">Corrective Taskjobs</span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <input 
                            type="number" 
                            className="w-32 mx-auto block bg-slate-50 border border-gray-100 rounded-xl px-4 py-3 text-center text-sm font-black text-amber-700 focus:bg-white focus:border-amber-500 outline-none transition-all shadow-inner"
                            value={form.corrOngoing}
                            onChange={e => setForm({...form, corrOngoing: parseInt(e.target.value) || 0})}
                          />
                        </td>
                        <td className="px-8 py-6">
                          <input 
                            type="number" 
                            className="w-32 mx-auto block bg-slate-50 border border-gray-100 rounded-xl px-4 py-3 text-center text-sm font-black text-green-700 focus:bg-white focus:border-green-500 outline-none transition-all shadow-inner"
                            value={form.corrDone}
                            onChange={e => setForm({...form, corrDone: parseInt(e.target.value) || 0})}
                          />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                      <ShoppingCart className="w-4 h-4" /> Linked Procurement (Session Draft)
                    </h4>
                    <button 
                      onClick={() => setIsROModalOpen(true)}
                      className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-900 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/10"
                    >
                      <Plus className="w-3.5 h-3.5" /> New Request Order
                    </button>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 text-[8px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-3">Order Number</th>
                          <th className="px-6 py-3">Reference Date</th>
                          <th className="px-6 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {draftROs.map((ro, i) => (
                          <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-black text-gray-900 text-xs uppercase tracking-tight">{ro.orderNo}</td>
                            <td className="px-6 py-4 text-xs font-bold text-gray-500">{ro.orderDate}</td>
                            <td className="px-6 py-4 text-right">
                              <button onClick={() => setDraftROs(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-300 hover:text-red-600"><X className="w-4 h-4" /></button>
                            </td>
                          </tr>
                        ))}
                        {draftROs.length === 0 && (
                          <tr>
                            <td colSpan={3} className="px-6 py-8 text-center text-[10px] text-gray-300 font-bold uppercase italic tracking-widest">No request orders attached</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="p-10 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-4">
                <button 
                  onClick={() => setIsAuditModalOpen(false)}
                  className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-all"
                >
                  Discard Session
                </button>
                <button 
                  onClick={handleSubmitAudit}
                  className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-slate-300 hover:bg-blue-600 transition-all flex items-center gap-4"
                >
                  Commit Audit Deck <Save className="w-4 h-4" />
                </button>
              </div>
           </div>
        </div>
      )}

      {/* RO ENTRY MODAL */}
      {isROModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-white rounded-[40px] w-full max-w-lg shadow-2xl overflow-hidden border-4 border-white animate-in zoom-in-95 duration-200">
              <div className="p-10 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                 <div>
                    <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">New Request Order</h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-2 tracking-widest">Fleet Technical Procurement Registry</p>
                 </div>
                 <button onClick={() => setIsROModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors"><X className="w-8 h-8" /></button>
              </div>
              <form onSubmit={addDraftRO} className="p-10 space-y-6">
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1 block">Order Identification No.</label>
                    <input 
                      type="text" 
                      className="w-full border-2 border-gray-100 rounded-2xl p-4 text-sm font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner"
                      placeholder="RO/2026/L-BARUNA/..."
                      value={roForm.orderNo}
                      onChange={e => setRoForm({...roForm, orderNo: e.target.value})}
                      required
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1 block">Initial Order Date</label>
                       <input 
                        type="date" 
                        className="w-full border-2 border-gray-100 rounded-2xl p-4 text-xs font-black bg-gray-50 outline-none"
                        value={roForm.orderDate}
                        onChange={e => setRoForm({...roForm, orderDate: e.target.value})}
                        required
                       />
                    </div>
                    <div>
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1 block">Audit Cycle Date</label>
                       <input 
                        type="date" 
                        className="w-full border-2 border-gray-100 rounded-2xl p-4 text-xs font-black bg-gray-50 outline-none"
                        value={roForm.maintenanceDate}
                        onChange={e => setRoForm({...roForm, maintenanceDate: e.target.value})}
                        required
                       />
                    </div>
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1 block">Technical Document Scan</label>
                    <div 
                       onClick={() => document.getElementById('ro-upload-deck')?.click()}
                       className="border-4 border-dashed border-gray-100 rounded-[32px] p-8 text-center hover:border-emerald-400 hover:bg-emerald-50 transition-all cursor-pointer group bg-gray-50/50"
                    >
                       <UploadCloud className="w-10 h-10 text-gray-200 mx-auto mb-4 group-hover:text-emerald-500 transition-colors" />
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Scanned PDF</p>
                       <input 
                        id="ro-upload-deck" 
                        type="file" 
                        accept="application/pdf" 
                        className="hidden" 
                        onChange={handleFileChange}
                       />
                       {roForm.pdfFileName && <div className="mt-4 p-2 bg-green-50 text-green-700 text-[10px] font-black rounded-xl border border-green-200">{roForm.pdfFileName}</div>}
                    </div>
                 </div>
                 <div className="flex gap-4 pt-4">
                    <button type="button" onClick={() => setIsROModalOpen(false)} className="flex-1 py-4 text-xs font-black text-gray-400 uppercase tracking-widest transition-all">Discard</button>
                    <button type="submit" disabled={uploading} className={`flex-[2] py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl transition-all ${uploading ? 'bg-gray-400 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-blue-600'}`}>
                      {uploading ? 'Uploading...' : 'Add to Session'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* PDF VIEWER MODAL */}
      {selectedPDF && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-slate-900/95 backdrop-blur-2xl">
           <div className="bg-white rounded-[60px] w-full max-w-5xl h-full flex flex-col shadow-2xl overflow-hidden border-8 border-white/20">
              <div className="p-12 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                 <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center font-black">PDF</div>
                    <div>
                       <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Registry Document</h3>
                       <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Ref: {selectedPDF}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                    {selectedPDF.startsWith('http') && (
                      <a 
                        href={selectedPDF} 
                        download 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-8 py-4 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20"
                      >
                        Download PDF
                      </a>
                    )}
                    <button onClick={() => setSelectedPDF(null)} className="w-16 h-16 rounded-[24px] bg-white border border-gray-200 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all group">
                       <X className="w-10 h-10 text-gray-300 group-hover:text-red-500" />
                    </button>
                 </div>
              </div>
              <div className="flex-1 bg-slate-800 p-4 overflow-hidden flex items-center justify-center">
                 {selectedPDF.startsWith('http') ? (
                    <iframe 
                      src={selectedPDF} 
                      className="w-full h-full rounded-[40px] bg-white"
                      title="PDF Viewer"
                    />
                 ) : (
                    <div className="bg-white w-[800px] min-h-[1100px] shadow-2xl p-24 flex flex-col justify-between">
                       <div>
                          <div className="flex justify-between items-start mb-24 border-b-8 border-slate-900 pb-16">
                             <div>
                                <h2 className="text-5xl font-black uppercase text-slate-900 tracking-tighter leading-none">Request Order</h2>
                                <p className="text-slate-400 font-bold uppercase tracking-[0.3em] mt-3 ml-1 text-xs text-left">Baruna Integrated PMS • Technical Registry</p>
                             </div>
                             <div className="text-right text-sm font-black text-slate-900 font-mono">{selectedPDF.split('.')[0]}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-20 mb-20">
                             <div className="text-left">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Target Asset</p>
                                <p className="text-4xl font-black text-slate-900 uppercase tracking-tighter">{vessel.name}</p>
                             </div>
                             <div className="text-right">
                                <div className="bg-slate-900 text-white p-6 rounded-[32px] inline-block shadow-xl">
                                   <div className="px-4 py-2 border border-white/20 rounded-xl font-black text-[10px]">OPERATIONAL VERIFIED</div>
                                </div>
                             </div>
                          </div>
                       </div>
                       <div className="flex justify-between items-end border-t-4 border-slate-100 pt-20">
                          <div className="space-y-4">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-16">Superintendent Validation Seal</p>
                             <div className="w-64 h-px bg-slate-900 text-left" />
                             <p className="text-sm font-black text-slate-900 uppercase text-left">Fikri Haikal</p>
                          </div>
                          <div className="text-[9px] font-black text-slate-300 uppercase italic">Baruna Maritime Group Ops @ 2026</div>
                       </div>
                    </div>
                 )}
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

export default FleetMonitoringDeck;
