import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Train, Navigation, Clock, MapPin, AlertTriangle, Activity, Zap, RefreshCw, ChevronLeft, ArrowRight, Loader2 } from 'lucide-react';
import MapComponent from '../components/MapComponent';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

const LiveTracking = () => {
  const { trainNumber } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [liveData, setLiveData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLiveStatus = async (showLoader = true) => {
    if (!trainNumber) return;
    try {
      if (showLoader) setLoading(true);
      setError(null);
      
      const headers = { 'Content-Type': 'application/json' };
      if (user && user.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
      }

      const response = await fetch(`${API_URL}/api/trains/${trainNumber}/live`, {
        method: 'GET',
        headers
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch live tracking status');
      }
      setLiveData(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    if (trainNumber) {
      fetchLiveStatus(true);
    } else {
      setLoading(false);
    }
  }, [trainNumber]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchLiveStatus(false);
    setRefreshing(false);
  };

  // If no train number is in the URL, render a premium search entry form
  if (!trainNumber) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4">
        {/* Glow orbs */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-primary/20 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-accent/10 rounded-full blur-[80px]"></div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative w-full max-w-md"
        >
          <div className="glass p-8 shadow-2xl shadow-black/50 text-center">
            <div className="w-14 h-14 bg-gradient-to-br from-primary to-primary-light rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/40">
              <Train size={28} className="text-white" />
            </div>
            <h1 className="text-3xl font-black mb-2">Track Live Train</h1>
            <p className="text-slate-400 text-sm mb-6">Enter a 5-digit train number (e.g. 12424, 12002) to track real-time coordinates, speed, and status.</p>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const num = e.target.trainNum.value.trim();
              if (num) navigate(`/live/${num}`);
            }} className="space-y-4">
              <input
                name="trainNum"
                required
                maxLength={5}
                placeholder="e.g. 12424"
                className="input-field text-center font-mono tracking-[0.25em] text-lg py-4"
                onChange={(e) => e.target.value = e.target.value.replace(/\D/g, '')}
              />
              <button type="submit" className="btn-primary w-full justify-center py-4 text-base shadow-xl">
                Locate Train <ArrowRight size={18} className="ml-1" />
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary-light animate-spin mb-4" />
        <p className="text-slate-400 font-bold">Connecting to live NTES feed...</p>
      </div>
    );
  }

  if (error || !liveData) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4">
        <div className="glass p-8 max-w-md w-full text-center border-red-500/20">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Tracking Failed</h2>
          <p className="text-slate-400 text-sm mb-6">{error || 'Unable to retrieve train status'}</p>
          <div className="flex gap-4">
            <Link to="/" className="btn-ghost flex-1 py-3 justify-center text-sm no-underline">Home</Link>
            <button onClick={() => fetchLiveStatus(true)} className="btn-primary flex-1 py-3 justify-center text-sm">Retry</button>
          </div>
        </div>
      </div>
    );
  }

  const isDelay = (liveData.delay || 0) > 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link to="/" className="flex items-center gap-1 text-slate-500 hover:text-white text-sm mb-3 transition-colors no-underline">
              <ChevronLeft size={16} /> Back
            </Link>
            <h1 className="text-3xl font-black">Live Train Tracking</h1>
            <p className="text-slate-500 text-sm mt-1">Real-time GPS location and status</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-green-400 text-xs font-black tracking-wider">LIVE</span>
            </div>
            <button onClick={handleRefresh} className="btn-ghost text-sm gap-2 py-2 px-4">
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* Train Banner */}
        <div className="glass p-6 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center">
              <Train size={28} className="text-primary-light" />
            </div>
            <div>
              <p className="text-xs font-mono text-slate-500 mb-1">TRAIN #{liveData.trainNumber}</p>
              <h2 className="text-xl font-black">{liveData.trainName}</h2>
              <p className="text-sm text-slate-400 mt-0.5">{liveData.source} → {liveData.destination}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={isDelay ? 'status-badge-red text-sm px-4 py-1.5' : 'status-badge-green text-sm px-4 py-1.5'}>
              {isDelay ? `+ ${liveData.delay} min Delay` : '✓ On Time'}
            </span>
            <div className="flex items-center gap-2 px-4 py-1.5 glass rounded-xl text-sm font-bold">
              <Zap size={14} className="text-secondary" /> {liveData.currentSpeed} km/h
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Map */}
          <div className="lg:col-span-2 glass p-4">
            <h3 className="font-bold text-sm text-slate-400 flex items-center gap-2 mb-3 px-2">
              <Navigation size={14} className="text-accent" /> Live Location
            </h3>
            <MapComponent
              trainLocation={liveData.currentLocation}
              routePoints={liveData.routePoints}
            />
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
            {[
              { label: 'Current Station', value: liveData.currentStation, icon: MapPin, color: 'text-primary-light', bg: 'bg-primary/10' },
              { label: 'Next Station ETA', value: liveData.nextStationETA, icon: Clock, color: 'text-accent', bg: 'bg-accent/10' },
              { label: 'Delay', value: isDelay ? `${liveData.delay} minutes` : '0 minutes', icon: AlertTriangle, color: isDelay ? 'text-red-400' : 'text-green-400', bg: isDelay ? 'bg-red-500/10' : 'bg-green-500/10' },
              { label: 'Distance Left', value: `${liveData.distanceLeft} km`, icon: Activity, color: 'text-secondary', bg: 'bg-secondary/10' },
            ].map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass p-4 flex items-center gap-3 hover:border-white/20 transition-all">
                  <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <Icon size={16} className={s.color} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">{s.label}</p>
                    <p className="font-black text-sm mt-0.5 truncate">{s.value}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Coach Position */}
        {liveData.coaches && liveData.coaches.length > 0 && (
          <div className="glass p-6 mb-6">
            <h3 className="font-bold text-slate-300 text-sm uppercase tracking-wider mb-4">Coach Composition</h3>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {liveData.coaches.map((c, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5 flex-shrink-0">
                  <div className={`w-11 h-14 rounded-lg border flex items-center justify-center text-[10px] font-black ${c === 'LOCO' ? 'bg-primary/30 border-primary/50 text-primary-light' :
                    c.startsWith('A') ? 'bg-accent/20 border-accent/30 text-accent' :
                      c.startsWith('B') ? 'bg-secondary/20 border-secondary/30 text-secondary' :
                        c === 'H1' ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400' :
                          'bg-white/5 border-white/10 text-slate-400'
                    }`}>{c}</div>
                  <span className="text-[9px] text-slate-600">{i + 1}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-4 flex-wrap text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-accent/40 rounded-sm"></span> AC 2-Tier</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-secondary/40 rounded-sm"></span> AC 3-Tier</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-yellow-500/40 rounded-sm"></span> AC 1st Class</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-primary/40 rounded-sm"></span> Locomotive</span>
            </div>
          </div>
        )}

        {/* Full Route Table */}
        {liveData.route && liveData.route.length > 0 && (
          <div className="glass overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10">
              <h3 className="font-bold flex items-center gap-2">
                <Activity size={16} className="text-secondary" /> Complete Route
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-xs text-slate-500 uppercase tracking-wider">
                    <th className="text-left px-6 py-4">Station</th>
                    <th className="text-center py-4">Arrival</th>
                    <th className="text-center py-4">Departure</th>
                    <th className="text-center py-4">Distance</th>
                    <th className="text-center py-4">Status</th>
                    <th className="text-center py-4">Delay</th>
                  </tr>
                </thead>
                <tbody>
                  {liveData.route.map((s, i) => {
                    const isStationCurrent = s.status === 'Current';
                    return (
                      <tr key={i} className={`border-b border-white/5 hover:bg-white/5 transition-colors ${isStationCurrent ? 'bg-accent/5' : ''}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full flex-shrink-0 ${s.status === 'Departed' ? 'bg-primary' :
                              isStationCurrent ? 'bg-accent ring-4 ring-accent/20 animate-pulse' :
                                'bg-slate-700'
                              }`}></div>
                            <span className={`font-bold ${isStationCurrent ? 'text-accent' : ''}`}>{s.station}</span>
                          </div>
                        </td>
                        <td className="py-4 text-center font-mono text-slate-400 text-xs">{s.arrival}</td>
                        <td className="py-4 text-center font-mono text-slate-400 text-xs">{s.departure}</td>
                        <td className="py-4 text-center text-slate-500 text-xs">{s.dist}</td>
                        <td className="py-4 text-center">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${s.status === 'Departed' ? 'bg-slate-800 text-slate-400' :
                            isStationCurrent ? 'bg-accent/10 text-accent border border-accent/20' :
                              'bg-white/5 text-slate-500'
                            }`}>{s.status}</span>
                        </td>
                        <td className="py-4 text-center">
                          <span className="text-green-400 text-xs font-bold">On Time</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default LiveTracking;
