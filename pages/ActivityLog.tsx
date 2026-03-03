
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { History, Shield, Clock, User, ChevronLeft, ChevronRight } from 'lucide-react';

const ActivityLog: React.FC = () => {
  const { logs } = useApp();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  const totalPages = Math.ceil(logs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = logs.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
          <Shield className="text-blue-600" /> System Activity Log
        </h2>
        <p className="text-gray-500 text-sm">Review operational audit trail and security logs.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Recent Activity</span>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-gray-400 uppercase">Show:</span>
              <select 
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="text-xs font-bold text-gray-600 bg-white border border-gray-200 rounded px-2 py-1 outline-none"
              >
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {paginatedLogs.map((log) => (
            <div key={log.id} className="p-6 flex items-start gap-4 hover:bg-gray-50 transition-colors">
              <div className={`p-2 rounded-lg ${
                log.module === 'Auth' ? 'bg-amber-100 text-amber-600' :
                log.module === 'Permit On Board' ? 'bg-blue-100 text-blue-600' :
                'bg-green-100 text-green-600'
              }`}>
                <History className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-gray-800">{log.action}</span>
                  <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">{log.module}</span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{log.details}</p>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {new Date(log.timestamp).toLocaleString()}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <User className="w-3 h-3" /> {log.user}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {logs.length === 0 && (
             <div className="p-12 text-center text-gray-400 italic">No activity recorded yet.</div>
          )}
        </div>

        {logs.length > 0 && (
          <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Showing {startIndex + 1} - {Math.min(startIndex + itemsPerPage, logs.length)} of {logs.length}
            </p>
            <div className="flex gap-2">
              <button 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
                className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 disabled:opacity-30 hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => prev + 1)}
                className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 disabled:opacity-30 hover:bg-gray-50 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLog;
