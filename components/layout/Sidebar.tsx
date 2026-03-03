
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  LayoutDashboard, 
  Ship, 
  MonitorPlay,
  FileCheck, 
  CheckCircle,
  Users, 
  History, 
  Settings,
  Anchor,
  LogOut,
  Link as LinkIcon,
  FolderOpen,
  AlertTriangle
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const { logout } = useApp();
  const [showLogoutConfirm, setShowLogoutConfirm] = React.useState(false);

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Fleet Monitoring', icon: MonitorPlay, path: '/monitoring' },
    { name: 'Permit On Board', icon: FileCheck, path: '/permits' },
    { name: 'Crew', icon: Users, path: '/crew' },
    { name: 'Activity Log', icon: History, path: '/logs' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <div className="w-64 h-screen bg-slate-900 text-white flex flex-col fixed left-0 top-0 z-20 shadow-xl font-inter print:hidden">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="p-2 bg-blue-600 rounded-lg">
          <Anchor className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">BARUNA</h1>
          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Enterprise PMS</p>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-6 overflow-y-auto hide-scrollbar space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
              ${isActive 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'}
            `}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium text-sm">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-1">
        <NavLink
          to="/resources"
          className={({ isActive }) => `
            flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
            ${isActive 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800'}
          `}
        >
          <FolderOpen className="w-5 h-5" />
          <span className="font-medium text-sm">Resources</span>
        </NavLink>
        <button 
          onClick={() => setShowLogoutConfirm(true)}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all font-bold text-sm"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
          <div className="bg-white rounded-[40px] w-full max-w-sm shadow-2xl p-10 text-center animate-in zoom-in-95 duration-200 border-4 border-white">
            <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
              <AlertTriangle className="w-10 h-10" />
            </div>
            <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-3 leading-none tracking-tighter">Sign Out?</h4>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-10 leading-relaxed px-4">
              Are you sure you want to end your current session?
            </p>
            <div className="flex gap-4">
              <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-4 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-all">Cancel</button>
              <button onClick={logout} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-500/20 hover:bg-red-700 transition-all">Sign Out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
