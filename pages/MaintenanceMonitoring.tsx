
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { uploadFile, getFileUrl } from '../lib/storage';
import { 
  ChevronLeft, 
  Wrench, 
  Activity, 
  FilePlus, 
  FileText, 
  Calendar, 
  Plus, 
  CheckCircle,
  Clock,
  Eye,
  X,
  UploadCloud,
  FileBadge,
  ArrowRight,
  Target,
  AlertCircle,
  BarChart3,
  TrendingUp,
  Layout
} from 'lucide-react';
import { MonitoringRecord, RequestOrder } from '../types';

const MaintenanceMonitoring: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vessels, monitoringRecords, addMonitoring, requestOrders, addRequestOrder } = useApp();
  
  const vessel = vessels.find(v => v.id === id);
  
  const shipRecords = useMemo(() => {
    return [...monitoringRecords]
      .filter(r => r.shipId === id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [monitoringRecords, id]);

  const shipROs = useMemo(() => {
    return requestOrders.filter(r => r.shipId === id);
  }, [requestOrders, id]);

  const [isROModalOpen, setIsROModalOpen] = useState(false);
  const [selectedPDF, setSelectedPDF] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  React.useEffect(() => {
    if (selectedPDF) {
      if (selectedPDF.startsWith('http')) {
        setPdfUrl(selectedPDF);
      } else {
        const url = getFileUrl('pdfs', selectedPDF);
        setPdfUrl(url);
      }
    } else {
      setPdfUrl(null);
    }
  }, [selectedPDF]);

  // Draft ROs for the current session
  const [draftROs, setDraftROs] = useState<Omit<RequestOrder, 'id' | 'timestamp' | 'shipId' | 'status'>[]>([]);

  // Monitoring Form State
  const [monForm, setMonForm] = useState({
    date: new Date().toISOString().split('T')[0],
    prevOngoing: 0,
    prevDone: 0,
    corrOngoing: 0,
    corrDone: 0
  });

  // Request Order Form State
  const [roForm, setRoForm] = useState({
    orderNo: '',
    maintenanceDate: new Date().toISOString().split('T')[0],
    orderDate: new Date().toISOString().split('T')[0],
    pdfFileName: ''
  });

  if (!vessel) return <div className="p-8">Ship not found.</div>;

  const handleMonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Add ROs from draft
    draftROs.forEach(ro => {
      addRequestOrder({ 
        ...ro, 
        shipId: vessel.id, 
        status: 'Sent' 
      });
    });

    // Add Monitoring
    addMonitoring({ 
      ...monForm, 
      shipId: vessel.id,
      requestOrderIds: [] 
    });

    // Reset
    setMonForm({ ...monForm, prevOngoing: 0, prevDone: 0, corrOngoing: 0, corrDone: 0 });
    setDraftROs([]);
  };

  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const addDraftRO = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let pdfUrl = '';
    if (selectedFile) {
      setUploading(true);
      try {
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `${vessel.id}-${Date.now()}.${fileExt}`;
        const filePath = `ros/${fileName}`;
        pdfUrl = await uploadFile('pdfs', filePath, selectedFile);
      } catch (error) {
        console.error('Error uploading RO file:', error);
        alert('Failed to upload file.');
        setUploading(false);
        return;
      }
    }

    setDraftROs(prev => [...prev, { ...roForm, pdfFileName: pdfUrl || roForm.pdfFileName }]);
    setIsROModalOpen(false);
    setRoForm({
      orderNo: '',
      maintenanceDate: monForm.date,
      orderDate: new Date().toISOString().split('T')[0],
      pdfFileName: ''
    });
    setSelectedFile(null);
    setUploading(false);
  };

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden font-inter">
      {/* Slicer / Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col hidden lg:flex">
         <div className="p-6 border-b border-gray-200">
            <button 
              onClick={() => navigate('/maintenance')} 
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-blue-600 transition-colors mb-6"
            >
              <ChevronLeft className="w-4 h-4" /> Back to Dashboard
            </button>
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black shadow-lg">
                  {vessel.name.charAt(0)}
               </div>
               <div>
                  <h2 className="text-xl font-black text-gray-900 uppercase tracking-tighter leading-none">{vessel.name}</h2>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Vessel Control Desk</p>
               </div>
            </div>
         </div>

         <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar flex-1">
            <div className="bg-slate-900 rounded-[32px] p-6 text-white relative overflow-hidden group shadow-xl">
               <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600 blur-[60px] opacity-20"></div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">PMS Health Index</p>
               <div className="text-4xl font-black mb-2">91.4%</div>
               <div className="flex items-center gap-2 text-[10px] font-bold text-green-400 mb-6">
                  <TrendingUp className="w-3 h-3" /> COMPLIANCE UP 1.2%
               </div>
               <div className="space-y-4 pt-6 border-t border-white/10">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                     <span className="text-slate-500 uppercase">Records</span>
                     <span className="font-black">{shipRecords.length}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-bold">
                     <span className="text-slate-500 uppercase">RO Count</span>
                     <span className="font-black">{shipROs.length}</span>
                  </div>
               </div>
            </div>

            <div className="space-y-4">
               <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <AlertCircle className="w-3 h-3 text-amber-500" /> System Alerts
               </h4>
               <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 border-l-4 border-l-amber-500">
                  <p className="text-[10px] font-black text-amber-900 uppercase">Inspection Overdue</p>
                  <p className="text-[9px] text-amber-700 font-bold mt-1 uppercase">Main Engine #2 requires visual check</p>
               </div>
            </div>
         </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col">
         {/* Top Entry Zone */}
         <div className="p-8 bg-white border-b border-gray-200 shadow-sm z-10">
            <div className="max-w-6xl mx-auto flex flex-col xl:flex-row gap-10">
               <div className="flex-1">
                  <div className="flex items-center justify-between mb-6">
                     <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                        <Activity className="w-4 h-4 text-blue-600" /> Daily Monitoring Input
                     </h3>
                     <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <input 
                           type="date" 
                           className="text-[10px] font-black uppercase text-gray-700 bg-transparent outline-none"
                           value={monForm.date}
                           onChange={e => setMonForm({...monForm, date: e.target.value})}
                        />
                     </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                     {[
                        { label: 'Prev. Ongoing', key: 'prevOngoing', color: 'blue' },
                        { label: 'Prev. Done', key: 'prevDone', color: 'green' },
                        { label: 'Corr. Ongoing', key: 'corrOngoing', color: 'amber' },
                        { label: 'Corr. Done', key: 'corrDone', color: 'green' }
                     ].map(field => (
                        <div key={field.key} className="space-y-2">
                           <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block px-1">{field.label}</label>
                           <input 
                              type="number"
                              className={`w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 text-xl font-black text-gray-900 focus:ring-4 focus:ring-${field.color}-500/10 focus:border-${field.color}-500 outline-none transition-all shadow-inner`}
                              value={monForm[field.key as keyof typeof monForm]}
                              onChange={e => setMonForm({...monForm, [field.key]: parseInt(e.target.value) || 0})}
                           />
                        </div>
                     ))}
                  </div>
               </div>

               <div className="xl:w-[400px] border-l border-gray-100 xl:pl-10 flex flex-col justify-between">
                  <div>
                     <div className="flex items-center justify-between mb-6">
                        <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                           <FilePlus className="w-4 h-4 text-purple-600" /> Linked ROs
                        </h4>
                        <button 
                           onClick={() => setIsROModalOpen(true)}
                           className="bg-slate-900 text-white px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg hover:bg-blue-600 transition-all flex items-center gap-2"
                        >
                           <Plus className="w-3 h-3" /> Add Request Order
                        </button>
                     </div>
                     <div className="space-y-2 max-h-[100px] overflow-y-auto custom-scrollbar pr-2">
                        {draftROs.map((ro, i) => (
                           <div key={i} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl">
                              <span className="text-[10px] font-black text-gray-800 uppercase truncate">{ro.orderNo}</span>
                              <button onClick={() => setDraftROs(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-300 hover:text-red-500"><X className="w-3.5 h-3.5" /></button>
                           </div>
                        ))}
                        {draftROs.length === 0 && <p className="text-[10px] text-gray-300 font-bold uppercase italic text-center py-4 border-2 border-dashed border-gray-100 rounded-xl">No RO linked for this entry</p>}
                     </div>
                  </div>
                  <button 
                     onClick={handleMonSubmit}
                     className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 mt-4"
                  >
                     Commit Daily Record <ArrowRight className="w-4 h-4" />
                  </button>
               </div>
            </div>
         </div>

         {/* History Grid Canvas */}
         <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
            <div className="max-w-6xl mx-auto">
               <div className="bg-white rounded-[40px] border border-gray-200 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
                     <div>
                        <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Unified Technical Audit Grid</h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Consolidated Historical Maintenance Data</p>
                     </div>
                     <div className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-400"><Layout className="w-5 h-5" /></div>
                  </div>

                  <div className="overflow-x-auto">
                     <table className="w-full text-left">
                        <thead className="bg-white text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                           <tr>
                              <th className="px-10 py-6">Status Date</th>
                              <th className="px-10 py-6">Preventive KPI</th>
                              <th className="px-10 py-6">Corrective KPI</th>
                              <th className="px-10 py-6">Linked Request Orders</th>
                              <th className="px-10 py-6 text-right">Drill Through</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                           {shipRecords.map(rec => {
                              const associatedROs = requestOrders.filter(r => r.shipId === id && r.maintenanceDate === rec.date);
                              return (
                                 <tr key={rec.id} className="hover:bg-blue-50/30 transition-colors group">
                                    <td className="px-10 py-8">
                                       <div className="flex items-center gap-4">
                                          <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                                          <span className="font-black text-gray-900 text-base">{rec.date}</span>
                                       </div>
                                    </td>
                                    <td className="px-10 py-8">
                                       <div className="flex gap-2">
                                          <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-black uppercase">O: {rec.prevOngoing}</div>
                                          <div className="px-3 py-1 bg-green-50 text-green-700 rounded-lg text-[10px] font-black uppercase">D: {rec.prevDone}</div>
                                       </div>
                                    </td>
                                    <td className="px-10 py-8">
                                       <div className="flex gap-2">
                                          <div className="px-3 py-1 bg-amber-50 text-amber-700 rounded-lg text-[10px] font-black uppercase">O: {rec.corrOngoing}</div>
                                          <div className="px-3 py-1 bg-green-50 text-green-700 rounded-lg text-[10px] font-black uppercase">D: {rec.corrDone}</div>
                                       </div>
                                    </td>
                                    <td className="px-10 py-8">
                                       <div className="flex flex-wrap gap-2">
                                          {associatedROs.map(ro => (
                                             <button 
                                                key={ro.id}
                                                onClick={() => ro.pdfFileName && setSelectedPDF(ro.pdfFileName)}
                                                className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-100 rounded-xl hover:border-blue-500 hover:text-blue-600 transition-all text-[10px] font-black uppercase tracking-tight shadow-sm"
                                             >
                                                <FileBadge className="w-3.5 h-3.5" /> {ro.orderNo}
                                             </button>
                                          ))}
                                          {associatedROs.length === 0 && <span className="text-[10px] text-gray-300 font-bold italic tracking-widest uppercase">No Linked Assets</span>}
                                       </div>
                                    </td>
                                    <td className="px-10 py-8 text-right">
                                       <button className="p-3 bg-gray-50 text-gray-300 rounded-2xl hover:bg-white hover:text-blue-600 hover:border-blue-100 border border-transparent transition-all">
                                          <Eye className="w-5 h-5" />
                                       </button>
                                    </td>
                                 </tr>
                              );
                           })}
                           {shipRecords.length === 0 && (
                              <tr>
                                 <td colSpan={5} className="px-10 py-24 text-center">
                                    <div className="flex flex-col items-center opacity-20">
                                       <BarChart3 className="w-12 h-12 mb-4" />
                                       <p className="text-sm font-black uppercase tracking-[0.3em]">Technical Ledger Empty</p>
                                    </div>
                                 </td>
                              </tr>
                           )}
                        </tbody>
                     </table>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* RO ENTRY MODAL */}
      {isROModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-white rounded-[40px] w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border-4 border-white">
              <div className="p-10 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                 <div>
                    <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Add Request Order</h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Maintenance Procurement Registry</p>
                 </div>
                 <button onClick={() => setIsROModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors"><X className="w-8 h-8" /></button>
              </div>
              <form onSubmit={addDraftRO} className="p-10 space-y-6">
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Order Number</label>
                    <input 
                       type="text" 
                       className="w-full border-2 border-gray-100 rounded-2xl p-4 text-sm font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner"
                       placeholder="e.g. RO/2026/L-BARUNA/01"
                       value={roForm.orderNo}
                       onChange={e => setRoForm({...roForm, orderNo: e.target.value})}
                       required
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Order Date</label>
                       <input 
                          type="date" 
                          className="w-full border-2 border-gray-100 rounded-2xl p-4 text-xs font-black bg-gray-50 outline-none"
                          value={roForm.orderDate}
                          onChange={e => setRoForm({...roForm, orderDate: e.target.value})}
                          required
                       />
                    </div>
                    <div>
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Maint. Date</label>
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
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Documentation (PDF)</label>
                    <div 
                       onClick={() => document.getElementById('ro-upload')?.click()}
                       className="border-4 border-dashed border-gray-100 rounded-[32px] p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer group bg-gray-50/50"
                    >
                       <UploadCloud className="w-10 h-10 text-gray-200 mx-auto mb-4 group-hover:text-blue-500 transition-colors" />
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Technical PDF</p>
                       <input 
                          id="ro-upload" 
                          type="file" 
                          accept="application/pdf" 
                          className="hidden" 
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setSelectedFile(file);
                              setRoForm({...roForm, pdfFileName: file.name});
                            }
                          }}
                       />
                       {roForm.pdfFileName && <div className="mt-4 p-2 bg-green-50 text-green-700 text-[10px] font-black rounded-xl border border-green-200">{roForm.pdfFileName}</div>}
                    </div>
                 </div>
                 <div className="flex gap-4 pt-4">
                    <button type="button" onClick={() => setIsROModalOpen(false)} className="flex-1 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Discard</button>
                    <button 
                       type="submit" 
                       disabled={uploading}
                       className={`flex-[2] py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all ${
                          uploading ? 'bg-gray-400 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-blue-600'
                       }`}
                    >
                       {uploading ? 'Uploading...' : 'Add to Session'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* PDF PREVIEW MODAL */}
      {selectedPDF && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-slate-900/95 backdrop-blur-2xl">
           <div className="bg-white rounded-[40px] w-full max-w-5xl h-full flex flex-col shadow-2xl overflow-hidden border-4 border-white animate-in zoom-in-95 duration-300">
              <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center"><FileText className="w-7 h-7" /></div>
                    <div>
                       <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Technical Document</h3>
                       <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">File Ref: {selectedPDF}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                   {pdfUrl && (
                     <a 
                       href={pdfUrl} 
                       download 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                     >
                       Download PDF
                     </a>
                   )}
                   <button onClick={() => setSelectedPDF(null)} className="p-3 hover:bg-gray-100 rounded-full transition-colors"><X className="w-8 h-8 text-gray-400" /></button>
                 </div>
              </div>
              <div className="flex-1 bg-slate-800 p-4 overflow-hidden flex items-center justify-center">
                 {pdfUrl ? (
                   <iframe 
                     src={pdfUrl} 
                     className="w-full h-full rounded-2xl bg-white"
                     title="PDF Viewer"
                   />
                 ) : (
                   <div className="bg-white w-[800px] aspect-[1/1.4] shadow-2xl p-20 flex flex-col justify-between overflow-y-auto custom-scrollbar">
                      <div>
                         <div className="flex justify-between items-start mb-12 border-b-2 border-slate-900 pb-8">
                            <div>
                               <h2 className="text-3xl font-black uppercase text-slate-900 tracking-tight">Request Order</h2>
                               <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Baruna Maritime Logistics • PMS Integrated System</p>
                            </div>
                            <div className="text-right">
                               <p className="text-[10px] font-black text-slate-400 uppercase">Document Ref</p>
                               <p className="text-sm font-black text-slate-900 font-mono">{selectedPDF.split('.')[0]}</p>
                            </div>
                         </div>
                         <div className="grid grid-cols-2 gap-12 mb-12">
                            <div>
                               <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Fleet Assignment</p>
                               <p className="text-xl font-black text-slate-900 uppercase">{vessel.name}</p>
                            </div>
                            <div className="text-right">
                               <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Validation Status</p>
                               <div className="px-4 py-2 bg-slate-900 text-white inline-block text-[10px] font-black rounded-lg">SYSTEM VERIFIED</div>
                            </div>
                         </div>
                         <div className="space-y-4 border-t border-slate-100 pt-8">
                            <div className="h-4 bg-slate-50 w-full rounded" />
                            <div className="h-4 bg-slate-50 w-3/4 rounded" />
                            <div className="h-4 bg-slate-50 w-full rounded" />
                            <div className="h-4 bg-slate-50 w-5/6 rounded" />
                            <div className="h-24 bg-slate-50/50 w-full rounded-2xl flex items-center justify-center border-2 border-dashed border-slate-100">
                               <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">Document Content Simulated</p>
                            </div>
                         </div>
                      </div>
                      <div className="flex justify-between items-end border-t border-slate-100 pt-10">
                         <div className="space-y-4">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-12">Technical Superintendent</p>
                            <div className="w-48 h-px bg-slate-900" />
                            <p className="text-[10px] font-black text-slate-900 uppercase">Fikri Haikal • IT Analyst PMS</p>
                         </div>
                         <div className="text-right">
                            <p className="text-[8px] font-black text-slate-300 uppercase italic">Digitally Signed & Validated • Baruna Ops Group</p>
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
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #D1D5DB; }
      `}</style>
    </div>
  );
};

export default MaintenanceMonitoring;
