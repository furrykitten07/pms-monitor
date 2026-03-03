
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Ship, 
  Users, 
  Clock, 
  AlertCircle, 
  History,
  ChevronRight,
  Anchor,
  Wrench,
  FileCheck,
  ChevronLeft,
  ShoppingCart
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { vessels, monitoringRecords, permits, crewData, logs, requestOrders } = useApp();

  // 1. Vessel Performance Table Data (From Latest Monitoring Record)
  const vesselStats = useMemo(() => {
    return vessels.map(v => {
      // Get the latest monitoring record for this vessel
      const latestRecord = [...monitoringRecords]
        .filter(r => r.shipId === v.id)
        .sort((a, b) => b.date.localeCompare(a.date))[0];

      const prevOngoing = latestRecord?.prevOngoing || 0;
      const prevDone = latestRecord?.prevDone || 0;
      const corrOngoing = latestRecord?.corrOngoing || 0;
      const corrDone = latestRecord?.corrDone || 0;
      const totalVolume = prevOngoing + prevDone + corrOngoing + corrDone;

      return {
        ...v,
        prevOngoing,
        prevDone,
        corrOngoing,
        corrDone,
        totalVolume
      };
    }).sort((a, b) => b.totalVolume - a.totalVolume);
  }, [vessels, monitoringRecords]);

  // 2. Expiring Crew Contracts
  const expiringCrew = useMemo(() => {
    const list: any[] = [];
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    crewData.forEach(c => {
      const vessel = vessels.find(v => v.id === c.shipId);
      ['captain', 'chiefOfficer', 'chiefEngineer'].forEach(role => {
        const officer = (c as any)[role];
        if (officer && officer.signOff) {
          const signOffDate = new Date(officer.signOff);
          if (signOffDate <= thirtyDaysFromNow) {
            list.push({
              vesselName: vessel?.name || 'Unknown',
              vesselId: vessel?.id,
              name: officer.name,
              role: officer.role,
              signOff: officer.signOff,
              isExpired: signOffDate < today
            });
          }
        }
      });
    });
    return list.sort((a, b) => new Date(a.signOff).getTime() - new Date(b.signOff).getTime());
  }, [crewData, vessels]);

  // 3. Pending POBs
  const pendingPermits = useMemo(() => {
    return permits.filter(p => p.status !== 'Completed');
  }, [permits]);

  // 4. Pending ROs
  const pendingROs = useMemo(() => {
    return requestOrders.filter(ro => ro.status !== 'Completed');
  }, [requestOrders]);

  // Pagination for Expiring Crew
  const [crewPage, setCrewPage] = useState(1);
  const crewPerPage = 5;
  const totalCrewPages = Math.ceil(expiringCrew.length / crewPerPage);
  const paginatedCrew = expiringCrew.slice((crewPage - 1) * crewPerPage, crewPage * crewPerPage);

  // Pagination for Recent Activity
  const [logPage, setLogPage] = useState(1);
  const logsPerPage = 5;
  const totalLogPages = Math.ceil(logs.length / logsPerPage);
  const paginatedLogs = logs.slice((logPage - 1) * logsPerPage, logPage * logsPerPage);

  // Pagination for Pending Permits
  const [permitPage, setPermitPage] = useState(1);
  const permitsPerPage = 4;
  const totalPermitPages = Math.ceil(pendingPermits.length / permitsPerPage);
  const paginatedPermits = pendingPermits.slice((permitPage - 1) * permitsPerPage, permitPage * permitsPerPage);

  // Pagination for Pending ROs
  const [roPage, setRoPage] = useState(1);
  const rosPerPage = 4;
  const totalRoPages = Math.ceil(pendingROs.length / rosPerPage);
  const paginatedROs = pendingROs.slice((roPage - 1) * rosPerPage, roPage * rosPerPage);

  return (
    <div className="p-6 bg-[#F8FAFC] min-h-full">
      <div className="max-w-7xl mx-auto space-y-6 text-left">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Command Center</h1>
            <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-[0.2em]">Operational Fleet Monitoring & Audit Dashboard</p>
          </div>
          <div className="flex gap-3">
            <div className="bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm text-right">
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Active Vessels</p>
              <p className="text-base font-black text-slate-900">{vessels.length}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column - Main Content */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* 1. Fleet Monitoring Volume */}
            <div className="bg-white rounded-[24px] border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <Ship className="w-3.5 h-3.5 text-blue-600" /> Fleet Monitoring Volume
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-white border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-2.5 text-[8px] font-black text-slate-400 uppercase tracking-widest">Vessel Name</th>
                      <th className="px-5 py-2.5 text-[8px] font-black text-slate-400 uppercase tracking-widest text-center">Prev. (OG/Done)</th>
                      <th className="px-5 py-2.5 text-[8px] font-black text-slate-400 uppercase tracking-widest text-center">Corr. (OG/Done)</th>
                      <th className="px-5 py-2.5 text-[8px] font-black text-slate-400 uppercase tracking-widest text-right">Total Vol.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {vesselStats.map(v => (
                      <tr key={v.id} className="hover:bg-slate-50/50 transition-colors group cursor-pointer" onClick={() => navigate(`/monitoring/${v.id}`)}>
                        <td className="px-5 py-2.5">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center text-[8px] font-black">
                              {v.name.charAt(0)}
                            </div>
                            <span className="text-[11px] font-black text-slate-800 group-hover:text-blue-600 transition-colors uppercase">{v.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-2.5 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1 py-0.5 rounded-md">{v.prevOngoing}</span>
                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded-md">{v.prevDone}</span>
                          </div>
                        </td>
                        <td className="px-5 py-2.5 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1 py-0.5 rounded-md">{v.corrOngoing}</span>
                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded-md">{v.corrDone}</span>
                          </div>
                        </td>
                        <td className="px-5 py-2.5 text-right">
                          <span className="text-[11px] font-black text-slate-900">{v.totalVolume}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 2. Recent Activity */}
              <div className="bg-white rounded-[24px] border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                <div className="px-5 py-3 border-b border-gray-100 bg-slate-50/50 flex items-center justify-between">
                  <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <History className="w-3.5 h-3.5 text-slate-600" /> Recent Activity
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button 
                      disabled={logPage === 1}
                      onClick={() => setLogPage(prev => prev - 1)}
                      className="p-1 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                    >
                      <ChevronLeft className="w-3 h-3" />
                    </button>
                    <span className="text-[8px] font-black text-slate-400">{logPage}/{totalLogPages || 1}</span>
                    <button 
                      disabled={logPage === totalLogPages || totalLogPages === 0}
                      onClick={() => setLogPage(prev => prev + 1)}
                      className="p-1 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                    >
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 divide-y divide-slate-50">
                  {paginatedLogs.map(log => (
                    <div key={log.id} className="p-3 hover:bg-slate-50 transition-colors flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                          <History className="w-3 h-3" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[8px] font-black text-slate-900 uppercase">{log.action}</span>
                            <span className="text-[7px] bg-blue-50 text-blue-600 px-1 py-0.5 rounded font-bold uppercase tracking-widest">{log.module}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium line-clamp-1">{log.details}</p>
                        </div>
                      </div>
                      <span className="text-[8px] font-bold text-slate-300 uppercase">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  ))}
                  {logs.length === 0 && (
                    <div className="py-8 text-center text-slate-400 italic text-[10px]">No activity recorded.</div>
                  )}
                </div>
              </div>

              {/* 3. Pending Permits */}
              <div className="bg-white rounded-[24px] border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                <div className="px-5 py-3 border-b border-gray-100 bg-slate-50/50 flex items-center justify-between">
                  <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <FileCheck className="w-3.5 h-3.5 text-purple-600" /> Pending Permits
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button 
                      disabled={permitPage === 1}
                      onClick={() => setPermitPage(prev => prev - 1)}
                      className="p-1 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                    >
                      <ChevronLeft className="w-3 h-3" />
                    </button>
                    <span className="text-[8px] font-black text-slate-400">{permitPage}/{totalPermitPages || 1}</span>
                    <button 
                      disabled={permitPage === totalPermitPages || totalPermitPages === 0}
                      onClick={() => setPermitPage(prev => prev + 1)}
                      className="p-1 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                    >
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 divide-y divide-slate-50">
                  {paginatedPermits.map(p => (
                    <div 
                      key={p.id} 
                      onClick={() => navigate(`/permits/${p.id}`)}
                      className="p-3 hover:bg-slate-50 transition-colors flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                          <Anchor className="w-3 h-3" />
                        </div>
                        <div>
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{p.permitNo}</p>
                          <p className="text-[10px] font-black text-slate-800 line-clamp-1 uppercase">{p.purpose}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-3 h-3 text-slate-300 group-hover:text-purple-600 transition-all" />
                    </div>
                  ))}
                  {pendingPermits.length === 0 && (
                    <div className="py-8 text-center text-slate-400 italic text-[10px]">All permits are finalized.</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Side Content */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* 4. Contract Expirations */}
            <div className="bg-white rounded-[24px] border border-gray-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-5 py-3 border-b border-gray-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-emerald-600" /> Crew Expirations
                </h3>
                <div className="flex items-center gap-1.5">
                  <button 
                    disabled={crewPage === 1}
                    onClick={() => setCrewPage(prev => prev - 1)}
                    className="p-1 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <span className="text-[8px] font-black text-slate-400">{crewPage}/{totalCrewPages || 1}</span>
                  <button 
                    disabled={crewPage === totalCrewPages || totalCrewPages === 0}
                    onClick={() => setCrewPage(prev => prev + 1)}
                    className="p-1 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="p-4 space-y-2.5">
                {paginatedCrew.map((c, i) => (
                  <div 
                    key={i} 
                    onClick={() => navigate(`/crew/${c.vesselId}`)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer group ${
                      c.isExpired ? 'bg-red-50 border-red-100 hover:border-red-400' : 'bg-white border-gray-200 hover:border-emerald-400'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1.5">
                      <div>
                        <p className="text-[10px] font-black text-slate-900 uppercase">{c.name}</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase">{c.role}</p>
                      </div>
                      <div className={`p-1 rounded-lg ${c.isExpired ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                        <Clock className="w-3 h-3" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-dashed border-gray-200">
                      <span className="text-[8px] font-black text-blue-600 uppercase">{c.vesselName}</span>
                      <span className={`text-[8px] font-black uppercase ${c.isExpired ? 'text-red-600' : 'text-emerald-600'}`}>
                        {c.isExpired ? 'EXPIRED' : `OFF: ${c.signOff}`}
                      </span>
                    </div>
                  </div>
                ))}
                {expiringCrew.length === 0 && (
                  <div className="py-8 text-center text-slate-400 italic text-[10px]">No upcoming expirations.</div>
                )}
              </div>
            </div>

            {/* 5. Pending Request Order */}
            <div className="bg-white rounded-[24px] border border-gray-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-5 py-3 border-b border-gray-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <ShoppingCart className="w-3.5 h-3.5 text-amber-600" /> Pending RO
                </h3>
                <div className="flex items-center gap-1.5">
                  <button 
                    disabled={roPage === 1}
                    onClick={() => setRoPage(prev => prev - 1)}
                    className="p-1 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <span className="text-[8px] font-black text-slate-400">{roPage}/{totalRoPages || 1}</span>
                  <button 
                    disabled={roPage === totalRoPages || totalRoPages === 0}
                    onClick={() => setRoPage(prev => prev + 1)}
                    className="p-1 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-all"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="p-4 space-y-2.5">
                {paginatedROs.map(ro => (
                  <div 
                    key={ro.id} 
                    onClick={() => navigate(`/monitoring/${ro.shipId}`)}
                    className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm hover:border-amber-400 transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Wrench className="w-3 h-3" />
                      </div>
                      <div>
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{ro.orderNo}</p>
                        <p className="text-[10px] font-black text-slate-800 line-clamp-1 uppercase">
                          {vessels.find(v => v.id === ro.shipId)?.name}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-3 h-3 text-slate-300 group-hover:text-amber-600 transition-all" />
                  </div>
                ))}
                {pendingROs.length === 0 && (
                  <div className="py-8 text-center text-slate-400 italic text-[10px]">No pending ROs.</div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
