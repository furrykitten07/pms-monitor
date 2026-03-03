
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Settings as SettingsIcon, 
  Ship, 
  Users, 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  X,
  Mail,
  Key,
  ShieldCheck,
  UserCog,
  UserPlus,
  User as UserIcon,
  AlertTriangle
} from 'lucide-react';
import { Vessel, Account, TeamPMS } from '../types';
import { 
  ChevronLeft, 
  ChevronRight,
  Search
} from 'lucide-react';

interface AccountEditorProps {
  acc: Account;
  vessels: Vessel[];
  updateAccount: (acc: Account) => void;
  onDelete: (id: string) => void;
}

const AccountEditor: React.FC<AccountEditorProps> = ({ acc, vessels, updateAccount, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(acc);

  const toggleShip = (shipId: string) => {
    const newList = (form.assignedShips || []).includes(shipId)
      ? form.assignedShips.filter(id => id !== shipId)
      : [...(form.assignedShips || []), shipId];
    setForm({ ...form, assignedShips: newList });
  };

  return (
    <div className="bg-white rounded-[32px] border border-gray-200 shadow-sm overflow-hidden flex flex-col h-full group hover:shadow-xl hover:border-blue-200 transition-all">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
        <div className="flex items-center gap-4">
           <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${acc.role === 'Superintendent' ? 'bg-blue-600 text-white' : acc.role === 'IT Analyst PMS' ? 'bg-emerald-600 text-white' : 'bg-purple-600 text-white'}`}>
             {acc.role === 'Superintendent' ? <ShieldCheck className="w-5 h-5" /> : acc.role === 'IT Analyst PMS' ? <ShieldCheck className="w-5 h-5" /> : <UserCog className="w-5 h-5" />}
           </div>
           <div>
             {isEditing ? (
               <input 
                  type="text" 
                  className="bg-white border border-blue-500 rounded-lg px-2 py-1 text-sm font-bold text-gray-900 focus:outline-none w-full"
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
               />
             ) : (
               <h4 className="text-sm font-black text-gray-900 uppercase tracking-tight">{acc.name}</h4>
             )}
             <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-0.5">{acc.role}</p>
           </div>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={() => isEditing ? (updateAccount(form), setIsEditing(false)) : setIsEditing(true)}
             className={`p-2 rounded-xl transition-all ${isEditing ? 'bg-green-500 text-white shadow-lg shadow-green-500/20' : 'text-gray-400 hover:text-blue-600 hover:bg-white'}`}
           >
             {isEditing ? <Save className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
           </button>
           {!isEditing && (
             <button 
               onClick={() => onDelete(acc.id)}
               className="p-2 text-gray-400 hover:text-red-600 hover:bg-white transition-all rounded-xl"
             >
               <Trash2 className="w-4 h-4" />
             </button>
           )}
        </div>
      </div>
      
      <div className="p-6 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
        <div className="space-y-4">
           <div>
             <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Institutional Email</label>
             <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                <Mail className="w-3.5 h-3.5 text-gray-400" />
                {isEditing ? (
                  <input type="email" className="bg-transparent text-xs font-bold w-full focus:outline-none" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                ) : (
                  <span className="text-xs font-bold text-gray-600">{acc.email}</span>
                )}
             </div>
           </div>
           <div>
             <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2 px-1">Security Key</label>
             <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                <Key className="w-3.5 h-3.5 text-gray-400" />
                {isEditing ? (
                  <input type="text" className="bg-transparent text-xs font-mono font-bold w-full focus:outline-none" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                ) : (
                  <span className="text-xs font-mono font-bold text-gray-800">{acc.password}</span>
                )}
             </div>
           </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-3 px-1">Assigned Fleet ({(form.assignedShips || []).length})</label>
          <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
             {vessels.map(v => (
               <button 
                key={v.id}
                disabled={!isEditing}
                onClick={() => toggleShip(v.id)}
                className={`text-[9px] px-3 py-2.5 rounded-xl border text-left truncate transition-all font-black uppercase tracking-tighter ${
                  (form.assignedShips || []).includes(v.id) 
                    ? 'bg-slate-900 border-slate-900 text-white shadow-md' 
                    : 'bg-white border-gray-100 text-gray-300 opacity-60'
                }`}
               >
                 {v.name}
               </button>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const Settings: React.FC = () => {
  const { vessels, addVessel, updateVessel, deleteVessel, accounts, addAccount, updateAccount, deleteAccount, teamPMS, addTeamPMS, updateTeamPMS, deleteTeamPMS } = useApp();
  const [activeTab, setActiveTab] = useState<'Vessels' | 'Accounts' | 'TeamPMS'>('Vessels');
  
  const [isVesselModalOpen, setIsVesselModalOpen] = useState(false);
  const [editingVessel, setEditingVessel] = useState<Vessel | null>(null);
  const [confirmDeleteAcc, setConfirmDeleteAcc] = useState<string | null>(null);
  
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<TeamPMS | null>(null);
  const [confirmDeleteVessel, setConfirmDeleteVessel] = useState<string | null>(null);
  const [confirmDeleteTeam, setConfirmDeleteTeam] = useState<string | null>(null);

  // Pagination States
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [vesselsPage, setVesselsPage] = useState(1);
  const [teamPage, setTeamPage] = useState(1);
  const [accountsPage, setAccountsPage] = useState(1);

  const [vesselForm, setVesselForm] = useState({
    name: '',
    type: '',
    imo_no: '',
    flag: '',
    status: 'Active' as Vessel['status']
  });

  const [accountForm, setAccountForm] = useState({
    name: '',
    role: 'PIC' as Account['role'],
    email: '',
    password: ''
  });

  const [teamForm, setTeamForm] = useState({
    name: '',
    nik: ''
  });

  const handleVesselSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVessel) {
      updateVessel({ ...vesselForm, id: editingVessel.id });
    } else {
      addVessel(vesselForm);
    }
    setIsVesselModalOpen(false);
    setEditingVessel(null);
    setVesselForm({ name: '', type: '', imo_no: '', flag: '', status: 'Active' });
  };

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addAccount(accountForm);
    setIsAccountModalOpen(false);
    setAccountForm({ name: '', role: 'PIC', email: '', password: '' });
  };

  const handleTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTeam) {
      updateTeamPMS({ ...teamForm, id: editingTeam.id });
    } else {
      addTeamPMS(teamForm);
    }
    setIsTeamModalOpen(false);
    setEditingTeam(null);
    setTeamForm({ name: '', nik: '' });
  };

  const handleDeleteAccountFinal = () => {
    if (confirmDeleteAcc) {
      deleteAccount(confirmDeleteAcc);
      setConfirmDeleteAcc(null);
    }
  };

  const handleDeleteVesselFinal = () => {
    if (confirmDeleteVessel) {
      deleteVessel(confirmDeleteVessel);
      setConfirmDeleteVessel(null);
    }
  };

  const handleDeleteTeamFinal = () => {
    if (confirmDeleteTeam) {
      deleteTeamPMS(confirmDeleteTeam);
      setConfirmDeleteTeam(null);
    }
  };

  const sortedAccounts = [...accounts].sort((a, b) => {
    if (a.role === 'IT Analyst PMS' && b.role !== 'IT Analyst PMS') return -1;
    if (a.role !== 'IT Analyst PMS' && b.role === 'IT Analyst PMS') return 1;
    if (a.role === 'Superintendent' && b.role !== 'Superintendent') return -1;
    if (a.role !== 'Superintendent' && b.role === 'Superintendent') return 1;
    return 0;
  });

  // Pagination Logic
  const paginatedVessels = itemsPerPage === -1 ? vessels : vessels.slice((vesselsPage - 1) * itemsPerPage, vesselsPage * itemsPerPage);
  const vesselsTotalPages = itemsPerPage === -1 ? 1 : Math.ceil(vessels.length / itemsPerPage);

  const paginatedTeam = itemsPerPage === -1 ? teamPMS : teamPMS.slice((teamPage - 1) * itemsPerPage, teamPage * itemsPerPage);
  const teamTotalPages = itemsPerPage === -1 ? 1 : Math.ceil(teamPMS.length / itemsPerPage);

  const paginatedAccounts = itemsPerPage === -1 ? sortedAccounts : sortedAccounts.slice((accountsPage - 1) * itemsPerPage, accountsPage * itemsPerPage);
  const accountsTotalPages = itemsPerPage === -1 ? 1 : Math.ceil(sortedAccounts.length / itemsPerPage);

  const Pagination = ({ current, total, onPageChange }: { current: number, total: number, onPageChange: (p: number) => void }) => {
    if (total <= 1) return null;
    return (
      <div className="flex items-center justify-between bg-white p-6 rounded-[32px] border border-gray-200 shadow-sm mt-6">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
          Page <span className="text-gray-900">{current}</span> of <span className="text-gray-900">{total}</span>
        </p>
        <div className="flex items-center gap-2">
          <button 
            disabled={current === 1}
            onClick={() => onPageChange(current - 1)}
            className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1">
            {[...Array(total)].map((_, i) => (
              <button
                key={i}
                onClick={() => onPageChange(i + 1)}
                className={`w-10 h-10 rounded-xl text-[10px] font-black transition-all ${
                  current === i + 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-gray-400 hover:bg-gray-50'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button 
            disabled={current === total}
            onClick={() => onPageChange(current + 1)}
            className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-30 transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-10 bg-slate-50 min-h-screen font-inter">
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: white; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
      
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase flex items-center gap-3 leading-none">
             <SettingsIcon className="text-blue-600 w-8 h-8" /> System Settings
           </h2>
           <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.3em] mt-2 ml-1">Fleet Infrastructure & Security Credentials</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
           <div className="flex gap-1 bg-slate-200/50 p-1 rounded-2xl">
             <button 
               onClick={() => setActiveTab('Vessels')}
               className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'Vessels' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
             >
               <Ship className="w-4 h-4 inline-block mr-2" /> Vessel Registry
             </button>
             <button 
               onClick={() => setActiveTab('TeamPMS')}
               className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'TeamPMS' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
             >
               <Users className="w-4 h-4 inline-block mr-2" /> Team PMS
             </button>
             <button 
               onClick={() => setActiveTab('Accounts')}
               className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'Accounts' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
             >
               <UserCog className="w-4 h-4 inline-block mr-2" /> Management Accounts
             </button>
           </div>
        </div>
      </div>

      <div className="flex justify-end mb-8">
         <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Show:</span>
            <select 
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setVesselsPage(1);
                setTeamPage(1);
                setAccountsPage(1);
              }}
              className="bg-transparent border-none text-[10px] font-black text-gray-900 uppercase tracking-widest focus:outline-none cursor-pointer"
            >
              <option value={20}>20 Records</option>
              <option value={50}>50 Records</option>
              <option value={-1}>All Show</option>
            </select>
         </div>
      </div>

      {activeTab === 'Vessels' ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* ... Vessel Identification Ledger ... */}
          <div className="flex justify-between items-center bg-white p-8 rounded-[32px] border border-gray-200 shadow-sm">
             <div>
                <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">Vessel Identification Ledger</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Official fleet asset database</p>
             </div>
             <button 
              onClick={() => { setEditingVessel(null); setIsVesselModalOpen(true); }}
              className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all"
             >
               <Plus className="w-4 h-4" /> Add Asset
             </button>
          </div>
          
          <div className="bg-white rounded-[40px] border border-gray-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-[9px] font-black uppercase text-gray-400 tracking-[0.2em] border-b border-gray-100">
                <tr>
                  <th className="px-10 py-5">Vessel Identification</th>
                  <th className="px-10 py-5">Status Badge</th>
                  <th className="px-10 py-5 text-right">Operational Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedVessels.map(v => (
                  <tr key={v.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-10 py-8">
                       <div className="flex items-center gap-4">
                          <div className="w-11 h-11 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black text-lg">{v.name.charAt(0)}</div>
                          <span className="font-black text-gray-900 uppercase tracking-tight">{v.name}</span>
                       </div>
                    </td>
                    <td className="px-10 py-8">
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase border ${v.status === 'Active' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="px-10 py-8 text-right">
                      <div className="flex justify-end gap-3">
                        <button onClick={() => { setEditingVessel(v); setVesselForm({ name: v.name, type: v.type, imo_no: v.imo_no || '', flag: v.flag || '', status: v.status }); setIsVesselModalOpen(true); }} className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"><Edit className="w-5 h-5" /></button>
                        <button onClick={() => setConfirmDeleteVessel(v.id)} className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"><Trash2 className="w-5 h-5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination current={vesselsPage} total={vesselsTotalPages} onPageChange={setVesselsPage} />
        </div>
      ) : activeTab === 'TeamPMS' ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex justify-between items-center bg-white p-8 rounded-[32px] border border-gray-200 shadow-sm">
             <div>
                <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">Team PMS Directory</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Official personnel database for visitor manifest</p>
             </div>
             <button 
              onClick={() => { setEditingTeam(null); setTeamForm({ name: '', nik: '' }); setIsTeamModalOpen(true); }}
              className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-emerald-700 shadow-lg shadow-emerald-500/30 transition-all"
             >
               <Plus className="w-4 h-4" /> Add Member
             </button>
          </div>
          
          <div className="bg-white rounded-[40px] border border-gray-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-[9px] font-black uppercase text-gray-400 tracking-[0.2em] border-b border-gray-100">
                <tr>
                  <th className="px-10 py-5">Full Name</th>
                  <th className="px-10 py-5">NIK / KTP Number</th>
                  <th className="px-10 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedTeam.map(m => (
                  <tr key={m.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-10 py-8">
                       <div className="flex items-center gap-4">
                          <div className="w-11 h-11 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center font-black text-lg">{m.name.charAt(0)}</div>
                          <span className="font-black text-gray-900 uppercase tracking-tight">{m.name}</span>
                       </div>
                    </td>
                    <td className="px-10 py-8">
                      <span className="font-mono text-xs font-bold text-gray-500">{m.nik}</span>
                    </td>
                    <td className="px-10 py-8 text-right">
                      <div className="flex justify-end gap-3">
                        <button onClick={() => { setEditingTeam(m); setTeamForm({ name: m.name, nik: m.nik }); setIsTeamModalOpen(true); }} className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"><Edit className="w-5 h-5" /></button>
                        <button onClick={() => setConfirmDeleteTeam(m.id)} className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"><Trash2 className="w-5 h-5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {teamPMS.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-10 py-20 text-center text-gray-300 font-bold uppercase italic tracking-widest">No team members registered</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination current={teamPage} total={teamTotalPages} onPageChange={setTeamPage} />
        </div>
      ) : (
        <div className="space-y-12 animate-in fade-in duration-300">
           <div className="flex justify-between items-center bg-white p-8 rounded-[32px] border border-gray-200 shadow-sm">
             <div>
                <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">Superintendent & PIC Directory</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Management credential override center</p>
             </div>
             <button 
              onClick={() => setIsAccountModalOpen(true)}
              className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/30"
             >
               <UserPlus className="w-4 h-4" /> New Account
             </button>
          </div>

          {/* Separated Sections */}
          {['Superintendent', 'PIC'].map(role => {
            const roleAccounts = paginatedAccounts.filter(acc => acc.role === role);
            if (roleAccounts.length === 0) return null;

            return (
              <div key={role} className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className={`w-1.5 h-8 rounded-full ${
                    role === 'IT Analyst PMS' ? 'bg-emerald-600' : 
                    role === 'Superintendent' ? 'bg-blue-600' : 
                    'bg-purple-600'
                  }`} />
                  <div>
                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter leading-none">{role} Accounts</h2>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Authorized {role} Personnel</p>
                  </div>
                  <div className="flex-1 h-px bg-slate-200 ml-2" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {roleAccounts.map(acc => (
                    <AccountEditor 
                      key={acc.id} 
                      acc={acc} 
                      vessels={vessels} 
                      updateAccount={updateAccount} 
                      onDelete={(id) => setConfirmDeleteAcc(id)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
          <Pagination current={accountsPage} total={accountsTotalPages} onPageChange={setAccountsPage} />
        </div>
      )}

      {/* MODALS REMAIN THE SAME BUT RE-APPLIED FOR CONTEXT */}
      {isVesselModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
           <div className="bg-white rounded-[40px] w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in duration-200 border-4 border-white">
              <div className="p-10 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                 <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter leading-none">{editingVessel ? 'Update Asset' : 'Register Asset'}</h3>
                 <button onClick={() => setIsVesselModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors"><X className="w-8 h-8" /></button>
              </div>
              <form onSubmit={handleVesselSubmit} className="p-10 space-y-6">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Official Hull Name</label>
                    <input type="text" className="w-full border-2 border-gray-100 rounded-2xl p-5 text-sm font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner uppercase" value={vesselForm.name} onChange={e => setVesselForm({...vesselForm, name: e.target.value})} required />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div>
                       <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Vessel Type</label>
                       <input type="text" className="w-full border-2 border-gray-100 rounded-2xl p-5 text-sm font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner uppercase" value={vesselForm.type} onChange={e => setVesselForm({...vesselForm, type: e.target.value})} required placeholder="e.g. Tug Boat" />
                   </div>
                   <div>
                       <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Operational State</label>
                       <select className="w-full border-2 border-gray-100 rounded-2xl p-5 text-sm font-black bg-gray-50 outline-none focus:bg-white cursor-pointer" value={vesselForm.status} onChange={e => setVesselForm({...vesselForm, status: e.target.value as any})}>
                         <option>Active</option>
                         <option>Under Maintenance</option>
                         <option>Standby</option>
                       </select>
                   </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div>
                       <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">IMO Number</label>
                       <input type="text" className="w-full border-2 border-gray-100 rounded-2xl p-5 text-sm font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner" value={vesselForm.imo_no} onChange={e => setVesselForm({...vesselForm, imo_no: e.target.value})} placeholder="Optional" />
                   </div>
                   <div>
                       <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Flag</label>
                       <input type="text" className="w-full border-2 border-gray-100 rounded-2xl p-5 text-sm font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner uppercase" value={vesselForm.flag} onChange={e => setVesselForm({...vesselForm, flag: e.target.value})} placeholder="Optional" />
                   </div>
                 </div>
                 <div className="flex gap-4 pt-6">
                    <button 
                      type="button" 
                      onClick={() => setIsVesselModalOpen(false)} 
                      className="px-8 py-3 text-sm font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-all"
                    >
                      Discard
                    </button>
                    <button 
                      type="submit" 
                      className="px-10 py-3 text-sm font-black text-white bg-blue-600 hover:bg-blue-700 rounded-2xl shadow-xl shadow-blue-500/20 transition-all uppercase tracking-widest"
                    >
                      {editingVessel ? 'Sync Updates' : 'Commit Registry'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {isTeamModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
           <div className="bg-white rounded-[40px] w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in duration-200 border-4 border-white">
              <div className="p-10 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                 <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter leading-none">{editingTeam ? 'Update Member' : 'Add Team Member'}</h3>
                 <button onClick={() => setIsTeamModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors"><X className="w-8 h-8" /></button>
              </div>
              <form onSubmit={handleTeamSubmit} className="p-10 space-y-6">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Full Name</label>
                    <input type="text" className="w-full border-2 border-gray-100 rounded-2xl p-5 text-sm font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner" value={teamForm.name} onChange={e => setTeamForm({...teamForm, name: e.target.value})} required />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">NIK / KTP Number</label>
                    <input type="text" className="w-full border-2 border-gray-100 rounded-2xl p-5 text-sm font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner" value={teamForm.nik} onChange={e => setTeamForm({...teamForm, nik: e.target.value})} required />
                 </div>
                 <div className="flex gap-4 pt-6">
                    <button 
                      type="button" 
                      onClick={() => setIsTeamModalOpen(false)} 
                      className="px-8 py-3 text-sm font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-all"
                    >
                      Discard
                    </button>
                    <button 
                      type="submit" 
                      className="px-10 py-3 text-sm font-black text-white bg-emerald-600 hover:bg-emerald-700 rounded-2xl shadow-xl shadow-emerald-500/20 transition-all uppercase tracking-widest"
                    >
                      {editingTeam ? 'Sync Updates' : 'Commit Member'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {isAccountModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
           <div className="bg-white rounded-[40px] w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in duration-200 border-4 border-white">
              <div className="p-10 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                 <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter leading-none">New Digital ID</h3>
                 <button onClick={() => setIsAccountModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors"><X className="w-8 h-8" /></button>
              </div>
              <form onSubmit={handleAccountSubmit} className="p-10 space-y-6">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">User Legal Name</label>
                    <input type="text" className="w-full border-2 border-gray-100 rounded-2xl p-5 text-sm font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner" value={accountForm.name} onChange={e => setAccountForm({...accountForm, name: e.target.value})} required />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Institutional Email</label>
                    <input type="email" className="w-full border-2 border-gray-100 rounded-2xl p-5 text-sm font-black bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition-all shadow-inner" value={accountForm.email} onChange={e => setAccountForm({...accountForm, email: e.target.value})} required placeholder="user@baruna.local" />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Role Command</label>
                      <select className="w-full border-2 border-gray-100 rounded-2xl p-5 text-xs font-black bg-gray-50 outline-none cursor-pointer" value={accountForm.role} onChange={e => setAccountForm({...accountForm, role: e.target.value as any})}>
                        <option value="PIC">PIC</option>
                        <option value="Superintendent">Superintendent</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Secret Key</label>
                      <input type="text" className="w-full border-2 border-gray-100 rounded-2xl p-5 text-xs font-black bg-gray-50 outline-none" value={accountForm.password} onChange={e => setAccountForm({...accountForm, password: e.target.value})} required placeholder="****" />
                    </div>
                 </div>
                 <div className="flex gap-4 pt-6">
                    <button 
                      type="button" 
                      onClick={() => setIsAccountModalOpen(false)} 
                      className="px-8 py-3 text-sm font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-all"
                    >
                      Discard
                    </button>
                    <button 
                      type="submit" 
                      className="px-10 py-3 text-sm font-black text-white bg-slate-900 hover:bg-slate-800 rounded-2xl shadow-xl shadow-slate-900/20 transition-all uppercase tracking-widest"
                    >
                      Deploy Credential
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {confirmDeleteAcc && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
           <div className="bg-white rounded-[40px] w-full max-w-sm shadow-2xl p-10 text-center animate-in zoom-in-95 duration-200 border-4 border-white">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                 <AlertTriangle className="w-10 h-10" />
              </div>
              <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-3 leading-none tracking-tighter">Wipe Credential?</h4>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-10 leading-relaxed px-4">
                 Deleting this account will remove all digital access for <span className="text-red-600 underline">
                    {accounts.find(a => a.id === confirmDeleteAcc)?.name}
                 </span>. This action is irreversible.
              </p>
              <div className="flex gap-4">
                 <button onClick={() => setConfirmDeleteAcc(null)} className="flex-1 py-4 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-all">Discard</button>
                 <button onClick={handleDeleteAccountFinal} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-500/20 hover:bg-red-700 transition-all">Confirm Wipe</button>
              </div>
           </div>
        </div>
      )}

      {confirmDeleteVessel && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
           <div className="bg-white rounded-[40px] w-full max-w-sm shadow-2xl p-10 text-center animate-in zoom-in-95 duration-200 border-4 border-white">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                 <AlertTriangle className="w-10 h-10" />
              </div>
              <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-3 leading-none tracking-tighter">Remove Vessel?</h4>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-10 leading-relaxed px-4">
                 Deleting <span className="text-red-600 underline">
                    {vessels.find(v => v.id === confirmDeleteVessel)?.name}
                 </span> will remove it from the registry. This action is irreversible.
              </p>
              <div className="flex gap-4">
                 <button onClick={() => setConfirmDeleteVessel(null)} className="flex-1 py-4 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-all">Discard</button>
                 <button onClick={handleDeleteVesselFinal} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-500/20 hover:bg-red-700 transition-all">Confirm Delete</button>
              </div>
           </div>
        </div>
      )}

      {confirmDeleteTeam && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
           <div className="bg-white rounded-[40px] w-full max-w-sm shadow-2xl p-10 text-center animate-in zoom-in-95 duration-200 border-4 border-white">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                 <AlertTriangle className="w-10 h-10" />
              </div>
              <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-3 leading-none tracking-tighter">Remove Member?</h4>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-10 leading-relaxed px-4">
                 Deleting <span className="text-red-600 underline">
                    {teamPMS.find(m => m.id === confirmDeleteTeam)?.name}
                 </span> will remove them from the directory. This action is irreversible.
              </p>
              <div className="flex gap-4">
                 <button onClick={() => setConfirmDeleteTeam(null)} className="flex-1 py-4 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-all">Discard</button>
                 <button onClick={handleDeleteTeamFinal} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-500/20 hover:bg-red-700 transition-all">Confirm Delete</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
