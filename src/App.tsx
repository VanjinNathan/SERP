import React, { useState, useEffect, useCallback } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  Map as MapIcon, 
  BarChart3, 
  Settings, 
  LogOut, 
  PlusCircle, 
  Bell, 
  Menu, 
  X,
  Truck,
  Flame,
  UserCheck,
  Activity,
  ChevronRight,
  Info,
  Clock,
  MapPin,
  Phone,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Incident, Role, DepartmentType } from './types';
import { getSeverityColor, getStatusColor } from './utils';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import CitizenReport from './pages/CitizenReport';
import AdminDashboard from './pages/AdminDashboard';
import DepartmentDashboard from './pages/DepartmentDashboard';
import PoliceDepartmentDashboard from './pages/PoliceDepartmentDashboard';
import LiveMap from './pages/LiveMap';
import Analytics from './pages/Analytics';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [publicView, setPublicView] = useState<'landing' | 'report' | 'login'>('landing');
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState<string[]>([]);

  const fetchIncidents = useCallback(async () => {
    try {
      const url = user?.role === 'Department' 
        ? `/api/incidents?department=${user.department}` 
        : '/api/incidents';
      const res = await fetch(url);
      const data = await res.json();
      setIncidents(data);
    } catch (err) {
      console.error('Failed to fetch incidents', err);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchIncidents();
      
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}`);
      
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'NEW_INCIDENT') {
          setIncidents(prev => [data.payload, ...prev]);
          setNotifications(prev => [`New Incident: ${data.payload.type} at ${data.payload.location}`, ...prev]);
        } else if (data.type === 'INCIDENT_ALLOCATED') {
          fetchIncidents();
          if (user.role === 'Department' && data.payload.departments.includes(user.department)) {
            setNotifications(prev => [`New Assignment: ${data.payload.incident.type}`, ...prev]);
          }
        } else if (data.type === 'STATUS_UPDATED') {
          setIncidents(prev => prev.map(inc => inc.id === data.payload.id ? data.payload : inc));
        }
      };

      return () => ws.close();
    }
  }, [user, fetchIncidents]);

  // Public View Handling
  if (!user) {
    switch (publicView) {
      case 'report':
        return <CitizenReport onReported={fetchIncidents} onBack={() => setPublicView('landing')} />;
      case 'login':
        return <Login onLogin={setUser} onBack={() => setPublicView('landing')} />;
      default:
        return <LandingPage onReportClick={() => setPublicView('report')} onLoginClick={() => setPublicView('login')} />;
    }
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        if (user.role === 'Admin') return <AdminDashboard incidents={incidents} />;
        if (user.department === 'Police') return <PoliceDepartmentDashboard user={user} incidents={incidents} onUpdateStatus={fetchIncidents} />;
        return <DepartmentDashboard user={user} incidents={incidents} onUpdateStatus={fetchIncidents} />;
      case 'report':
        return <CitizenReport onReported={fetchIncidents} />;
      case 'map':
        return <LiveMap incidents={incidents} />;
      case 'analytics':
        return <Analytics />;
      case 'settings':
        return (
          <div className="p-8 text-white">
            <h1 className="text-3xl font-bold mb-6">Settings</h1>
            <div className="bg-[#161b22] p-6 rounded-xl border border-white/10">
              <p className="text-gray-400">System configuration and user preferences coming soon.</p>
            </div>
          </div>
        );
      default:
        return <AdminDashboard incidents={incidents} />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Shield, roles: ['Admin', 'Department'] },
    { id: 'report', label: 'Report Incident', icon: PlusCircle, roles: ['Admin', 'Citizen'] },
    { id: 'map', label: 'Live Map', icon: MapIcon, roles: ['Admin', 'Department', 'Citizen'] },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, roles: ['Admin'] },
    { id: 'settings', label: 'Settings', icon: Settings, roles: ['Admin', 'Department', 'Citizen'] },
  ];

  return (
    <div className="min-h-screen bg-[#0a0e17] flex overflow-hidden font-sans">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside 
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            className="w-72 bg-[#161b22] border-r border-white/10 flex flex-col z-50 fixed inset-y-0 lg:relative"
          >
            <div className="p-6 flex items-center gap-3 border-b border-white/10">
              <div className="w-10 h-10 bg-[#00d4ff] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(0,212,255,0.4)]">
                <Shield className="text-black w-6 h-6" />
              </div>
              <div>
                <h1 className="text-white font-bold tracking-tight leading-none">SERP</h1>
                <p className="text-[10px] text-[#00d4ff] uppercase tracking-widest font-bold mt-1">Smart Emergency</p>
              </div>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {navItems.filter(item => item.roles.includes(user.role)).map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id);
                    if (window.innerWidth < 1024) setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    currentPage === item.id 
                      ? 'bg-[#00d4ff]/10 text-[#00d4ff] border border-[#00d4ff]/20' 
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <item.icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="p-4 border-t border-white/10">
              <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00d4ff] to-blue-600 flex items-center justify-center text-white font-bold">
                  {user.email[0].toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="text-white text-sm font-medium truncate">{user.email}</p>
                  <p className="text-gray-500 text-xs">{user.role}{user.department ? ` - ${user.department}` : ''}</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setUser(null);
                  setPublicView('landing');
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-xl transition-colors"
              >
                <LogOut size={20} />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Header */}
        <header className="h-16 bg-[#161b22]/80 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-6 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 text-gray-400 hover:text-white lg:hidden"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-white font-semibold text-lg capitalize">{currentPage.replace('-', ' ')}</h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative group">
              <button className="p-2 text-gray-400 hover:text-white relative">
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[#161b22]"></span>
                )}
              </button>
              <div className="absolute right-0 mt-2 w-80 bg-[#1c2128] border border-white/10 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="p-4 border-b border-white/10 flex justify-between items-center">
                  <span className="text-white font-semibold">Notifications</span>
                  <button onClick={() => setNotifications([])} className="text-xs text-[#00d4ff] hover:underline">Clear all</button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 text-sm">No new notifications</div>
                  ) : (
                    notifications.map((note, i) => (
                      <div key={i} className="p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                        <p className="text-gray-300 text-sm">{note}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto bg-[#0a0e17]">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
