
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Activity, 
  ShoppingCart, 
  ChevronRight, 
  MonitorPlay,
  CheckCircle2,
  Clock
} from 'lucide-react';

const MonitoringHub: React.FC = () => {
  const navigate = useNavigate();

  const options = [
    {
      id: 'taskjob',
      title: 'Taskjob Monitoring',
      subtitle: 'Daily PMS performance tracking',
      description: 'Input and monitor Preventive & Corrective task completion across the fleet.',
      icon: Activity,
      color: 'blue',
      path: '/monitoring/taskjobs'
    },
    {
      id: 'ro',
      title: 'Request Order Registry',
      subtitle: 'Technical procurement tracking',
      description: 'Manage Request Orders, link documentation, and monitor spare part procurement.',
      icon: ShoppingCart,
      color: 'emerald',
      path: '/monitoring/ros'
    }
  ];

  return (
    <div className="p-12 bg-slate-50 min-h-screen font-inter">
      <div className="max-w-6xl mx-auto">
        <div className="mb-16">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-500/20">
               <MonitorPlay className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase leading-none">Fleet Monitoring Hub</h2>
              <p className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-2">Operational Intelligence & Technical Control Center</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {options.map((opt) => (
            <div 
              key={opt.id}
              onClick={() => navigate(opt.path)}
              className="group relative bg-white rounded-[48px] border-2 border-transparent hover:border-blue-500 p-10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] hover:shadow-2xl hover:shadow-blue-500/10 transition-all cursor-pointer overflow-hidden flex flex-col justify-between min-h-[400px]"
            >
              {/* Background Glow */}
              <div className={`absolute -top-24 -right-24 w-64 h-64 bg-${opt.color}-500 blur-[100px] opacity-0 group-hover:opacity-10 transition-opacity duration-700`}></div>
              
              <div className="relative z-10">
                <div className={`w-20 h-20 bg-${opt.color}-50 text-${opt.color}-600 rounded-3xl flex items-center justify-center mb-10 border border-${opt.color}-100 group-hover:scale-110 transition-transform duration-500`}>
                  <opt.icon className="w-10 h-10" />
                </div>
                
                <p className={`text-[10px] font-black text-${opt.color}-600 uppercase tracking-[0.3em] mb-3`}>{opt.subtitle}</p>
                <h3 className="text-4xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-6 group-hover:text-blue-600 transition-colors">
                  {opt.title}
                </h3>
                <p className="text-gray-500 text-sm font-medium leading-relaxed max-w-[280px]">
                  {opt.description}
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-between pt-10 border-t border-gray-50 mt-10">
                 <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                       <CheckCircle2 className="w-4 h-4 text-green-500" />
                       <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Real-time</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <Clock className="w-4 h-4 text-blue-500" />
                       <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Historical</span>
                    </div>
                 </div>
                 <div className="w-14 h-14 bg-gray-900 text-white rounded-2xl flex items-center justify-center group-hover:bg-blue-600 transition-all">
                    <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                 </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Footer Info */}
        <div className="mt-20 text-center">
           <p className="text-[10px] text-gray-300 font-black uppercase tracking-[0.4em]">Baruna Maritime Integrated Operational System • v2.0</p>
        </div>
      </div>
    </div>
  );
};

export default MonitoringHub;
