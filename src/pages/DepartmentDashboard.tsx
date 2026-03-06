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
  Truck,
  Flame,
  ShieldAlert,
  Waves
} from 'lucide-react';
import { motion } from 'motion/react';
import { User, Incident } from '../types';
import { getSeverityColor, getStatusColor } from '../utils';

interface DepartmentDashboardProps {
  user: User;
  incidents: Incident[];
  onUpdateStatus: () => void;
}

export default function DepartmentDashboard({ user, incidents, onUpdateStatus }: DepartmentDashboardProps) {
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

  const getDeptIcon = () => {
    switch (user.department) {
      case 'Ambulance': return Truck;
      case 'Fire': return Flame;
      case 'Police': return ShieldAlert;
      case 'Disaster': return Waves;
      default: return Activity;
    }
  };

  const DeptIcon = getDeptIcon();

  const stats = [
    { label: 'Assigned to Us', value: incidents.length, icon: DeptIcon, color: 'text-blue-400' },
    { label: 'In Progress', value: incidents.filter(i => i.status === 'In Progress').length, icon: Activity, color: 'text-purple-400' },
    { label: 'Pending Action', value: incidents.filter(i => i.status === 'Assigned').length, icon: Clock, color: 'text-yellow-400' },
    { label: 'Resolved', value: incidents.filter(i => i.status === 'Resolved').length, icon: CheckCircle2, color: 'text-green-400' },
  ];

  return (
    <div className="p-6 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <DeptIcon className="text-[#00d4ff]" size={32} />
            {user.department} Command
          </h1>
          <p className="text-gray-400 mt-1">Operational dashboard for {user.department} response units.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-500 rounded-full text-sm font-bold border border-green-500/20">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            UNITS READY
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-[#161b22] p-6 rounded-2xl border border-white/10 flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </div>
            <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
              <stat.icon size={24} />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Navigation className="text-[#00d4ff]" size={20} />
          Active Assignments
        </h3>

        {incidents.length === 0 ? (
          <div className="bg-[#161b22] p-12 rounded-2xl border border-white/10 text-center">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="text-gray-600" size={32} />
            </div>
            <h4 className="text-white font-bold">No Active Assignments</h4>
            <p className="text-gray-500 text-sm">All clear. No incidents currently assigned to your department.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {incidents.map((incident) => (
              <motion.div 
                key={incident.id}
                layout
                className="bg-[#161b22] rounded-2xl border border-white/10 overflow-hidden flex flex-col"
              >
                <div className="p-6 flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${getSeverityColor(incident.severity)}`}></div>
                      <h4 className="text-lg font-bold text-white">{incident.type}</h4>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(incident.status)}`}>
                      {incident.status}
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
                    <div className="bg-[#0a0e17] p-4 rounded-xl border border-white/5 mb-6">
                      <p className="text-xs text-gray-500 uppercase font-bold mb-2 flex items-center gap-1">
                        <MessageSquare size={12} /> Dispatch Instructions
                      </p>
                      <p className="text-gray-300 text-sm italic">"{incident.instruction}"</p>
                    </div>
                  )}

                  <p className="text-gray-400 text-sm mb-6">{incident.description}</p>
                </div>

                <div className="bg-white/5 p-4 flex items-center justify-between gap-4">
                  <div className="flex gap-2">
                    {incident.status === 'Assigned' && (
                      <button 
                        onClick={() => updateStatus(incident.id, 'In Progress')}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                      >
                        Accept & Start
                      </button>
                    )}
                    {incident.status === 'In Progress' && (
                      <button 
                        onClick={() => updateStatus(incident.id, 'Resolved')}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                  <button className="text-gray-400 hover:text-white text-sm font-bold flex items-center gap-1">
                    View Details <ChevronRight size={16} />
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
