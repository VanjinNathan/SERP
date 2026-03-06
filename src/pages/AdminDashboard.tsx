import React, { useState } from 'react';
import { 
  AlertCircle, 
  Clock, 
  MapPin, 
  Activity, 
  CheckCircle2, 
  ArrowUpRight,
  Truck,
  Flame,
  ShieldAlert,
  Waves,
  Cpu,
  Eye,
  ChevronRight,
  Send,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Incident, DepartmentType } from '../types';
import { getSeverityColor, getStatusColor } from '../utils';
import { GoogleGenAI } from "@google/genai";
import Toast from '../components/Toast';

interface AdminDashboardProps {
  incidents: Incident[];
}

export default function AdminDashboard({ incidents }: AdminDashboardProps) {
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [allocationDepts, setAllocationDepts] = useState<DepartmentType[]>([]);
  const [instruction, setInstruction] = useState('');
  const [isAllocating, setIsAllocating] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [toast, setToast] = useState<{ show: boolean, message: string }>({ show: false, message: '' });

  const stats = [
    { label: 'Active Incidents', value: incidents.filter(i => i.status !== 'Resolved').length, icon: Activity, color: 'text-blue-400' },
    { label: 'Pending Review', value: incidents.filter(i => i.status === 'Pending').length, icon: Clock, color: 'text-yellow-400' },
    { label: 'Critical Cases', value: incidents.filter(i => i.severity === 'Critical').length, icon: AlertCircle, color: 'text-red-400' },
    { label: 'Resolved Today', value: incidents.filter(i => i.status === 'Resolved').length, icon: CheckCircle2, color: 'text-green-400' },
  ];

  const handleAiAnalyze = async () => {
    if (!selectedIncident) return;
    setIsAnalyzing(true);
    setAiAnalysis(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-exp",
        contents: `Analyze this emergency incident and provide a 2-sentence response recommendation:
        Type: ${selectedIncident.type}
        Location: ${selectedIncident.location}
        Description: ${selectedIncident.description}
        Injured: ${selectedIncident.injured_count}
        Severity: ${selectedIncident.severity}`,
      });
      setAiAnalysis(response.text || "Analysis unavailable.");
    } catch (err) {
      console.error(err);
      setAiAnalysis("AI analysis failed. Please use manual protocols.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAllocate = async () => {
    if (!selectedIncident || allocationDepts.length === 0) return;
    setIsAllocating(true);
    try {
      const res = await fetch('/api/allocate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incident_id: selectedIncident.id,
          departments: allocationDepts,
          instruction: instruction || aiAnalysis || ''
        }),
      });
      if (res.ok) {
        setToast({ 
          show: true, 
          message: `Incident successfully assigned to ${allocationDepts.join(', ')}.` 
        });
        setSelectedIncident(null);
        setAllocationDepts([]);
        setInstruction('');
        setAiAnalysis(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAllocating(false);
    }
  };

  const toggleDept = (dept: DepartmentType) => {
    setAllocationDepts(prev => 
      prev.includes(dept) ? prev.filter(d => d !== dept) : [...prev, dept]
    );
  };

  return (
    <div className="p-6 space-y-8">
      <Toast 
        isVisible={toast.show} 
        message={toast.message} 
        onClose={() => setToast({ ...toast, show: false })} 
      />
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#161b22] p-6 rounded-2xl border border-white/10 flex items-center justify-between"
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Live Feed */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Activity className="text-[#00d4ff]" size={20} />
              Live Incident Feed
            </h3>
            <span className="px-3 py-1 bg-[#00d4ff]/10 text-[#00d4ff] text-xs font-bold rounded-full animate-pulse">LIVE MONITORING</span>
          </div>

          <div className="space-y-4">
            {incidents.map((incident) => (
              <motion.div 
                key={incident.id}
                layoutId={`incident-${incident.id}`}
                onClick={() => {
                  setSelectedIncident(incident);
                  setAiAnalysis(null);
                }}
                className={`bg-[#161b22] p-5 rounded-2xl border transition-all cursor-pointer group ${
                  selectedIncident?.id === incident.id ? 'border-[#00d4ff] ring-1 ring-[#00d4ff]/50' : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${getSeverityColor(incident.severity)}`}></div>
                    <h4 className="text-white font-bold">{incident.type}</h4>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusColor(incident.status)}`}>
                      {incident.status.toUpperCase()}
                    </span>
                  </div>
                  <span className="text-gray-500 text-xs flex items-center gap-1">
                    <Clock size={12} /> {new Date(incident.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">{incident.description}</p>
                
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><MapPin size={14} /> {incident.location}</span>
                    <span className="flex items-center gap-1"><ShieldAlert size={14} /> {incident.severity}</span>
                  </div>
                  <button className="text-[#00d4ff] text-xs font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    ALLOCATE <ChevronRight size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Side Panels */}
        <div className="space-y-8">
          {/* Allocation Panel */}
          <AnimatePresence mode="wait">
            {selectedIncident ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-[#161b22] rounded-2xl border border-[#00d4ff]/30 overflow-hidden shadow-2xl sticky top-24"
              >
                <div className="bg-[#00d4ff]/10 p-4 border-b border-[#00d4ff]/20 flex items-center justify-between">
                  <h4 className="text-[#00d4ff] font-bold flex items-center gap-2">
                    <ArrowUpRight size={18} />
                    Incident Allocation
                  </h4>
                  <button onClick={() => setSelectedIncident(null)} className="text-gray-500 hover:text-white"><CheckCircle2 size={18} /></button>
                </div>
                
                <div className="p-6 space-y-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold mb-2">Selected Incident</p>
                      <p className="text-white font-bold">{selectedIncident.type}</p>
                      <p className="text-gray-400 text-xs mt-1">{selectedIncident.location}</p>
                    </div>
                    <button 
                      onClick={handleAiAnalyze}
                      disabled={isAnalyzing}
                      className="p-2 bg-purple-500/10 text-purple-400 rounded-lg hover:bg-purple-500/20 transition-colors"
                      title="AI Analysis"
                    >
                      <Sparkles size={18} className={isAnalyzing ? 'animate-spin' : ''} />
                    </button>
                  </div>

                  {aiAnalysis && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="bg-purple-500/5 border border-purple-500/20 p-3 rounded-xl"
                    >
                      <p className="text-[10px] text-purple-400 font-bold uppercase mb-1 flex items-center gap-1">
                        <Sparkles size={10} /> AI Recommendation
                      </p>
                      <p className="text-gray-300 text-xs leading-relaxed">{aiAnalysis}</p>
                    </motion.div>
                  )}

                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold mb-3">Assign Departments</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'Ambulance', icon: Truck, color: 'text-blue-400' },
                        { id: 'Fire', icon: Flame, color: 'text-red-400' },
                        { id: 'Police', icon: ShieldAlert, color: 'text-indigo-400' },
                        { id: 'Disaster', icon: Waves, color: 'text-emerald-400' }
                      ].map((dept) => (
                        <button
                          key={dept.id}
                          onClick={() => toggleDept(dept.id as DepartmentType)}
                          className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                            allocationDepts.includes(dept.id as DepartmentType)
                              ? 'bg-white/10 border-[#00d4ff] text-white'
                              : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/20'
                          }`}
                        >
                          <dept.icon size={16} className={dept.color} />
                          <span className="text-xs font-bold">{dept.id}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold mb-2">Instruction Message</p>
                    <textarea 
                      value={instruction}
                      onChange={(e) => setInstruction(e.target.value)}
                      className="w-full bg-[#0a0e17] border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-[#00d4ff] resize-none"
                      rows={3}
                      placeholder="Add specific instructions for units..."
                    />
                  </div>

                  <button 
                    onClick={handleAllocate}
                    disabled={isAllocating || allocationDepts.length === 0}
                    className="w-full bg-[#00d4ff] hover:bg-[#00b8e6] text-black font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Send size={18} />
                    {isAllocating ? 'Allocating...' : 'CONFIRM ALLOCATION'}
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="bg-[#161b22] p-8 rounded-2xl border border-white/10 text-center space-y-4">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                  <Activity className="text-gray-600" size={32} />
                </div>
                <h4 className="text-white font-bold">No Incident Selected</h4>
                <p className="text-gray-500 text-sm">Select an incident from the live feed to begin allocation to departments.</p>
              </div>
            )}
          </AnimatePresence>

          {/* Future Features Simulation */}
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-[#161b22] to-[#0a0e17] p-6 rounded-2xl border border-white/10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2">
                <span className="text-[8px] font-bold bg-[#00d4ff]/20 text-[#00d4ff] px-2 py-0.5 rounded-full">BETA</span>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                  <Cpu size={20} />
                </div>
                <h5 className="text-white font-bold text-sm">AI CCTV Detection</h5>
              </div>
              <p className="text-gray-500 text-xs mb-4">Computer vision models detecting vehicle collisions and fire smoke in real-time.</p>
              <div className="h-24 bg-black/40 rounded-xl flex items-center justify-center border border-white/5 group-hover:border-[#00d4ff]/30 transition-colors">
                <div className="text-center">
                  <Eye className="text-gray-700 mx-auto mb-2" size={24} />
                  <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">System Offline</span>
                </div>
              </div>
            </div>

            <div className="bg-[#161b22] p-6 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                  <Activity size={20} />
                </div>
                <h5 className="text-white font-bold text-sm">IoT Sensor Network</h5>
              </div>
              <p className="text-gray-500 text-xs">Integration with smart city smoke and flood sensors coming soon.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
