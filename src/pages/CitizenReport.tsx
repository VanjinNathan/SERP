import React, { useState, useEffect } from 'react';
import { MapPin, AlertCircle, Users, Send, CheckCircle, Navigation, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface CitizenReportProps {
  onReported: () => void;
  onBack?: () => void;
}

export default function CitizenReport({ onReported, onBack }: CitizenReportProps) {
  const [formData, setFormData] = useState({
    type: 'Road Accident',
    location: '',
    lat: 13.0827,
    lng: 80.2707,
    description: '',
    injured_count: 0,
    severity: 'Medium',
    contact: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Simulate Geolocation
    const simulateGeo = () => {
      const locations = [
        { name: 'Anna Nagar, Chennai', lat: 13.0850, lng: 80.2101 },
        { name: 'T Nagar, Chennai', lat: 13.0324, lng: 80.2337 },
        { name: 'Adyar, Chennai', lat: 13.0012, lng: 80.2565 },
        { name: 'Guindy, Chennai', lat: 13.0067, lng: 80.2206 }
      ];
      const randomLoc = locations[Math.floor(Math.random() * locations.length)];
      setFormData(prev => ({ 
        ...prev, 
        location: randomLoc.name,
        lat: randomLoc.lat,
        lng: randomLoc.lng
      }));
    };
    simulateGeo();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, reporter_type: 'Citizen' }),
      });
      if (res.ok) {
        setSuccess(true);
        onReported();
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-screen bg-[#0a0e17] text-center">
        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="text-green-500 w-12 h-12" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">Report Submitted Successfully</h2>
        <p className="text-gray-400 max-w-md mb-8">
          Your emergency report has been sent to the central command center. Help is on the way. Please stay safe and keep your phone accessible.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button 
            onClick={() => setSuccess(false)}
            className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-xl transition-colors"
          >
            Submit Another Report
          </button>
          {onBack && (
            <button 
              onClick={onBack}
              className="bg-[#00d4ff] text-black font-bold px-8 py-3 rounded-xl transition-colors"
            >
              Back to Home
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e17] p-6 lg:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            {onBack && (
              <button 
                onClick={onBack}
                className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
              >
                <ArrowLeft size={20} />
                Back to Home
              </button>
            )}
            <h1 className="text-3xl font-bold text-white mb-2">Emergency Incident Report</h1>
            <p className="text-gray-400">Provide accurate details to help our response teams reach you faster.</p>
          </div>
        </div>

        <div className="bg-[#161b22] rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
          <div className="bg-red-500/10 border-b border-red-500/20 p-4 flex items-center gap-3">
            <AlertCircle className="text-red-500" size={20} />
            <span className="text-red-500 font-semibold text-sm">Emergency Hotline: 108 / 101 / 100</span>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Incident Type</label>
                  <select 
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full bg-[#0a0e17] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00d4ff]"
                  >
                    <option>Road Accident</option>
                    <option>Fire Emergency</option>
                    <option>Medical Emergency</option>
                    <option>Natural Disaster</option>
                    <option>Public Safety</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                    <input
                      type="text"
                      required
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="w-full bg-[#0a0e17] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-[#00d4ff]"
                      placeholder="Enter location or address"
                    />
                  </div>
                  <button 
                    type="button"
                    className="mt-2 text-xs text-[#00d4ff] flex items-center gap-1 hover:underline"
                    onClick={() => {
                      setFormData(prev => ({...prev, location: 'Current Location Detected: Anna Nagar'}));
                    }}
                  >
                    <Navigation size={12} /> Use current location
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Severity Level</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['Low', 'Medium', 'High', 'Critical'].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setFormData({...formData, severity: level as any})}
                        className={`py-2 rounded-lg text-xs font-bold border transition-all ${
                          formData.severity === level 
                            ? 'bg-[#00d4ff] text-black border-[#00d4ff]' 
                            : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/20'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Injured People Count</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                    <input
                      type="number"
                      min="0"
                      value={formData.injured_count}
                      onChange={(e) => setFormData({...formData, injured_count: parseInt(e.target.value)})}
                      className="w-full bg-[#0a0e17] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-[#00d4ff]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full bg-[#0a0e17] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00d4ff] resize-none"
                    placeholder="Describe the situation in detail..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Contact Number (Optional)</label>
                  <input
                    type="tel"
                    value={formData.contact}
                    onChange={(e) => setFormData({...formData, contact: e.target.value})}
                    className="w-full bg-[#0a0e17] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#00d4ff]"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/5">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(220,38,38,0.3)] disabled:opacity-50"
              >
                <Send size={20} />
                {loading ? 'Submitting Report...' : 'SUBMIT EMERGENCY REPORT'}
              </button>
              <p className="text-center text-gray-500 text-xs mt-4">
                By submitting, you confirm that this is a genuine emergency. False reporting is a punishable offense.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
