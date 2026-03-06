import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  MapPin, 
  Navigation, 
  MessageSquare,
  ChevronRight,
  Activity,
  ShieldAlert,
  UserCheck,
  Search
} from 'lucide-react';
import { motion } from 'motion/react';
import { User, Incident } from '../types';
import { getSeverityColor, getStatusColor } from '../utils';

interface PoliceDepartmentDashboardProps {
  user: User;
  incidents: Incident[];
  onUpdateStatus: () => void;
}

export default function PoliceDepartmentDashboard({ user, incidents, onUpdateStatus }: PoliceDepartmentDashboardProps) {
  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`/api/incidents/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        onUpdateStatus();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const stats = [
    { label: 'Active Cases', value: incidents.filter(i => i.status !== 'Resolved').length, icon: ShieldAlert, color: 'text-[#00d4ff]' },
    { label: 'In Progress', value: incidents.filter(i => i.status === 'In Progress').length, icon: Activity, color: 'text-purple-400' },
    { label: 'Pending Dispatch', value: incidents.filter(i => i.status === 'Assigned').length, icon: Clock, color: 'text-yellow-400' },
    { label: 'Resolved Today', value: incidents.filter(i => i.status === 'Resolved').length, icon: CheckCircle2, color: 'text-green-400' },
  ];

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <ShieldAlert className="text-[#00d4ff]" size={32} />
            Police Department Command
          </h1>
          <p className="text-gray-400 mt-1">Law enforcement and public safety operational dashboard.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <input 
              type="text" 
              placeholder="Search cases..." 
              className="bg-[#161b22] border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-[#00d4ff]/50 w-64"
            />
          </div>
          <span className="flex items-center gap-2 px-4 py-2 bg-[#00d4ff]/10 text-[#00d4ff] rounded-full text-sm font-bold border border-[#00d4ff]/20">
            <div className="w-2 h-2 bg-[#00d4ff] rounded-full animate-pulse"></div>
            PATROLS ACTIVE
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#161b22] p-6 rounded-2xl border border-white/10 flex items-center justify-between shadow-lg shadow-black/20"
          >
            <div>
              <p className="text-gray-500 text-sm font-medium mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </div>
            <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
              <stat.icon size={24} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Navigation className="text-[#00d4ff]" size={20} />
            Assigned Incidents
          </h3>
          <div className="flex gap-2">
            {['All', 'Pending', 'Active'].map((filter) => (
              <button key={filter} className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-gray-400 transition-colors">
                {filter}
              </button>
            ))}
          </div>
        </div>

        {incidents.length === 0 ? (
          <div className="bg-[#161b22] p-12 rounded-2xl border border-white/10 text-center">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserCheck className="text-gray-600" size={32} />
            </div>
            <h4 className="text-white font-bold">No Active Cases</h4>
            <p className="text-gray-500 text-sm">All sectors are clear. No incidents currently assigned to Police units.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {incidents.map((incident) => (
              <motion.div 
                key={incident.id}
                layout
                className="bg-[#161b22] rounded-2xl border border-white/10 overflow-hidden flex flex-col hover:border-[#00d4ff]/30 transition-all group shadow-xl"
              >
                <div className="p-6 flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${getSeverityColor(incident.severity)} shadow-[0_0_8px_rgba(255,255,255,0.2)]`}></div>
                      <h4 className="text-lg font-bold text-white group-hover:text-[#00d4ff] transition-colors">{incident.type}</h4>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(incident.status)}`}>
                      {incident.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                      <MapPin size={16} className="text-[#00d4ff]" />
                      <span className="truncate">{incident.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                      <Clock size={16} className="text-[#00d4ff]" />
                      <span>{new Date(incident.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>

                  {incident.instruction && (
                    <div className="bg-[#00d4ff]/5 p-4 rounded-xl border border-[#00d4ff]/10 mb-6">
                      <p className="text-[10px] text-[#00d4ff] uppercase font-bold mb-2 flex items-center gap-1">
                        <MessageSquare size={12} /> Command Instructions
                      </p>
                      <p className="text-gray-300 text-sm italic">"{incident.instruction}"</p>
                    </div>
                  )}

                  <p className="text-gray-400 text-sm mb-6 leading-relaxed">{incident.description}</p>
                </div>

                <div className="bg-white/5 p-4 flex items-center justify-between gap-4 border-t border-white/5">
                  <div className="flex gap-2">
                    {incident.status === 'Assigned' && (
                      <button 
                        onClick={() => updateStatus(incident.id, 'In Progress')}
                        className="bg-[#00d4ff] hover:bg-[#00b8e6] text-black px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 shadow-[0_0_15px_rgba(0,212,255,0.3)]"
                      >
                        <ShieldAlert size={14} />
                        Accept Case
                      </button>
                    )}
                    {incident.status === 'Assigned' && (
                       <button 
                       onClick={() => updateStatus(incident.id, 'In Progress')}
                       className="bg-white/5 hover:bg-white/10 text-gray-300 px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                     >
                       Mark In Progress
                     </button>
                    )}
                    {incident.status === 'In Progress' && (
                      <button 
                        onClick={() => updateStatus(incident.id, 'Resolved')}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2"
                      >
                        <CheckCircle2 size={14} />
                        Mark Resolved
                      </button>
                    )}
                  </div>
                  <button className="text-gray-500 hover:text-white text-xs font-bold flex items-center gap-1 transition-colors">
                    Case Details <ChevronRight size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
