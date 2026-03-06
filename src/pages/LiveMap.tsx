import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Incident } from '../types';
import { getSeverityColor, getStatusColor } from '../utils';
import { MapPin, AlertCircle, Clock, Activity } from 'lucide-react';

// Fix for default marker icons in Leaflet
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface LiveMapProps {
  incidents: Incident[];
}

export default function LiveMap({ incidents }: LiveMapProps) {
  const center: [number, number] = [13.0827, 80.2707]; // Chennai Center

  const getMarkerIcon = (severity: string) => {
    let color = '#3b82f6';
    if (severity === 'Critical') color = '#ef4444';
    if (severity === 'High') color = '#f97316';
    if (severity === 'Medium') color = '#eab308';
    if (severity === 'Low') color = '#22c55e';

    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${color}"></div>`,
      iconSize: [12, 12],
      iconAnchor: [6, 6]
    });
  };

  return (
    <div className="h-full w-full relative">
      <MapContainer 
        center={center} 
        zoom={12} 
        className="h-full w-full z-0"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {incidents.map((incident) => (
          <Marker 
            key={incident.id} 
            position={[incident.lat, incident.lng]}
            icon={getMarkerIcon(incident.severity)}
          >
            <Popup className="dark-popup">
              <div className="p-2 min-w-[200px]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-bold text-sm">{incident.type}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${getStatusColor(incident.status)}`}>
                    {incident.status}
                  </span>
                </div>
                <p className="text-gray-400 text-xs mb-3">{incident.description}</p>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px] text-gray-500">
                    <MapPin size={10} /> {incident.location}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-gray-500">
                    <Clock size={10} /> {new Date(incident.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map Overlay Controls */}
      <div className="absolute top-6 left-6 z-10 space-y-4">
        <div className="bg-[#161b22]/90 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-2xl">
          <h3 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
            <Activity className="text-[#00d4ff]" size={16} />
            Live Incident Map
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Critical', color: 'bg-red-500' },
              { label: 'High', color: 'bg-orange-500' },
              { label: 'Medium', color: 'bg-yellow-500' },
              { label: 'Low', color: 'bg-green-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${item.color}`}></div>
                <span className="text-gray-400 text-[10px] font-medium">{item.label} Priority</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 right-6 z-10">
        <div className="bg-[#161b22]/90 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 shadow-2xl flex items-center gap-3">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-white text-xs font-bold tracking-wider uppercase">Real-time Sync Active</span>
        </div>
      </div>
    </div>
  );
}
