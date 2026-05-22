import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, Train, Calendar, ArrowRight, ChevronLeft, Loader2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_URL } from '../config';

const typeStyle = {
  'Rajdhani':    'bg-primary/20 text-primary-light border-primary/30',
  'Shatabdi':    'bg-accent/20 text-accent border-accent/30',
  'Vande Bharat':'bg-secondary/20 text-secondary border-secondary/30',
};

const getTrainClasses = (train) => {
  if (train.classes && train.classes.length > 0) return train.classes;
  if (train.class && train.class.length > 0) return train.class;
  if (train.type === 'Vande Bharat' || (train.name && train.name.includes('VANDE BHARAT'))) return ['CC', 'EC'];
  if (train.type === 'Shatabdi' || (train.name && train.name.includes('SHATABDI'))) return ['CC', 'EC'];
  return ['1A', '2A', '3A', 'SL'];
};

const formatDate = (dateStr) => {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  } catch (e) {
    return dateStr;
  }
};

const getStatusDetails = (status) => {
  if (!status) return {
    text: 'UNKNOWN',
    colorClass: 'text-slate-400 bg-slate-500/10 border-slate-500/25',
    glowClass: 'shadow-slate-500/5'
  };
  const upper = status.toUpperCase();
  if (upper.includes('AVAILABLE') || upper.includes('AVBL')) {
    return {
      text: upper.replace('AVAILABLE-', 'AVBL ').replace('AVAILABLE', 'AVBL'),
      colorClass: 'text-green-400 bg-green-500/10 border-green-500/25',
      glowClass: 'shadow-green-500/10 border-green-500/30'
    };
  }
  if (upper.includes('WL') || upper.includes('WAIT')) {
    return {
      text: upper,
      colorClass: 'text-red-400 bg-red-500/10 border-red-500/25',
      glowClass: 'shadow-red-500/10 border-red-500/30'
    };
  }
  if (upper.includes('RAC')) {
    return {
      text: upper,
      colorClass: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/25',
      glowClass: 'shadow-yellow-500/10 border-yellow-500/30'
    };
  }
  return {
    text: upper,
    colorClass: 'text-slate-400 bg-slate-500/10 border-slate-500/25',
    glowClass: 'shadow-slate-500/5'
  };
};

const SeatAvailability = () => {
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  
  const [activeClass, setActiveClass] = useState('All Classes');
  const classes = ['All Classes', '1A', '2A', '3A', 'SL', 'CC', 'EC'];
  const [trains, setTrains] = useState([]);

  // 6-day availability state maps
  const [selectedTrainClass, setSelectedTrainClass] = useState({}); // { [trainId]: classCode }
  const [availabilityData, setAvailabilityData] = useState({}); // { [trainId]: availabilityObj }
  const [checkingAvailability, setCheckingAvailability] = useState({}); // { [trainId]: boolean }
  const [availabilityError, setAvailabilityError] = useState({}); // { [trainId]: string }

  const fetchAvailabilityForTrain = async (trainId, classCode) => {
    if (!trainId || !classCode) return;
    
    // Track selected class for this train
    setSelectedTrainClass(prev => ({ ...prev, [trainId]: classCode }));
    
    // Set loading state and reset errors
    setCheckingAvailability(prev => ({ ...prev, [trainId]: true }));
    setAvailabilityError(prev => ({ ...prev, [trainId]: null }));
    
    try {
      const res = await fetch(`${API_URL}/api/trains/${trainId}/availability?from=${from}&to=${to}&date=${date}&classCode=${classCode}`);
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || 'Failed to check seat availability');
      }
      
      setAvailabilityData(prev => ({ ...prev, [trainId]: result.data }));
    } catch (err) {
      setAvailabilityError(prev => ({ ...prev, [trainId]: err.message }));
    } finally {
      setCheckingAvailability(prev => ({ ...prev, [trainId]: false }));
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!from || !to) {
      setError('Please fill in both From and To station codes');
      return;
    }
    
    setLoading(true);
    setError(null);
    setSearched(false);
    setTrains([]);
    setSelectedTrainClass({});
    setAvailabilityData({});
    setCheckingAvailability({});
    setAvailabilityError({});
    
    try {
      const res = await fetch(`${API_URL}/api/trains/search?from=${from}&to=${to}&date=${date}`);
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || 'Failed to search trains');
      }
      
      const foundTrains = result.data || [];
      setTrains(foundTrains);
      setSearched(true);
      
      // Auto-trigger seat availability search for specific class if filtered (not 'All Classes')
      if (activeClass !== 'All Classes' && foundTrains.length > 0) {
        foundTrains.forEach(train => {
          const trainId = train.trainNumber || train.id;
          fetchAvailabilityForTrain(trainId, activeClass);
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClassFilterChange = (selectedClass) => {
    setActiveClass(selectedClass);
    if (selectedClass !== 'All Classes' && trains.length > 0) {
      trains.forEach(train => {
        const trainId = train.trainNumber || train.id;
        fetchAvailabilityForTrain(trainId, selectedClass);
      });
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen">
      <div className="max-w-5xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="mb-8">
          <Link to="/" className="flex items-center gap-1 text-slate-500 hover:text-white text-sm mb-3 transition-colors no-underline">
            <ChevronLeft size={16} /> Back
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center">
              <Users size={22} className="text-primary-light" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">Seat Availability</h1>
              <p className="text-slate-500 text-sm">Check dynamic 6-day seat forecast for any route</p>
            </div>
          </div>
        </div>

        {/* Search Form */}
        <div className="glass p-8 mb-8 relative overflow-hidden">
          {/* Subtle neon glow inside form */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              <div className="relative">
                <Train size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input placeholder="From Station Code (e.g. NDLS)" className="input-field pl-11 uppercase"
                  value={from} onChange={e => setFrom(e.target.value)} />
              </div>
              <div className="relative">
                <Train size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input placeholder="To Station Code (e.g. BSB)" className="input-field pl-11 uppercase"
                  value={to} onChange={e => setTo(e.target.value)} />
              </div>
              <div className="relative">
                <Calendar size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field pl-11" />
              </div>
              <button type="submit" disabled={loading}
                className="btn-primary justify-center text-sm py-3 disabled:opacity-60 shadow-lg shadow-primary/20">
                {loading
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><Search size={15} /> Check Now</>
                }
              </button>
            </div>

            {/* Class Filter */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {classes.map(c => (
                <button type="button" key={c} onClick={() => handleClassFilterChange(c)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
                    activeClass === c
                      ? 'bg-primary text-white border-primary shadow-md shadow-primary/30'
                      : 'glass border-white/10 text-slate-400 hover:text-white'
                  }`}>{c}</button>
              ))}
            </div>
          </form>
        </div>

        {/* Global Error Banner */}
        {error && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-sm mb-6 flex items-center gap-3"
          >
            <AlertTriangle size={18} className="flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Results */}
        {searched && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <div className="flex justify-between items-center px-1">
              <h2 className="text-lg font-black text-white">{trains.length} Trains Found</h2>
              <p className="text-slate-500 text-sm font-medium">
                {from.toUpperCase()} → {to.toUpperCase()} · {formatDate(date)}
              </p>
            </div>

            {trains.map((train, idx) => {
              const trainId = train.trainNumber || train.id;
              const trainName = train.trainName || train.name;
              const classesList = getTrainClasses(train);
              const isChecking = checkingAvailability[trainId];
              const checkErr = availabilityError[trainId];
              const forecast = availabilityData[trainId];
              const selectedCls = selectedTrainClass[trainId];

              return (
                <motion.div key={trainId}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08 }}
                  className="glass overflow-hidden hover:border-white/20 transition-all duration-300"
                >
                  {/* Train Header */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 gap-4 border-b border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 bg-white/5 rounded-2xl flex items-center justify-center">
                        <Train size={20} className="text-slate-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <span className="text-xs font-mono text-slate-500">{trainId}</span>
                          {train.type && (
                            <span className={`px-2 py-0.5 border rounded text-[9px] font-bold uppercase tracking-wider ${typeStyle[train.type] || 'bg-white/5 text-slate-400 border-white/10'}`}>
                              {train.type}
                            </span>
                          )}
                        </div>
                        <h3 className="font-black text-lg text-white">{trainName}</h3>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="text-right hidden sm:block">
                        <p className="text-xs text-slate-500 font-medium">Route</p>
                        <p className="text-sm font-bold text-white">{train.departure || train.dep || '--'} → {train.arrival || train.arr || '--'}</p>
                      </div>
                      <Link to={`/live/${trainId}`} className="btn-primary text-xs py-2.5 px-4 shadow-lg shadow-primary/20">
                        Track Live <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>

                  {/* Class Selection Grid */}
                  <div className="p-6">
                    <p className="text-xs font-bold text-slate-400 mb-3">Select Class to check 6-day seat forecast:</p>
                    <div className="flex flex-wrap gap-2.5">
                      {classesList.map((cls) => {
                        const isSelected = selectedCls === cls;
                        return (
                          <button
                            key={cls}
                            onClick={() => fetchAvailabilityForTrain(trainId, cls)}
                            className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all border ${
                              isSelected
                                ? 'bg-primary border-primary text-white shadow-lg shadow-primary/30 scale-[1.03]'
                                : 'bg-white/[0.02] border-white/[0.06] text-slate-400 hover:text-white hover:bg-white/[0.04]'
                            }`}
                          >
                            Class {cls}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 6-day Forecast Display */}
                  {selectedCls && (
                    <div className="border-t border-white/5 bg-white/[0.01] p-6">
                      {isChecking && (
                        <div className="flex flex-col items-center justify-center py-6">
                          <Loader2 className="w-6 h-6 text-primary animate-spin mb-2" />
                          <p className="text-xs text-slate-500 font-bold">Fetching live availability forecast for Class {selectedCls}...</p>
                        </div>
                      )}

                      {checkErr && (
                        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-xs">
                          <AlertTriangle size={16} className="flex-shrink-0" />
                          <span>{checkErr}</span>
                        </div>
                      )}

                      {!isChecking && !checkErr && forecast && (
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-xs px-1">
                            <span className="font-bold text-slate-400">Class {selectedCls} Forecast (Quota: {forecast.quota || 'GN'})</span>
                            <span className="text-slate-500">Source: {forecast.fromStation} · Dest: {forecast.toStation}</span>
                          </div>
                          
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                            {forecast.availability?.map((item, ci) => {
                              const details = getStatusDetails(item.status);
                              return (
                                <motion.div
                                  key={ci}
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: ci * 0.05 }}
                                  className={`bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4 text-center hover:bg-white/[0.04] transition-all relative overflow-hidden group shadow-md ${details.glowClass}`}
                                >
                                  {/* Date */}
                                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-2.5">
                                    {formatDate(item.date)}
                                  </p>
                                  
                                  {/* Status */}
                                  <div className={`text-xs font-black px-2 py-2 rounded-xl border ${details.colorClass} mb-2`}>
                                    {details.text}
                                  </div>
                                  
                                  {/* Probability */}
                                  {item.probability && (
                                    <p className="text-[9px] text-slate-500 font-medium">
                                      Chance: <span className="font-black text-white">{item.probability}</span>
                                    </p>
                                  )}
                                </motion.div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}

            {trains.length === 0 && (
              <div className="text-center py-20 text-slate-600 glass">
                <Train size={48} className="mx-auto mb-4 opacity-30" />
                <p className="font-black text-white text-lg">No Trains Found</p>
                <p className="text-sm mt-1">We couldn't find any trains running on this route. Please try different station codes (e.g. NDLS, CNB, BSB).</p>
              </div>
            )}

            {/* Legend */}
            <div className="glass p-5 flex flex-wrap gap-5 text-xs text-slate-500 justify-center">
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>AVBL — Confirmed seats available</span>
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 bg-yellow-500 rounded-full"></span>RAC — Reservation Against Cancellation</span>
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>WL — Waitlisted</span>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default SeatAvailability;
