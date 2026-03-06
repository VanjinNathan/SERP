import React, { useState } from 'react';
import { Shield, Lock, Mail, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  onBack?: () => void;
}

export default function Login({ onLogin, onBack }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        const user = await res.json();
        onLogin(user);
      } else {
        setError('Invalid email or password');
      }
    } catch (err) {
      setError('Connection failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#00d4ff]/5 rounded-full blur-[120px] pointer-events-none"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-[#00d4ff] rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(0,212,255,0.3)] mx-auto mb-6">
            <Shield className="text-black w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Command Center</h1>
          <p className="text-gray-400">Smart Emergency Response Platform</p>
        </div>

        <div className="bg-[#161b22] p-8 rounded-2xl border border-white/10 shadow-2xl relative">
          {onBack && (
            <button 
              onClick={onBack}
              className="absolute -top-12 left-0 text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
            >
              <ArrowLeft size={18} />
              Back to Home
            </button>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0a0e17] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-[#00d4ff] transition-colors"
                  placeholder="admin@city.gov"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0a0e17] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-[#00d4ff] transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#00d4ff] hover:bg-[#00b8e6] text-black font-bold py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Access Command Center'}
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5">
            <p className="text-xs text-center text-gray-500 mb-4 uppercase tracking-widest font-bold">Demo Credentials</p>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="bg-white/5 p-2 rounded border border-white/5">
                <p className="text-gray-400">Admin</p>
                <p className="text-white">admin@city.gov / admin123</p>
              </div>
              <div className="bg-white/5 p-2 rounded border border-white/5">
                <p className="text-gray-400">Fire Dept</p>
                <p className="text-white">fire@city.gov / fire123</p>
              </div>
              <div className="bg-white/5 p-2 rounded border border-white/5">
                <p className="text-gray-400">Ambulance</p>
                <p className="text-white">ambulance@city.gov / amb123</p>
              </div>
              <div className="bg-white/5 p-2 rounded border border-white/5">
                <p className="text-gray-400">Citizen</p>
                <p className="text-white">citizen@user.com / user123</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
