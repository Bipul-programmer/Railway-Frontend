import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Train, Search, MapPin, ChevronLeft, ChevronRight, Loader2, AlertTriangle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { API_URL } from '../config';

const scheduleList = [
  { id: '12002', name: 'Bhopal Shatabdi', dep: '06:00', arr: '14:20', from: 'NDLS', to: 'HBJ', platform: 1, delay: 0,  type: 'Shatabdi', days: 'Daily' },
  { id: '12424', name: 'NDLS DBRG Rajdhani', dep: '16:20', arr: '+1 14:00', from: 'NDLS', to: 'DBRG', platform: 3, delay: 0,  type: 'Rajdhani', days: 'Daily' },
  { id: '22415', name: 'Vande Bharat Exp', dep: '06:00', arr: '14:00', from: 'NDLS', to: 'BSB', platform: 5, delay: 8,  type: 'Vande Bharat', days: 'Daily' },
  { id: '12301', name: 'Howrah Rajdhani', dep: '16:55', arr: '+1 10:05', from: 'NDLS', to: 'HWH', platform: 2, delay: 0,  type: 'Rajdhani', days: 'Daily' },
  { id: '12953', name: 'August Kranti Raj', dep: '17:30', arr: '+1 10:55', from: 'NDLS', to: 'BCT', platform: 8, delay: 22, type: 'Rajdhani', days: 'Daily' },
  { id: '12223', name: 'Mumbai Duronto', dep: '23:00', arr: '+1 17:30', from: 'NDLS', to: 'CSTM', platform: 4, delay: 0,  type: 'Duronto', days: 'M/W/F/Su' },
  { id: '12050', name: 'Gatimaan Express', dep: '08:10', arr: '09:50', from: 'NDLS', to: 'AGC', platform: 1, delay: 0,  type: 'Express', days: 'Daily' },
  { id: '12627', name: 'Karnataka Exp', dep: '20:30', arr: '+1 12:00', from: 'NDLS', to: 'SBC', platform: 7, delay: 35, type: 'Express', days: 'Daily' },
];

const typeColors = {
  Shatabdi:     'bg-accent/20 text-accent border-accent/30',
  Rajdhani:     'bg-primary/20 text-primary-light border-primary/30',
  'Vande Bharat':'bg-secondary/20 text-secondary border-secondary/30',
  Duronto:      'bg-purple-500/20 text-purple-400 border-purple-500/30',
  Express:      'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

const days = ['Yesterday', 'Today', 'Tomorrow', 'Day +2', 'Day +3'];

const Schedules = () => {
  const { trainNumber } = useParams();
  const [activeDay, setActiveDay] = useState('Today');
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState('All');
  
  const [expandedTrainId, setExpandedTrainId] = useState(null);
  const [expandedSchedule, setExpandedSchedule] = useState(null);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [customTrains, setCustomTrains] = useState([]);

  const handleToggleExpand = async (trainId) => {
    if (expandedTrainId === trainId) {
      setExpandedTrainId(null);
      setExpandedSchedule(null);
      return;
    }
    setExpandedTrainId(trainId);
    setLoadingSchedule(true);
    setExpandedSchedule(null);
    try {
      const res = await fetch(`${API_URL}/api/trains/${trainId}/schedule`);
      const data = await res.json();
      if (res.ok) {
        setExpandedSchedule(data.data);
      }
    } catch (err) {
      console.error('Error fetching schedule:', err);
    } finally {
      setLoadingSchedule(false);
    }
  };

  useEffect(() => {
    if (trainNumber) {
      setSearch(trainNumber);
      
      const exists = scheduleList.some(t => t.id === trainNumber);
      if (!exists) {
        const fetchCustomTrain = async () => {
          setLoadingSchedule(true);
          setExpandedTrainId(trainNumber);
          try {
            const res = await fetch(`${API_URL}/api/trains/${trainNumber}/schedule`);
            const data = await res.json();
            if (res.ok && data.data) {
              const schedule = data.data;
              const newTrain = {
                id: schedule.trainNumber,
                name: schedule.name,
                dep: schedule.route[0]?.departureTime || '--:--',
                arr: schedule.route[schedule.route.length - 1]?.arrivalTime || '--:--',
                from: schedule.route[0]?.stationCode || '',
                to: schedule.route[schedule.route.length - 1]?.stationCode || '',
                platform: 1,
                delay: 0,
                type: trainNumber.startsWith('120') ? 'Shatabdi' : trainNumber.startsWith('124') ? 'Rajdhani' : 'Express',
                days: 'Daily'
              };
              setCustomTrains([newTrain]);
              setExpandedSchedule(schedule);
            }
          } catch (err) {
            console.error('Error fetching custom train schedule:', err);
          } finally {
            setLoadingSchedule(false);
          }
        };
        fetchCustomTrain();
      } else {
        const autoExpand = async () => {
          setExpandedTrainId(trainNumber);
          setLoadingSchedule(true);
          setExpandedSchedule(null);
          try {
            const res = await fetch(`${API_URL}/api/trains/${trainNumber}/schedule`);
            const data = await res.json();
            if (res.ok) {
              setExpandedSchedule(data.data);
            }
          } catch (err) {
            console.error('Error fetching schedule:', err);
          } finally {
            setLoadingSchedule(false);
          }
        };
        autoExpand();
      }
    }
  }, [trainNumber]);

  const combinedTrainsList = [...scheduleList, ...customTrains];

  const filtered = combinedTrainsList.filter(t =>
    (activeType === 'All' || t.type === activeType) &&
    (t.name.toLowerCase().includes(search.toLowerCase()) || t.id.includes(search))
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <Link to="/" className="flex items-center gap-1 text-slate-500 hover:text-white text-sm mb-3 transition-colors no-underline">
            <ChevronLeft size={16} /> Back
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-accent/20 rounded-2xl flex items-center justify-center">
              <Calendar size={22} className="text-accent" />
            </div>
            <div>
              <h1 className="text-3xl font-black">Train Schedules</h1>
              <p className="text-slate-500 text-sm">Departure and arrival timings at major stations</p>
            </div>
          </div>
        </div>

        <div className="glass p-6 mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative col-span-1 sm:col-span-2">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input placeholder="Search by train name or number…"
                className="input-field pl-11"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="relative">
              <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <select className="input-field pl-11 cursor-pointer">
                <option>New Delhi (NDLS)</option>
                <option>Mumbai CSTM</option>
                <option>Howrah Jn (HWH)</option>
                <option>Chennai Central</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {['All', 'Rajdhani', 'Shatabdi', 'Vande Bharat', 'Duronto', 'Express'].map(t => (
              <button key={t} onClick={() => setActiveType(t)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
                  activeType === t
                    ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                    : 'glass border-white/10 text-slate-400 hover:text-white'
                }`}>{t}</button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2 overflow-x-auto">
            {days.map(d => (
              <button key={d} onClick={() => setActiveDay(d)}
                className={`px-5 py-2.5 rounded-2xl text-sm font-bold transition-all whitespace-nowrap ${
                  activeDay === d
                    ? 'bg-gradient-to-r from-primary to-primary-light text-white shadow-lg shadow-primary/30'
                    : 'glass text-slate-400 hover:text-white'
                }`}>{d}</button>
            ))}
          </div>
          <p className="text-slate-500 text-sm ml-4 hidden sm:block">{filtered.length} trains</p>
        </div>

        <div className="glass overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 border-b border-white/10 text-[10px] text-slate-500 uppercase tracking-widest font-bold">
            <div className="col-span-4">Train</div>
            <div className="col-span-1 text-center">Dep</div>
            <div className="col-span-1 text-center">Arr</div>
            <div className="col-span-1 text-center">Plt</div>
            <div className="col-span-2 text-center">Status</div>
            <div className="col-span-2 text-center">Type</div>
            <div className="col-span-1 text-center">Action</div>
          </div>

          <div className="divide-y divide-white/5">
            {filtered.map((t, i) => {
              const isExpanded = expandedTrainId === t.id;
              return (
                <div key={t.id} className="flex flex-col">
                  <motion.div
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 items-center hover:bg-white/[0.03] transition-colors group"
                  >
                    <div className="md:col-span-4 flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-primary/10 transition-colors">
                        <Train size={16} className="text-slate-500 group-hover:text-primary-light transition-colors" />
                      </div>
                      <div>
                        <p className="font-bold text-sm leading-tight">{t.name}</p>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5">{t.id} · {t.from} → {t.to} · {t.days}</p>
                      </div>
                    </div>
                    <div className="md:col-span-1 text-center">
                      <p className="text-lg font-black">{t.dep}</p>
                    </div>
                    <div className="md:col-span-1 text-center">
                      <p className="text-sm font-semibold text-slate-400">{t.arr}</p>
                    </div>
                    <div className="md:col-span-1 flex justify-center">
                      <div className="w-9 h-9 glass rounded-xl flex items-center justify-center font-black text-sm border-white/10">
                        {t.platform}
                      </div>
                    </div>
                    <div className="md:col-span-2 flex justify-center">
                      {t.delay === 0
                        ? <span className="status-badge-green">On Time</span>
                        : <span className="status-badge-red">+{t.delay} min</span>
                      }
                    </div>
                    <div className="md:col-span-2 flex justify-center">
                      <span className={`px-3 py-1 border rounded-full text-[10px] font-bold ${typeColors[t.type] || ''}`}>{t.type}</span>
                    </div>
                    <div className="md:col-span-1 flex justify-center gap-2">
                      <button 
                        onClick={() => handleToggleExpand(t.id)}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all border ${
                          isExpanded 
                            ? 'bg-accent/20 border-accent/40 text-accent font-bold' 
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                        }`}
                        title="View Schedule halts"
                      >
                        <Calendar size={14} />
                      </button>
                      <Link to={`/live/${t.id}`} className="w-9 h-9 bg-primary/10 hover:bg-primary/20 border border-primary/20 rounded-xl flex items-center justify-center transition-all no-underline">
                        <ChevronRight size={14} className="text-primary-light" />
                      </Link>
                    </div>
                  </motion.div>

                  {isExpanded && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="px-6 py-5 bg-white/[0.01] border-t border-white/5"
                    >
                      {loadingSchedule ? (
                        <div className="flex items-center justify-center py-6 gap-2 text-slate-500">
                          <Loader2 className="w-5 h-5 animate-spin text-primary-light" />
                          <span className="text-xs font-bold">Fetching route stops from national database...</span>
                        </div>
                      ) : expandedSchedule ? (
                        <div>
                          <div className="flex justify-between items-center mb-4">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">HALTS & ROUTE SCHEDULE</h4>
                            <p className="text-[11px] text-slate-500 font-bold">
                              Runs On: {Object.keys(expandedSchedule.runsOn).filter(k => expandedSchedule.runsOn[k]).join(', ')}
                            </p>
                          </div>
                          <div className="relative pl-6 border-l border-white/10 space-y-4">
                            {expandedSchedule.route.map((stop, idx) => (
                              <div key={idx} className="relative flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1 py-1">
                                <div className={`absolute -left-[30px] top-1.5 w-2 h-2 rounded-full border border-dark ${
                                  idx === 0 
                                    ? 'bg-primary-light ring-4 ring-primary/20 animate-pulse' 
                                    : idx === expandedSchedule.route.length - 1 
                                      ? 'bg-accent ring-4 ring-accent/20' 
                                      : 'bg-slate-700'
                                }`}></div>
                                <div>
                                  <span className="font-bold text-white text-sm">{stop.stationName}</span>
                                  <span className="text-slate-500 font-mono ml-2">({stop.stationCode})</span>
                                </div>
                                <div className="flex items-center font-mono text-slate-400 gap-2 text-[11px]">
                                  <span>Arr: <b className="text-slate-200">{stop.arrivalTime}</b></span>
                                  <span className="text-white/10">|</span>
                                  <span>Dep: <b className="text-slate-200">{stop.departureTime}</b></span>
                                  <span className="text-white/10">|</span>
                                  <span className="text-slate-500">{stop.distance} km</span>
                                  <span className="text-white/10">|</span>
                                  <span className="px-2 py-0.5 bg-white/5 rounded text-slate-500 font-sans font-bold">Day {stop.day}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-red-400 flex items-center gap-1">
                          <AlertTriangle size={14} /> Failed to retrieve train route. Please try again.
                        </p>
                      )}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20 text-slate-600">
              <Train size={48} className="mx-auto mb-4 opacity-30" />
              <p className="font-bold">No trains found</p>
              <p className="text-sm mt-1">Try a different search term</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Schedules;
