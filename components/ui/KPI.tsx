
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  trend?: string;
  isPositive?: boolean;
}

const KPICard: React.FC<KPICardProps> = ({ label, value, icon: Icon, color, trend, isPositive }) => {
  return (
    <div className="bg-white p-6 rounded-[32px] border border-gray-200 shadow-sm hover:shadow-xl hover:border-blue-500/30 transition-all group flex flex-col justify-between h-[160px]">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">{label}</p>
          <h3 className="text-3xl font-black text-gray-900 tracking-tighter group-hover:text-blue-600 transition-colors">{value}</h3>
        </div>
        <div className={`p-3 rounded-2xl ${color} bg-opacity-10 group-hover:bg-opacity-100 transition-all`}>
          <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')} group-hover:text-white transition-colors`} />
        </div>
      </div>
      
      {trend && (
        <div className="flex items-center gap-2 mt-auto">
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-tighter ${isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {isPositive ? '↑' : '↓'} {trend}
          </div>
          <span className="text-[8px] text-gray-300 font-black uppercase tracking-widest">Since last period</span>
        </div>
      )}
      
      {!trend && (
        <div className="flex items-center gap-2 mt-auto opacity-40">
           <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
           <span className="text-[8px] text-gray-300 font-black uppercase tracking-widest">Real-time sync</span>
        </div>
      )}
    </div>
  );
};

export default KPICard;
