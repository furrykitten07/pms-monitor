
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ChevronLeft, User, Mail, Key, Calendar, ArrowRight, ShieldCheck, UserCog, Anchor, Edit2, Check } from 'lucide-react';
import { VesselCrew, Officer } from '../types';

const calculateRemaining = (signOff?: string) => {
  if (!signOff) return null;
  const today = new Date();
  const end = new Date(signOff);
  const diffTime = end.getTime() - today.getTime();
  if (diffTime < 0) return "Contract Expired";
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const months = Math.floor(diffDays / 30);
  const remainingDays = diffDays % 30;
  return `Sisa ${months} Bulan ${remainingDays} Hari`;
};

interface OfficerCardProps {
  role: string;
  officer: Officer;
  isManagement?: boolean;
  isEditing: boolean;
  editForm: Partial<Officer>;
  setEditForm: React.Dispatch<React.SetStateAction<Partial<Officer>>>;
  handleSave: (role: string) => void;
  handleEdit: (role: string, officer: Officer) => void;
}

const OfficerCard = ({ 
  role, 
  officer, 
  isManagement = false, 
  isEditing, 
  editForm, 
  setEditForm, 
  handleSave, 
  handleEdit 
}: OfficerCardProps) => {
  const hasTimeline = ['captain', 'chiefOfficer', 'chiefEngineer'].includes(role);

  return (
    <div className="bg-white rounded-[32px] border border-gray-200 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl hover:border-blue-200 transition-all">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
        <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest">{officer.role}</h4>
        <div className="flex gap-2">
          {!isManagement && (
            isEditing ? (
              <button onClick={() => handleSave(role)} className="p-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors shadow-lg shadow-green-500/20">
                <Check className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={() => handleEdit(role, officer)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-white rounded-xl transition-all">
                <Edit2 className="w-4 h-4" />
              </button>
            )
          )}
          <div className="w-10 h-10 rounded-2xl bg-white border border-gray-200 flex items-center justify-center shadow-sm">
            <User className="w-5 h-5 text-gray-400" />
          </div>
        </div>
      </div>
      <div className="p-6 space-y-5">
        <div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Officer Full Name</p>
          {isEditing ? (
            <input 
              type="text" 
              className="w-full border border-blue-100 bg-white rounded-xl px-4 py-3 text-sm font-black text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              value={editForm.name || ''}
              onChange={e => setEditForm({...editForm, name: e.target.value})}
            />
          ) : (
            <p className="text-base font-black text-gray-900">{officer.name}</p>
          )}
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <Mail className="w-5 h-5 text-blue-500" />
            <div className="overflow-hidden flex-1">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Contact Channel</p>
              {isEditing ? (
                <input 
                  type="email" 
                  className="w-full bg-white border border-gray-100 rounded-lg px-2 py-1 text-xs font-bold text-gray-600 focus:outline-none"
                  value={editForm.email || ''}
                  onChange={e => setEditForm({...editForm, email: e.target.value})}
                />
              ) : (
                <p className="text-xs font-bold text-gray-600 truncate">{officer.email}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <Key className="w-5 h-5 text-amber-500" />
            <div className="overflow-hidden flex-1">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Security Key</p>
              {isEditing ? (
                <input 
                  type="text" 
                  className="w-full bg-white border border-gray-100 rounded-lg px-2 py-1 text-xs font-mono font-bold text-gray-800 focus:outline-none"
                  value={editForm.password || ''}
                  onChange={e => setEditForm({...editForm, password: e.target.value})}
                />
              ) : (
                <p className="text-xs font-mono font-bold text-gray-800">{officer.password}</p>
              )}
            </div>
          </div>
        </div>

        {hasTimeline && (
          <div className="pt-6 border-t border-dashed border-gray-100">
             <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-black" /> Deployment Timeline
                </p>
                <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-tight ${calculateRemaining(officer.signOff)?.includes('Expired') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                  {calculateRemaining(officer.signOff)}
                </span>
             </div>
             <div className="flex items-center gap-4">
                <div className="flex-1">
                   <p className="text-[9px] text-gray-400 font-black uppercase mb-2">Sign-ON</p>
                   {isEditing ? (
                     <input 
                      type="date" 
                      className="text-[11px] font-bold border border-gray-100 bg-white rounded-lg p-2 w-full focus:outline-none focus:border-blue-400"
                      value={editForm.signOn || ''}
                      onChange={e => setEditForm({...editForm, signOn: e.target.value})}
                     />
                   ) : (
                     <p className="text-xs font-black text-gray-800">{officer.signOn}</p>
                   )}
                </div>
                <ArrowRight className="w-4 h-4 text-gray-300 mt-5" />
                <div className="flex-1">
                   <p className="text-[9px] text-gray-400 font-black uppercase mb-2">Sign-OFF</p>
                   {isEditing ? (
                     <input 
                      type="date" 
                      className="text-[11px] font-bold border border-gray-100 bg-white rounded-lg p-2 w-full focus:outline-none focus:border-blue-400"
                      value={editForm.signOff || ''}
                      onChange={e => setEditForm({...editForm, signOff: e.target.value})}
                     />
                   ) : (
                     <p className="text-xs font-black text-gray-800">{officer.signOff}</p>
                   )}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

const CrewDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vessels, crewData, updateVesselCrew, accounts } = useApp();
  
  const vessel = vessels.find(v => v.id === id);
  const crew = crewData.find(c => c.shipId === id);
  const si = accounts.find(a => a.role === 'Superintendent' && a.assignedShips.includes(id || ''));
  const pic = accounts.find(a => a.role === 'PIC' && a.assignedShips.includes(id || ''));

  const [editingRole, setEditingRole] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Officer>>({});

  if (!vessel || !crew) return <div className="p-8">Crew information not found.</div>;

  const handleEdit = (role: string, officer: Officer) => {
    setEditingRole(role);
    setEditForm(officer);
  };

  const handleSave = (role: string) => {
    updateVesselCrew(id!, role, editForm);
    setEditingRole(null);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 mb-8 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Crew Index
      </button>

      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-6">
           <div className="w-20 h-20 rounded-[32px] bg-slate-900 text-white flex items-center justify-center font-black text-3xl shadow-2xl shadow-slate-300 border-4 border-white">
             {vessel.name.charAt(0)}
           </div>
           <div>
             <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase">{vessel.name}</h1>
             <div className="flex items-center gap-3 mt-1">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Active Personnel Manifest</p>
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
             </div>
           </div>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-white px-6 py-4 rounded-[24px] border border-gray-200 flex items-center gap-4 shadow-sm hover:border-blue-400 transition-all">
             <ShieldCheck className="w-6 h-6 text-blue-600" />
             <div>
               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">SI Commander</p>
               <p className="text-sm font-black text-gray-900">{si?.name || 'NOT ASSIGNED'}</p>
             </div>
          </div>
          <div className="bg-white px-6 py-4 rounded-[24px] border border-gray-200 flex items-center gap-4 shadow-sm hover:border-purple-400 transition-all">
             <UserCog className="w-6 h-6 text-purple-600" />
             <div>
               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">PIC Assignee</p>
               <p className="text-sm font-black text-gray-900">{pic?.name || 'NOT ASSIGNED'}</p>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <OfficerCard 
          role="captain" 
          officer={crew.captain} 
          isEditing={editingRole === 'captain'}
          editForm={editForm}
          setEditForm={setEditForm}
          handleSave={handleSave}
          handleEdit={handleEdit}
        />
        <OfficerCard 
          role="chiefOfficer" 
          officer={crew.chiefOfficer} 
          isEditing={editingRole === 'chiefOfficer'}
          editForm={editForm}
          setEditForm={setEditForm}
          handleSave={handleSave}
          handleEdit={handleEdit}
        />
        <OfficerCard 
          role="chiefEngineer" 
          officer={crew.chiefEngineer} 
          isEditing={editingRole === 'chiefEngineer'}
          editForm={editForm}
          setEditForm={setEditForm}
          handleSave={handleSave}
          handleEdit={handleEdit}
        />
        
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
          <OfficerCard 
            role="superintendent" 
            officer={{ role: 'Superintendent', name: si?.name || 'N/A', email: si?.email || 'N/A', password: si?.password || 'N/A' }} 
            isManagement 
            isEditing={editingRole === 'superintendent'}
            editForm={editForm}
            setEditForm={setEditForm}
            handleSave={handleSave}
            handleEdit={handleEdit}
          />
          <OfficerCard 
            role="pic" 
            officer={{ role: 'PIC', name: pic?.name || 'N/A', email: pic?.email || 'N/A', password: pic?.password || 'N/A' }} 
            isManagement 
            isEditing={editingRole === 'pic'}
            editForm={editForm}
            setEditForm={setEditForm}
            handleSave={handleSave}
            handleEdit={handleEdit}
          />
        </div>
        
        <div className="bg-slate-900 rounded-[32px] p-8 text-white flex flex-col justify-between shadow-2xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600 blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity"></div>
           <div className="relative z-10">
              <Anchor className="w-12 h-12 mb-8 text-blue-500" />
              <h4 className="text-2xl font-black mb-3 leading-none tracking-tighter uppercase">Operational<br/>Integrity</h4>
              <p className="text-slate-400 text-xs font-bold leading-relaxed uppercase tracking-wider">
                All personnel changes are logged for insurance and regulatory compliance. Sign-off dates trigger auto-reminders to the assigned SI.
              </p>
           </div>
           <button className="w-full mt-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all relative z-10">
             Vessel Audit Log
           </button>
        </div>
      </div>
    </div>
  );
};

export default CrewDetail;
