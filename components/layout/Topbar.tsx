
import React from 'react';
import { useApp } from '../../context/AppContext';
import { Bell, Search, UserCircle } from 'lucide-react';

const Topbar: React.FC = () => {
  const { user } = useApp();

  return (
    <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex items-center gap-4">
        {/* Search removed as requested */}
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 pl-6 border-l border-gray-200">
          <div className="text-right">
            <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{user?.role}</p>
          </div>
          <div className="relative group">
            <UserCircle className="w-10 h-10 text-gray-300 cursor-pointer hover:text-blue-500 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topbar;
