import React from 'react';
import { Shield, PlusCircle, LogIn, ArrowRight, Activity, ShieldCheck, Zap, Truck, Flame, ShieldAlert, Waves } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onReportClick: () => void;
  onLoginClick: () => void;
}

export default function LandingPage({ onReportClick, onLoginClick }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#0a0e17] text-white font-sans selection:bg-[#00d4ff]/30">
      {/* Navigation */}
      <nav className="h-20 border-b border-white/10 bg-[#161b22]/50 backdrop-blur-xl sticky top-0 z-50 px-6 lg:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#00d4ff] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(0,212,255,0.4)]">
            <Shield className="text-black w-6 h-6" />
          </div>
          <div>
            <h1 className="text-white font-bold tracking-tight leading-none">SERP</h1>
            <p className="text-[10px] text-[#00d4ff] uppercase tracking-widest font-bold mt-1">Smart Emergency</p>
          </div>
        </div>
        <button 
          onClick={onLoginClick}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-sm font-semibold"
        >
          <LogIn size={18} />
          Admin Login
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-6 overflow-hidden">
        {/* Background Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-[#00d4ff]/5 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
              Smart Emergency <br />
              <span className="text-[#00d4ff] drop-shadow-[0_0_15px_rgba(0,212,255,0.3)]">Response Platform</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              A centralized command center that helps citizens report emergencies instantly and connects them with the right response departments.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={onReportClick}
                className="w-full sm:w-auto px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(220,38,38,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <PlusCircle size={24} />
                REPORT INCIDENT
              </button>
              <button 
                onClick={onLoginClick}
                className="w-full sm:w-auto px-8 py-4 bg-[#161b22] border border-white/10 hover:bg-white/5 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <LogIn size={24} />
                ADMIN LOGIN
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-[#161b22]/30 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">How the Platform Works</h2>
            <div className="w-20 h-1 bg-[#00d4ff] mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Citizen Reports", desc: "Citizen submits an emergency report through the platform with location and details.", icon: Activity },
              { step: "02", title: "Admin Reviews", desc: "Central command reviews the incident and allocates it to relevant departments.", icon: ShieldCheck },
              { step: "03", title: "Rapid Response", desc: "Departments receive instant notifications and respond to the emergency immediately.", icon: Zap },
            ].map((item, i) => (
              <div key={i} className="bg-[#161b22] p-8 rounded-3xl border border-white/10 relative group hover:border-[#00d4ff]/30 transition-all">
                <div className="text-5xl font-black text-white/5 absolute top-4 right-6 group-hover:text-[#00d4ff]/10 transition-colors">{item.step}</div>
                <div className="w-14 h-14 bg-[#00d4ff]/10 rounded-2xl flex items-center justify-center text-[#00d4ff] mb-6">
                  <item.icon size={28} />
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Incident Types */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Emergency Categories</h2>
            <p className="text-gray-400">We coordinate responses for all major emergency types.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Road Accident", icon: Truck, color: "text-blue-400", desc: "Vehicle collisions, breakdowns, and traffic emergencies." },
              { title: "Fire Emergency", icon: Flame, color: "text-red-400", desc: "Structural fires, gas leaks, and industrial accidents." },
              { title: "Medical Emergency", icon: Activity, color: "text-emerald-400", desc: "Critical health issues, injuries, and ambulance requests." },
              { title: "Natural Disaster", icon: Waves, color: "text-indigo-400", desc: "Floods, earthquakes, and severe weather events." },
            ].map((item, i) => (
              <div key={i} className="bg-[#161b22] p-6 rounded-2xl border border-white/10 hover:bg-white/5 transition-all">
                <div className={`w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-4 ${item.color}`}>
                  <item.icon size={24} />
                </div>
                <h4 className="font-bold mb-2">{item.title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 opacity-50">
            <Shield size={20} />
            <span className="text-sm font-bold tracking-tight">SERP Smart Emergency Response Platform</span>
          </div>
          <p className="text-gray-500 text-sm">© 2026 Smart City Command Center. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
