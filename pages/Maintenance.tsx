
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Activity,
  Ship,
  ChevronRight,
  Search,
  LayoutGrid,
  List,
  Target
} from 'lucide-react';

const Maintenance: React.FC = () => {
  const { vessels, monitoringRecords } = useApp();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredVessels = vessels.filter(v => v.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="p-8 bg-[#F8FAFC] min-h-screen font-inter">
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase flex items-center gap-3">
            <Activity className="text-blue-600 w-8 h-8" /> Taskjob Monitoring
          </h2>
          <p className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1 ml-1">Daily Maintenance Task Performance Input</p>
        </div>

        <div className="flex items-center gap-4">
           <div className="bg-white border border-gray-200 rounded-xl px-4 py-2 flex items-center gap-3 shadow-sm">
              <Search className="w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Find vessel..." 
                className="text-xs font-bold outline-none w-48 text-gray-700" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           <div className="flex bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
              <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}>
                 <LayoutGrid className="w-4 h-4" />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}>
                 <List className="w-4 h-4" />
              </button>
           </div>
        </div>
      </div>

      <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-4"}>
        {filteredVessels.map((vessel) => {
          const latestRecord = monitoringRecords.find(r => r.shipId === vessel.id);
          const statusColor = vessel.status === 'Active' ? 'blue' : 'amber';

          if (viewMode === 'grid') {
            return (
              <div 
                key={vessel.id}
                onClick={() => navigate(`/maintenance/monitoring/${vessel.id}`)}
                className="bg-white rounded-[24px] border border-gray-200 p-6 hover:shadow-xl hover:border-blue-500 transition-all cursor-pointer group flex flex-col justify-between h-[240px]"
              >
                <div className="flex items-start justify-between">
                  <div className={`w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg group-hover:bg-blue-600 transition-all`}>
                    <Ship className="w-6 h-6" />
                  </div>
                  <div className="text-right">
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</p>
                    <span className="text-[10px] font-black text-gray-800 uppercase">{vessel.status}</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter group-hover:text-blue-600 transition-colors">{vessel.name}</h3>
                  <div className="mt-4 flex items-center gap-3">
                     <Target className="w-4 h-4 text-blue-500" />
                     <div>
                        <p className="text-[8px] font-black text-gray-400 uppercase">Last Record</p>
                        <p className="text-xs font-black text-gray-800">{latestRecord?.date || 'No Entries'}</p>
                     </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] font-black text-blue-600 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">
                  Open Task Deck <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            );
          }

          return (
            <div 
              key={vessel.id}
              onClick={() => navigate(`/maintenance/monitoring/${vessel.id}`)}
              className="bg-white rounded-2xl border border-gray-200 p-4 hover:shadow-md hover:border-blue-500 transition-all cursor-pointer group flex items-center justify-between"
            >
              <div className="flex items-center gap-6">
                <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center">
                  <Ship className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-gray-900 uppercase">{vessel.name}</h3>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{vessel.status}</p>
                </div>
              </div>
              <div className="flex items-center gap-8">
                 <div className="text-right">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Last Taskjob Input</p>
                    <p className="text-xs font-black text-gray-800">{latestRecord?.date || '-'}</p>
                 </div>
                 <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-600" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Maintenance;
