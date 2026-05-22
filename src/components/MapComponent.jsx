import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in Leaflet + React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom helper component to change view dynamically
function ChangeView({ center }) {
  const map = useMap();
  React.useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

const MapComponent = ({ trainLocation, routePoints }) => {
  const center = trainLocation || [26.8467, 80.9462]; 

  return (
    <div className="glass overflow-hidden shadow-2xl h-[420px]">
      <MapContainer center={center} zoom={6} scrollWheelZoom={false} className="h-full w-full">
        <ChangeView center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {trainLocation && (
          <Marker position={trainLocation}>
            <Popup>
              <div className="text-white p-1">
                <p className="font-bold text-sm mb-0.5">Current Location</p>
                <p className="text-[10px] text-slate-400">NDLS DBRG RAJDHANI (12424)</p>
              </div>
            </Popup>
          </Marker>
        )}
        {routePoints && (
          <Polyline 
            positions={routePoints} 
            color="#06b6d4" 
            weight={3} 
            opacity={0.8} 
            dashArray="8, 12" 
          />
        )}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
