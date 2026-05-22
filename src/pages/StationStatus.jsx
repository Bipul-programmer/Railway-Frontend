import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Search, Train, ArrowRight, ChevronLeft,
  Loader2, AlertTriangle, Clock, RefreshCw, TrendingUp,
  Activity, ChevronDown, ChevronUp, Navigation, Zap,
  CheckCircle2, Circle, Radio
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_URL } from '../config';

/* ─── constants ─────────────────────────────────────────────────── */

const POPULAR = [
  { code: 'NDLS', name: 'New Delhi' },
  { code: 'HWH',  name: 'Howrah Jn' },
  { code: 'CSMT', name: 'Mumbai CSMT' },
  { code: 'MAS',  name: 'Chennai Central' },
  { code: 'SBC',  name: 'KSR Bengaluru' },
  { code: 'PNBE', name: 'Patna Jn' },
  { code: 'LKO',  name: 'Lucknow' },
  { code: 'BSB',  name: 'Varanasi Jn' },
];

/* ─── helpers ─────────────────────────────────────────────────── */

const getDelayStyle = (delay) => {
  if (delay === 0) return { text: 'On Time', cls: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };
  if (delay <= 30)  return { text: `+${delay}m`, cls: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' };
  return { text: `+${delay}m`, cls: 'text-red-400 bg-red-500/10 border-red-500/30' };
};

const StatusDot = ({ delay }) => {
  const color = delay === 0 ? 'bg-emerald-400' : delay <= 30 ? 'bg-yellow-400' : 'bg-red-400';
  return (
    <span className={`inline-block w-2 h-2 rounded-full ${color} ${delay === 0 ? 'animate-pulse' : ''}`} />
  );
};

/* ─── Inline Train Detail Panel ─────────────────────────────────── */

const TrainDetailPanel = ({ train, onClose }) => {
  const [liveData, setLiveData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    let cancelled = false;
    const fetchLive = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_URL}/api/trains/${train.trainNumber}/live`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'Failed to fetch live data');
        if (!cancelled) setLiveData(json.data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchLive();
    return () => { cancelled = true; };
  }, [train.trainNumber]);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="overflow-hidden border-t border-white/[0.06] bg-[rgba(99,102,241,0.03)]"
    >
      <div className="p-5 sm:p-6">
        {loading && (
          <div className="flex items-center justify-center gap-3 py-8 text-slate-400">
            <Loader2 size={20} className="animate-spin text-indigo-400" />
            <span className="text-sm font-bold">Fetching live train data…</span>
          </div>
        )}

        {error && !loading && (
          <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm">
            <AlertTriangle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {liveData && !loading && (
          <div className="space-y-5">
            {/* Quick stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Current Station', value: liveData.currentStation, icon: MapPin,        color: 'text-indigo-400',  bg: 'bg-indigo-500/10' },
                { label: 'Next ETA',        value: liveData.nextStationETA,  icon: Clock,         color: 'text-accent',      bg: 'bg-accent/10' },
                { label: 'Speed',           value: `${liveData.currentSpeed} km/h`, icon: Zap,   color: 'text-yellow-400',  bg: 'bg-yellow-500/10' },
                { label: 'Dist. Remaining', value: `${liveData.distanceLeft} km`,  icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              ].map((s, i) => {
                const Icon = s.icon;
                return (
                  <div key={i} className="glass p-3.5 flex items-center gap-3 rounded-xl hover:border-white/20 transition-all">
                    <div className={`w-9 h-9 ${s.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <Icon size={15} className={s.color} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-500 font-medium">{s.label}</p>
                      <p className="font-black text-sm text-white truncate mt-0.5">{s.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Coach strip */}
            {liveData.coaches && liveData.coaches.length > 0 && (
              <div className="glass p-4 rounded-xl">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Coach Composition</p>
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                  {liveData.coaches.map((c, i) => (
                    <div key={i} className={`flex-shrink-0 w-10 h-12 rounded-lg border flex items-center justify-center text-[9px] font-black ${
                      c === 'LOCO'        ? 'bg-primary/30 border-primary/50 text-primary-light' :
                      c.startsWith('A')   ? 'bg-accent/20 border-accent/30 text-accent' :
                      c.startsWith('B')   ? 'bg-secondary/20 border-secondary/30 text-secondary' :
                      c === 'H1'          ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400' :
                      c === 'PC'          ? 'bg-pink-500/20 border-pink-500/30 text-pink-400' :
                                            'bg-white/5 border-white/10 text-slate-400'
                    }`}>{c}</div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 mt-3 text-[10px] text-slate-600">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-accent/40 rounded-sm" />2A</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-secondary/40 rounded-sm" />3A</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-yellow-500/40 rounded-sm" />1A</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-primary/40 rounded-sm" />LOCO</span>
                </div>
              </div>
            )}

            {/* Route stops */}
            {liveData.route && liveData.route.length > 0 && (
              <div className="glass rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/[0.06] flex items-center gap-2">
                  <Radio size={13} className="text-indigo-400" />
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Live Route</span>
                  <span className="ml-auto text-[10px] text-slate-600">{liveData.route.length} stops</span>
                </div>
                <div className="divide-y divide-white/[0.04] max-h-64 overflow-y-auto">
                  {liveData.route.map((stop, i) => {
                    const isCurrent  = stop.status === 'Current';
                    const isDeparted = stop.status === 'Departed';
                    return (
                      <div key={i} className={`flex items-center gap-4 px-5 py-3 transition-colors ${
                        isCurrent ? 'bg-indigo-500/10' : isDeparted ? 'opacity-50' : 'hover:bg-white/[0.02]'
                      }`}>
                        {/* stop dot + line */}
                        <div className="flex-shrink-0 flex flex-col items-center gap-0">
                          {isCurrent ? (
                            <Radio size={14} className="text-indigo-400 animate-pulse" />
                          ) : isDeparted ? (
                            <CheckCircle2 size={14} className="text-emerald-500/60" />
                          ) : (
                            <Circle size={14} className="text-slate-700" />
                          )}
                        </div>
                        {/* station name */}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-bold truncate ${isCurrent ? 'text-indigo-300' : isDeparted ? 'text-slate-500' : 'text-white'}`}>
                            {stop.station}
                          </p>
                          {isCurrent && (
                            <span className="text-[10px] text-indigo-400 font-bold">◉ Train is here</span>
                          )}
                        </div>
                        {/* arrival */}
                        <div className="text-center min-w-[50px]">
                          <p className="text-[10px] text-slate-600">ARR</p>
                          <p className="text-xs font-mono text-slate-400">{stop.arrival}</p>
                        </div>
                        {/* departure */}
                        <div className="text-center min-w-[50px]">
                          <p className="text-[10px] text-slate-600">DEP</p>
                          <p className="text-xs font-mono text-slate-400">{stop.departure}</p>
                        </div>
                        {/* distance */}
                        <div className="hidden sm:block text-right min-w-[56px]">
                          <p className="text-[10px] text-slate-600">DIST</p>
                          <p className="text-xs text-slate-500">{stop.dist}</p>
                        </div>
                        {/* status badge */}
                        <div className="flex-shrink-0">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isCurrent  ? 'bg-indigo-500/20 text-indigo-400' :
                            isDeparted ? 'bg-emerald-500/10 text-emerald-600' :
                                         'bg-white/5 text-slate-600'
                          }`}>{stop.status}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CTA — full tracking page */}
            <div className="flex justify-end">
              <Link
                to={`/live/${train.trainNumber}`}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 border border-indigo-500/60 text-white text-sm font-black rounded-xl transition-all shadow-lg shadow-indigo-500/25 no-underline"
              >
                <Navigation size={15} />
                Open Full Live Tracking
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

/* ─── main component ───────────────────────────────────────────── */

const StationStatus = () => {
  const [stationCode, setStationCode] = useState('');
  const [hours, setHours]             = useState(2);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);
  const [data, setData]               = useState(null);
  const [filter, setFilter]           = useState('all');
  const [expandedTrain, setExpandedTrain] = useState(null);
  const [recentSearches, setRecentSearches] = useState([]);

  const fetchStation = useCallback(async (code, h) => {
    const c  = (code || stationCode).trim().toUpperCase();
    const hv = h ?? hours;
    if (!c) { setError('Please enter a station code'); return; }

    setLoading(true);
    setError(null);
    setData(null);
    setExpandedTrain(null);

    try {
      const res    = await fetch(`${API_URL}/api/trains/station/${c}?hours=${hv}`);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to fetch station status');
      setData(result.data);
      setRecentSearches(prev => {
        const entry = { code: c, name: result.data.stationName };
        return [entry, ...prev.filter(s => s.code !== c)].slice(0, 5);
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [stationCode, hours]);

  const handleSubmit = (e) => { e.preventDefault(); fetchStation(); };

  const toggleExpand = (trainNumber) =>
    setExpandedTrain(prev => prev === trainNumber ? null : trainNumber);

  const trains   = data?.trains ?? [];
  const filtered = filter === 'all'      ? trains
                 : filter === 'arrival'  ? trains.filter(t => t.scheduledArrival)
                                         : trains.filter(t => t.scheduledDeparture);

  const onTimeCount  = trains.filter(t => (t.delayArrival || t.delayDeparture) === 0).length;
  const delayedCount = trains.length - onTimeCount;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

        {/* ── Header ── */}
        <div className="mb-8">
          <Link to="/" className="flex items-center gap-1 text-slate-500 hover:text-white text-sm mb-4 transition-colors no-underline">
            <ChevronLeft size={16} /> Back to Home
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500/30 to-violet-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
              <Navigation size={26} className="text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Live Station Status</h1>
              <p className="text-slate-500 text-sm mt-0.5">Real-time arrivals &amp; departures · click any train to see route details</p>
            </div>
          </div>
        </div>

        {/* ── Search Card ── */}
        <div className="glass p-6 sm:p-8 mb-8 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

          <form id="station-search-form" onSubmit={handleSubmit}>
            <div className="flex flex-col sm:flex-row gap-4 mb-5">
              <div className="relative flex-1">
                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400" />
                <input
                  id="station-code-input"
                  placeholder="Station code — e.g. NDLS, HWH, CSMT"
                  className="input-field pl-11 uppercase font-bold tracking-widest text-white placeholder:normal-case placeholder:tracking-normal placeholder:font-normal"
                  value={stationCode}
                  onChange={e => setStationCode(e.target.value.toUpperCase())}
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>

              <div className="relative sm:w-44">
                <Clock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <select
                  id="hours-select"
                  value={hours}
                  onChange={e => setHours(Number(e.target.value))}
                  className="input-field pl-11 pr-10 appearance-none cursor-pointer"
                >
                  <option value={1}>Next 1 Hour</option>
                  <option value={2}>Next 2 Hours</option>
                  <option value={4}>Next 4 Hours</option>
                </select>
              </div>

              <button
                id="station-search-btn"
                type="submit"
                disabled={loading}
                className="btn-primary justify-center sm:w-40 disabled:opacity-60 shadow-lg shadow-indigo-500/20"
              >
                {loading
                  ? <Loader2 size={16} className="animate-spin" />
                  : <><Search size={15} /> Search</>
                }
              </button>
            </div>

            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">Popular Stations</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map(s => (
                  <button
                    key={s.code}
                    type="button"
                    id={`popular-${s.code}`}
                    onClick={() => { setStationCode(s.code); fetchStation(s.code, hours); }}
                    className="px-3 py-1.5 glass border-white/10 text-xs font-bold text-slate-400 hover:text-white hover:border-indigo-500/40 rounded-xl transition-all"
                  >
                    {s.code}
                    <span className="hidden sm:inline text-slate-600 font-normal"> · {s.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>

        {/* ── Error ── */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-sm mb-6 flex items-center gap-3"
            >
              <AlertTriangle size={18} className="flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Loading skeleton ── */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="glass p-5 animate-pulse rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-white/5 rounded w-2/3" />
                    <div className="h-2 bg-white/[0.03] rounded w-1/3" />
                  </div>
                  <div className="w-16 h-8 bg-white/5 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Results ── */}
        <AnimatePresence>
          {data && !loading && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>

              {/* Station Info Bar */}
              <div className="glass p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center">
                    <MapPin size={22} className="text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white">{data.stationName}</h2>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="text-xs font-mono text-slate-500 bg-white/5 px-2 py-0.5 rounded">{data.stationCode}</span>
                      <span className="text-xs text-slate-600">·</span>
                      <span className="text-xs text-slate-500">{data.queryHours}h window</span>
                      <span className="text-xs text-slate-600">·</span>
                      <span className="text-xs text-slate-500">Updated {data.lastUpdated}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                    <Activity size={14} className="text-emerald-400" />
                    <span className="text-sm font-black text-emerald-400">{onTimeCount}</span>
                    <span className="text-xs text-emerald-400/60 font-medium">On Time</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-xl">
                    <TrendingUp size={14} className="text-red-400" />
                    <span className="text-sm font-black text-red-400">{delayedCount}</span>
                    <span className="text-xs text-red-400/60 font-medium">Delayed</span>
                  </div>
                  <button
                    id="refresh-station-btn"
                    onClick={() => fetchStation()}
                    className="p-2.5 glass border-white/10 rounded-xl hover:border-indigo-500/30 hover:text-indigo-400 text-slate-500 transition-all"
                    title="Refresh"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1">
                {[
                  { key: 'all',       label: `All Trains (${trains.length})` },
                  { key: 'arrival',   label: `Arrivals (${trains.filter(t => t.scheduledArrival).length})` },
                  { key: 'departure', label: `Departures (${trains.filter(t => t.scheduledDeparture).length})` },
                ].map(tab => (
                  <button
                    key={tab.key}
                    id={`filter-${tab.key}`}
                    onClick={() => setFilter(tab.key)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap border ${
                      filter === tab.key
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                        : 'glass border-white/10 text-slate-400 hover:text-white hover:border-white/20'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Hint */}
              {filtered.length > 0 && (
                <p className="text-xs text-slate-600 mb-3 px-1">
                  💡 Click any train row to expand live route details inline
                </p>
              )}

              {/* Train Cards */}
              {filtered.length === 0 ? (
                <div className="glass text-center py-20 rounded-2xl">
                  <Train size={48} className="mx-auto mb-4 text-slate-700" />
                  <p className="font-black text-white text-lg">No trains in this window</p>
                  <p className="text-slate-500 text-sm mt-1">Try extending the time window or checking another station.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map((train, idx) => {
                    const isArr      = !!train.scheduledArrival;
                    const delay      = isArr ? train.delayArrival : train.delayDeparture;
                    const scheduled  = isArr ? train.scheduledArrival  : train.scheduledDeparture;
                    const actual     = isArr ? train.actualArrival     : train.actualDeparture;
                    const dStyle     = getDelayStyle(delay);
                    const isExpanded = expandedTrain === train.trainNumber;

                    return (
                      <motion.div
                        key={`${train.trainNumber}-${idx}`}
                        id={`train-row-${train.trainNumber}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.04 }}
                        className={`glass overflow-hidden transition-all duration-300 ${
                          isExpanded
                            ? 'border-indigo-500/40 shadow-lg shadow-indigo-500/10'
                            : 'hover:border-indigo-500/20'
                        }`}
                      >
                        {/* ── Clickable Row ── */}
                        <button
                          id={`expand-train-${train.trainNumber}`}
                          onClick={() => toggleExpand(train.trainNumber)}
                          className="w-full text-left flex flex-col sm:flex-row items-start sm:items-center p-5 gap-4 group cursor-pointer"
                        >
                          {/* Train Icon */}
                          <div className={`flex-shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center border transition-all ${
                            isExpanded
                              ? 'bg-indigo-500/20 border-indigo-500/40'
                              : 'bg-white/5 border-white/[0.06] group-hover:bg-indigo-500/10 group-hover:border-indigo-500/20'
                          }`}>
                            <Train size={20} className={isExpanded ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-400 transition-colors'} />
                          </div>

                          {/* Train Info */}
                          <div className="flex-1 min-w-0 text-left">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="text-[11px] font-mono text-slate-500 bg-white/5 px-2 py-0.5 rounded">
                                {train.trainNumber}
                              </span>
                              <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border rounded ${
                                isArr
                                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/25'
                                  : 'bg-violet-500/10 text-violet-400 border-violet-500/25'
                              }`}>
                                {isArr ? '▼ Arrival' : '▲ Departure'}
                              </span>
                            </div>
                            <p className="font-black text-white text-base leading-tight truncate">{train.trainName}</p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {train.source} <span className="text-slate-700">→</span> {train.destination}
                            </p>
                          </div>

                          {/* Platform */}
                          <div className="flex-shrink-0 text-center px-4 py-2 bg-white/[0.03] border border-white/[0.06] rounded-xl">
                            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mb-0.5">Platform</p>
                            <p className="text-xl font-black text-white leading-none">{train.platform}</p>
                          </div>

                          {/* Timing */}
                          <div className="flex-shrink-0 text-center min-w-[90px]">
                            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mb-1">
                              {isArr ? 'Arrives' : 'Departs'}
                            </p>
                            <p className="text-lg font-black text-white tabular-nums">{scheduled}</p>
                            {delay > 0 && (
                              <p className="text-xs text-slate-500 line-through tabular-nums">{actual}</p>
                            )}
                          </div>

                          {/* Delay Badge */}
                          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-black flex-shrink-0 ${dStyle.cls}`}>
                            <StatusDot delay={delay} />
                            {dStyle.text}
                          </div>

                          {/* Expand chevron */}
                          <div className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                            isExpanded ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-600 group-hover:text-slate-400'
                          }`}>
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                        </button>

                        {/* ── Expandable Detail Panel ── */}
                        <AnimatePresence>
                          {isExpanded && (
                            <TrainDetailPanel
                              key={train.trainNumber}
                              train={train}
                              onClose={() => setExpandedTrain(null)}
                            />
                          )}
                        </AnimatePresence>

                        {/* Hover/active accent bottom line */}
                        <div className={`h-0.5 transition-all duration-500 ${
                          isExpanded
                            ? 'w-full bg-gradient-to-r from-indigo-500/0 via-indigo-500/50 to-indigo-500/0'
                            : delay === 0
                            ? 'w-0 group-hover:w-full bg-gradient-to-r from-emerald-500/0 via-emerald-500/30 to-emerald-500/0'
                            : delay <= 30
                            ? 'w-0 group-hover:w-full bg-gradient-to-r from-yellow-500/0 via-yellow-500/30 to-yellow-500/0'
                            : 'w-0 group-hover:w-full bg-gradient-to-r from-red-500/0 via-red-500/30 to-red-500/0'
                        }`} />
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Legend */}
              <div className="glass mt-6 p-4 flex flex-wrap gap-5 text-xs text-slate-500 justify-center">
                <span className="flex items-center gap-2"><span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />On Time</span>
                <span className="flex items-center gap-2"><span className="w-2 h-2 bg-yellow-400 rounded-full" />Slight Delay (&lt;30 min)</span>
                <span className="flex items-center gap-2"><span className="w-2 h-2 bg-red-400 rounded-full" />Significantly Delayed</span>
                <span className="flex items-center gap-2 text-slate-600">▼ Arrival · ▲ Departure</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Recent Searches ── */}
        {!data && !loading && recentSearches.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass p-6">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Recent Searches</p>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map(s => (
                <button
                  key={s.code}
                  id={`recent-${s.code}`}
                  onClick={() => { setStationCode(s.code); fetchStation(s.code); }}
                  className="flex items-center gap-2 px-4 py-2 glass border-white/10 hover:border-indigo-500/30 text-slate-400 hover:text-white text-sm font-bold rounded-xl transition-all"
                >
                  <Clock size={13} className="text-indigo-400" />
                  {s.code}
                  <span className="text-slate-600 font-normal">· {s.name}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

      </div>
    </motion.div>
  );
};

export default StationStatus;
