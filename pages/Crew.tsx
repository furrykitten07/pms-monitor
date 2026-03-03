
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Users, Ship, ShieldCheck, UserCog, Search, ChevronRight } from 'lucide-react';

const Crew: React.FC = () => {
  const navigate = useNavigate();
  const { vessels, accounts } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'SI' | 'PIC'>('All');
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);

  const sis = accounts.filter(a => a.role === 'Superintendent');
  const pics = accounts.filter(a => a.role === 'PIC');

  const filteredVessels = vessels.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterType === 'SI' && selectedPerson) {
      const si = accounts.find(a => a.id === selectedPerson);
      return matchesSearch && (si?.assignedShips || []).includes(v.id);
    }
    
    if (filterType === 'PIC' && selectedPerson) {
      const pic = accounts.find(a => a.id === selectedPerson);
      return matchesSearch && (pic?.assignedShips || []).includes(v.id);
    }

    return matchesSearch;
  });

  return (
    <div className="p-8">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Users className="text-blue-600" /> Crew & Vessel Assignment
          </h2>
          <p className="text-gray-500 text-sm">Monitor SI and PIC assignments across the fleet.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Management Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Management Filters</h4>
            
            <div className="space-y-4">
              <div>
                <button 
                  onClick={() => { setFilterType('All'); setSelectedPerson(null); }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-all ${filterType === 'All' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  All Vessels
                  <Ship className="w-4 h-4 opacity-50" />
                </button>
              </div>

              <div className="pt-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Superintendents ({sis.length})</p>
                <div className="space-y-1">
                  {sis.map(si => (
                    <button 
                      key={si.id}
                      onClick={() => { setFilterType('SI'); setSelectedPerson(si.id); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all ${selectedPerson === si.id ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                      {si.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">PICs ({pics.length})</p>
                <div className="space-y-1">
                  {pics.map(pic => (
                    <button 
                      key={pic.id}
                      onClick={() => { setFilterType('PIC'); setSelectedPerson(pic.id); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all ${selectedPerson === pic.id ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                      {pic.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Vessel List */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center gap-4 bg-white px-5 py-3 rounded-2xl border border-gray-200 shadow-sm">
            <Search className="w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search vessel by name..." 
              className="bg-transparent text-sm w-full focus:outline-none font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredVessels.map(vessel => {
               const vSI = accounts.find(a => a.role === 'Superintendent' && (a.assignedShips || []).includes(vessel.id));
               const vPIC = accounts.find(a => a.role === 'PIC' && (a.assignedShips || []).includes(vessel.id));
               
               return (
                <div 
                  key={vessel.id}
                  onClick={() => navigate(`/crew/${vessel.id}`)}
                  className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all cursor-pointer group flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black group-hover:bg-blue-600 transition-colors">
                      {vessel.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{vessel.name}</h3>
                      <div className="flex flex-col gap-1 mt-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-blue-500" /> SI: {vSI?.name || 'Unassigned'}
                        </span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                          <UserCog className="w-3 h-3 text-purple-500" /> PIC: {vPIC?.name || 'Unassigned'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                </div>
               );
            })}
            {filteredVessels.length === 0 && (
              <div className="col-span-2 py-20 text-center text-gray-400 italic bg-white rounded-2xl border border-gray-100 border-dashed">
                No vessels matching the selected filters.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Crew;
