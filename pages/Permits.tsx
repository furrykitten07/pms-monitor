
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { uploadFile } from '../lib/storage';
import { Link } from 'react-router-dom';
import { PICS } from '../constants';
import { 
  FileCheck, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  Edit,
  UserPlus,
  Trash,
  MapPin,
  MoreVertical,
  UploadCloud,
  X,
  AlertTriangle,
  CheckCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Archive
} from 'lucide-react';
import { Visitor, Permit } from '../types';

const Permits: React.FC = () => {
  const { vessels, permits, accounts, teamPMS, addPermit, updatePermit, deletePermit } = useApp();
  const [activeTab, setActiveTab] = useState<'active' | 'done'>('active');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFinalizeModalOpen, setIsFinalizeModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // States for Form
  const [currentPermit, setCurrentPermit] = useState({
    id: '',
    shipId: '',
    purpose: '',
    date: new Date().toISOString().split('T')[0],
    picApproval: '',
    currentLocation: '',
    status: 'Pending' as Permit['status'],
    visitors: [] as Visitor[]
  });

  // Finalize State
  const [selectedPermitId, setSelectedPermitId] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState('');

  // Action Menu State
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Delete Confirmation State
  const [confirmDelete, setConfirmDelete] = useState<Permit | null>(null);

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const resetForm = () => {
    setCurrentPermit({
      id: '',
      shipId: '',
      purpose: '',
      date: new Date().toISOString().split('T')[0],
      picApproval: '',
      currentLocation: '',
      status: 'Pending',
      visitors: []
    });
    setIsEditMode(false);
  };

  const addVisitor = () => {
    setCurrentPermit(prev => ({
      ...prev,
      visitors: [...(prev.visitors || []), { id: Date.now().toString(), fullName: '', nik: '' }]
    }));
  };

  const updateVisitor = (id: string, field: keyof Visitor, value: string) => {
    // If selecting a person from Team PMS
    if (field === 'fullName') {
      const member = teamPMS.find(m => m.name === value);
      if (member) {
        setCurrentPermit(prev => ({
          ...prev,
          visitors: (prev.visitors || []).map(v => v.id === id ? { ...v, fullName: value, nik: member.nik } : v)
        }));
        return;
      }
    }

    setCurrentPermit(prev => ({
      ...prev,
      visitors: (prev.visitors || []).map(v => v.id === id ? { ...v, [field]: value } : v)
    }));
  };

  const removeVisitor = (id: string) => {
    setCurrentPermit(prev => ({
      ...prev,
      visitors: (prev.visitors || []).filter(v => v.id !== id)
    }));
  };

  const handleEditClick = (permit: Permit) => {
    setCurrentPermit({
      id: permit.id,
      shipId: permit.shipId,
      purpose: permit.purpose,
      date: permit.date,
      picApproval: permit.picApproval,
      currentLocation: permit.currentLocation,
      status: permit.status,
      visitors: [...permit.visitors]
    });
    setIsEditMode(true);
    setIsModalOpen(true);
    setActiveMenu(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPermit.shipId || !currentPermit.picApproval) return;
    
    if (isEditMode) {
      updatePermit(currentPermit as Permit);
    } else {
      addPermit(currentPermit);
    }
    
    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (confirmDelete) {
      deletePermit(confirmDelete.id);
      setConfirmDelete(null);
    }
  };

  const handleFinalizeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPermitId || !selectedFile) return;

    const permitToUpdate = permits.find(p => p.id === selectedPermitId);
    if (!permitToUpdate) return;

    setUploading(true);
    try {
      const fileExt = selectedFile.name.split('.').pop();
      const fileNameStr = `${permitToUpdate.id}-${Date.now()}.${fileExt}`;
      const filePath = `permits/${fileNameStr}`;
      
      const publicUrl = await uploadFile('pdfs', filePath, selectedFile);
      
      if (!publicUrl) throw new Error('Failed to get public URL after upload');

      await updatePermit({
        ...permitToUpdate,
        status: 'Completed',
        pobOfficeFile: publicUrl
      });
      
      setIsFinalizeModalOpen(false);
      setSelectedPermitId('');
      setSelectedFile(null);
      setFileName('');
      setActiveTab('done');
    } catch (error: any) {
      console.error('Error finalizing permit:', error);
      alert(`Failed to finalize permit: ${error.message || 'Unknown error'}`);
    } finally {
      setUploading(false);
    }
  };

  const filteredPermits = useMemo(() => {
    const base = permits.filter(p => 
      activeTab === 'active' ? p.status !== 'Completed' : p.status === 'Completed'
    );
    return base.filter(p => 
      (p.permitNo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (vessels.find(v => v.id === p.shipId)?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [permits, searchTerm, vessels, activeTab]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredPermits.length / itemsPerPage);
  const paginatedPermits = filteredPermits.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="p-8">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <FileCheck className="text-blue-600" />
            Permit On Board (POB)
          </h2>
          <p className="text-gray-500 text-sm">Fleet security and boarding management.</p>
        </div>
        <div className="flex gap-3">
          {activeTab === 'active' ? (
            <button 
              onClick={() => { resetForm(); setIsModalOpen(true); }}
              className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all"
            >
              <Plus className="w-4 h-4" /> New Permit Request
            </button>
          ) : (
            <button 
              onClick={() => setIsFinalizeModalOpen(true)}
              className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-emerald-700 shadow-lg shadow-emerald-500/30 transition-all"
            >
              <Archive className="w-4 h-4" /> Finalize POB
            </button>
          )}
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl w-fit mb-8">
        <button
          onClick={() => { setActiveTab('active'); setCurrentPage(1); }}
          className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
            activeTab === 'active' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Active Permits
        </button>
        <button
          onClick={() => { setActiveTab('done'); setCurrentPage(1); }}
          className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
            activeTab === 'done' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          PoB (Done)
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm min-h-[500px]">
        <div className="p-5 border-b border-gray-100 bg-white flex items-center justify-between">
          <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-lg border border-gray-200 w-full max-w-md">
            <Search className="w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by Permit No or Vessel..." 
              className="text-sm focus:outline-none w-full text-gray-700 bg-white"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Show:</span>
            <select 
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/10"
            >
              <option value={20}>20 Records</option>
              <option value={50}>50 Records</option>
            </select>
          </div>
        </div>

        <div className="overflow-visible">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase font-bold tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Permit Info</th>
                <th className="px-6 py-4">Vessel Target</th>
                <th className="px-6 py-4">{activeTab === 'active' ? 'Manifest' : 'Document'}</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {paginatedPermits.map((permit) => (
                <tr key={permit.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                     <div className="flex flex-col">
                        <span className="font-bold text-blue-600">{permit.permitNo}</span>
                        <span className="text-[10px] text-gray-400 font-bold uppercase">{permit.date}</span>
                     </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span className="text-gray-800 font-bold uppercase">{vessels.find(v => v.id === permit.shipId)?.name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {activeTab === 'active' ? (
                      <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded-md font-black text-[10px] uppercase">
                        {(permit.visitors?.length || 0)} Persons
                      </span>
                    ) : (
                      permit.pobOfficeFile ? (
                        <a 
                          href={permit.pobOfficeFile} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 font-bold hover:underline flex items-center gap-1 text-[10px] uppercase tracking-widest"
                        >
                          Signed PDF <ChevronRight className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-gray-400 italic text-[10px]">No File</span>
                      )
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      permit.status === 'Completed' ? 'bg-green-100 text-green-700' :
                      permit.status === 'Approved' ? 'bg-blue-100 text-blue-700' :
                      permit.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {permit.status === 'Completed' ? 'Done' : permit.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right relative">
                    <button 
                      onClick={() => setActiveMenu(activeMenu === permit.id ? null : permit.id)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-900"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    
                    {activeMenu === permit.id && (
                      <div 
                        ref={menuRef} 
                        className="absolute right-6 top-12 w-48 bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.2)] border border-gray-100 z-[100] overflow-hidden py-1 animate-in zoom-in-95 duration-100 origin-top-right"
                      >
                        <Link to={`/permits/${permit.id}`} className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                           <Eye className="w-4 h-4" /> View Details
                        </Link>
                        {activeTab === 'active' && (
                          <button 
                            onClick={() => handleEditClick(permit)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          >
                             <Edit className="w-4 h-4" /> Edit Permit
                          </button>
                        )}
                        <div className="h-px bg-gray-100 my-1"></div>
                        <button 
                          onClick={() => { setConfirmDelete(permit); setActiveMenu(null); }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                        >
                           <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filteredPermits.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center opacity-30">
                       <FileCheck className="w-12 h-12 mb-2" />
                       <p className="text-sm font-bold italic">No permits found in records.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-6 border-t border-gray-100 flex items-center justify-between bg-gray-50/30">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Showing <span className="text-gray-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="text-gray-900">{Math.min(currentPage * itemsPerPage, filteredPermits.length)}</span> of <span className="text-gray-900">{filteredPermits.length}</span> permits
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

      {/* Main Permit Modal (New & Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white">
              <div>
                <h3 className="text-xl font-black text-gray-900 tracking-tight">{isEditMode ? 'Modify Permit' : 'Request Boarding Permit'}</h3>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">{isEditMode ? 'Update existing POB data' : 'Initialize a new security clearance'}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-900 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 bg-white custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Target Vessel</label>
                    <select 
                      className="w-full border border-gray-200 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none bg-gray-50"
                      value={currentPermit.shipId}
                      onChange={(e) => {
                        const shipId = e.target.value;
                        const assignedPIC = accounts.find(a => a.role === 'PIC' && (a.assignedShips || []).includes(shipId));
                        setCurrentPermit({ 
                          ...currentPermit, 
                          shipId,
                          picApproval: assignedPIC ? assignedPIC.name : ''
                        });
                      }}
                      required
                    >
                      <option value="">Select Ship</option>
                      {vessels.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Current Anchorage/Position</label>
                    <div className="relative">
                       <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                       <input 
                        type="text" 
                        className="w-full border border-gray-200 rounded-2xl p-4 pl-12 text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none bg-gray-50"
                        placeholder="e.g. Jakarta Anchorage, Batam Dock"
                        value={currentPermit.currentLocation}
                        onChange={(e) => setCurrentPermit({ ...currentPermit, currentLocation: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Approving PIC</label>
                      <input 
                        type="text"
                        className="w-full border border-gray-200 rounded-2xl p-4 text-sm font-bold bg-gray-100 focus:outline-none cursor-not-allowed text-gray-500"
                        value={currentPermit.picApproval}
                        readOnly
                        placeholder="Auto-filled from ship selection"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Boarding Date</label>
                      <input 
                        type="date" 
                        className="w-full border border-gray-200 rounded-2xl p-4 text-sm font-bold bg-gray-50"
                        value={currentPermit.date}
                        onChange={(e) => setCurrentPermit({ ...currentPermit, date: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Purpose & Description</label>
                    <textarea 
                      className="w-full border border-gray-200 rounded-2xl p-4 text-sm font-bold bg-gray-50 outline-none h-[230px] focus:bg-white transition-all"
                      placeholder="Detailed reason for ship boarding..."
                      value={currentPermit.purpose}
                      onChange={(e) => setCurrentPermit({ ...currentPermit, purpose: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-3xl border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest">Visitor Manifest</h4>
                  <button 
                    type="button"
                    onClick={addVisitor}
                    className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                  >
                    <UserPlus className="w-3 h-3" /> Add Person
                  </button>
                </div>

                <div className="space-y-4">
                  {(currentPermit.visitors || []).map((visitor, idx) => (
                    <div key={visitor.id} className="bg-white p-5 rounded-[24px] border border-gray-200 shadow-sm relative group hover:border-blue-400 transition-all">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-[9px] font-black text-gray-400 uppercase mb-2 px-1">Full Name</label>
                          <select 
                            className="w-full border border-gray-200 bg-white rounded-xl px-4 py-3 text-sm font-black text-gray-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm"
                            value={visitor.fullName}
                            onChange={(e) => updateVisitor(visitor.id, 'fullName', e.target.value)}
                            required
                          >
                            <option value="">Select Person</option>
                            {teamPMS.map(m => (
                              <option key={m.id} value={m.name}>{m.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex-1">
                            <label className="block text-[9px] font-black text-gray-400 uppercase mb-2 px-1">NIK / KTP Number</label>
                            <input 
                              type="text" 
                              className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm font-black text-gray-800 outline-none font-mono transition-all shadow-sm"
                              value={visitor.nik}
                              placeholder="Auto-populated"
                              readOnly
                              required
                            />
                          </div>
                          <button 
                            type="button" 
                            onClick={() => removeVisitor(visitor.id)}
                            className="mt-6 p-2 text-gray-400 hover:text-red-600 transition-colors bg-gray-50 rounded-lg"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {currentPermit.visitors.length === 0 && (
                    <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-3xl">
                       <p className="text-xs font-bold text-gray-400 italic">No visitors defined. Use "Add Person" to populate the manifest.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-8 py-3 text-sm font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-10 py-3 text-sm font-black text-white bg-blue-600 hover:bg-blue-700 rounded-2xl shadow-xl shadow-blue-500/20 transition-all uppercase tracking-widest"
                >
                  {isEditMode ? 'Sync Changes' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Finalize Modal */}
      {isFinalizeModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-gray-900 uppercase">Finalize POB</h3>
                <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Archive Completed Permit</p>
              </div>
              <button onClick={() => setIsFinalizeModalOpen(false)} className="text-gray-400 hover:text-gray-900"><X className="w-6 h-6" /></button>
            </div>
            
            <form onSubmit={handleFinalizeSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Select Permit</label>
                <select 
                  className="w-full border border-gray-200 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none bg-gray-50"
                  value={selectedPermitId}
                  onChange={(e) => setSelectedPermitId(e.target.value)}
                  required
                >
                  <option value="">Choose Permit No</option>
                  {permits.filter(p => p.status !== 'Completed').map(p => (
                    <option key={p.id} value={p.id}>{p.permitNo} - {p.purpose.substring(0, 20)}...</option>
                  ))}
                </select>
              </div>

              <div 
                onClick={() => document.getElementById('done-file')?.click()}
                className="border-4 border-dashed border-gray-100 rounded-[32px] p-10 text-center hover:border-emerald-400 hover:bg-emerald-50/50 transition-all cursor-pointer group"
              >
                <UploadCloud className="w-12 h-12 text-gray-200 mx-auto mb-4 group-hover:text-emerald-500 transition-colors" />
                <p className="text-xs font-black text-gray-600 uppercase tracking-widest">Upload Signed PDF</p>
                <input 
                  id="done-file"
                  type="file" 
                  className="hidden" 
                  accept=".pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setSelectedFile(file);
                      setFileName(file.name);
                    }
                  }}
                />
                {fileName && (
                   <div className="mt-6 p-3 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase rounded-xl border border-emerald-200 flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> {fileName}
                   </div>
                )}
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsFinalizeModalOpen(false)} className="flex-1 py-4 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-gray-800 transition-all">Cancel</button>
                <button 
                  type="submit" 
                  disabled={uploading || !selectedFile || !selectedPermitId}
                  className={`flex-[2] py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all ${
                    uploading || !selectedFile || !selectedPermitId ? 'bg-gray-400 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-500/20'
                  }`}
                >
                  {uploading ? 'Processing...' : 'Save & Finalize'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
           <div className="bg-white rounded-[40px] w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-10 text-center">
                 <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                    <AlertTriangle className="w-10 h-10" />
                 </div>
                 <h3 className="text-2xl font-black text-gray-900 uppercase mb-2">Security Override</h3>
                 <p className="text-xs text-gray-500 mb-10 font-bold uppercase tracking-wider leading-relaxed">
                    Confirm deletion of <span className="text-red-600">{confirmDelete.permitNo}</span>. This audit log will be permanently removed.
                 </p>
                 <div className="flex gap-4">
                    <button onClick={() => setConfirmDelete(null)} className="flex-1 py-4 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-gray-900">Cancel</button>
                    <button onClick={handleDelete} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-700 shadow-xl shadow-red-500/20 transition-all">Confirm Wipe</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Permits;
