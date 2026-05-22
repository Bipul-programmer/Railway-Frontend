import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Train, Clock, ArrowRight, Star, MapPin, ChevronLeft, Filter, Loader2 } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

const typeStyle = {
  'Rajdhani':    'bg-primary/20 text-primary-light border-primary/30',
  'Shatabdi':    'bg-accent/20 text-accent border-accent/30',
  'Vande Bharat':'bg-secondary/20 text-secondary border-secondary/30',
};

const TrainResults = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const filters = ['All', 'Rajdhani', 'Shatabdi', 'Vande Bharat', 'Duronto', 'Express'];

  const query = searchParams.get('query') || '';
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const date = searchParams.get('date') || '';

  useEffect(() => {
    const fetchTrains = async () => {
      setLoading(true);
      setError('');
      try {
        let url = `${API_URL}/api/trains/search?from=${from}&to=${to}&date=${date}`;
        if (query) {
          url = `${API_URL}/api/trains/search?query=${encodeURIComponent(query)}`;
        }
        const res = await fetch(url);
        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Failed to search trains');
        setTrains(result.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTrains();
  }, [from, to, date, query]);

  const displayTrains = activeFilter === 'All' ? trains : trains.filter(t => t.type === activeFilter);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen pt-6">
      <div className="max-w-5xl mx-auto px-6 py-10">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
          <div>
            <Link to="/" className="flex items-center gap-1 text-slate-500 hover:text-white text-sm mb-3 transition-colors no-underline">
              <ChevronLeft size={16} /> Back to Search
            </Link>
            <h1 className="text-3xl font-black">Train Results</h1>
            <p className="text-slate-500 text-sm mt-1">
              {loading ? 'Searching...' : `${trains.length} trains found`}
              {from && to ? ` · ${from} → ${to}` : query ? ` · Search: "${query}"` : ' · All Trains'}
            </p>
          </div>
          <button className="btn-ghost text-sm gap-2">
            <Filter size={16} /> Sort & Filter
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-1 scrollbar-hide">
          {filters.map((f) => (
            <button key={f} onClick={() => setActiveFilter(f)}
              className={`px-5 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap border ${
                activeFilter === f
                  ? 'bg-primary text-white border-primary shadow-lg shadow-primary/30'
                  : 'glass border-white/10 text-slate-400 hover:text-white hover:border-white/20'
              }`}>
              {f}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-2 border-white/20 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-500 font-bold">Searching trains...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-200 text-sm px-6 py-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Results */}
        {!loading && (
          <div className="space-y-4">
            {displayTrains.map((train, idx) => (
              <motion.div key={train.trainNumber || train.id || idx}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="glass p-6 hover:border-white/20 hover:bg-white/[0.03] transition-all duration-300 group"
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6">
                  
                  {/* Train Info */}
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-primary/10 transition-colors">
                      <Train size={22} className="text-slate-400 group-hover:text-primary-light transition-colors" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className={`px-2 py-0.5 border rounded text-[10px] font-bold uppercase tracking-wider ${typeStyle[train.type] || 'bg-white/5 text-slate-400 border-white/10'}`}>
                          {train.type || 'Express'}
                        </span>
                        {(train.delay || 0) > 0 && (
                          <span className="status-badge-red">+{train.delay} min delay</span>
                        )}
                      </div>
                      <h3 className="font-black text-white truncate">{train.trainName || train.name}</h3>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">{train.trainNumber || train.id} · {train.days || 'Daily'}</p>
                    </div>
                  </div>

                  {/* Timing */}
                  <div className="flex items-center gap-6 lg:gap-10 flex-1 justify-center">
                    <div className="text-center">
                      <p className="text-2xl font-black">{train.departure || train.dep || '--'}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{train.source || train.from || from}</p>
                    </div>
                    <div className="flex flex-col items-center gap-1 flex-1 max-w-[120px]">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{train.duration || '--'}</p>
                      <div className="w-full flex items-center gap-1">
                        <div className="flex-1 h-px bg-white/15"></div>
                        <div className="w-2 h-2 rounded-full bg-primary-light shadow-[0_0_6px_rgba(0,115,216,0.8)]"></div>
                        <div className="flex-1 h-px bg-white/15"></div>
                      </div>
                      <p className="text-[10px] text-slate-600">Direct</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-black">{train.arrival || train.arr || '--'}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{train.destination || train.to || to}</p>
                    </div>
                  </div>

                  {/* Availability + Actions */}
                  <div className="flex flex-col gap-3 items-end flex-shrink-0">
                    <div className={(train.avail || 0) > 0 ? 'status-badge-green' : 'status-badge-red'}>
                      {(train.avail || 0) > 0 ? `AVBL ${train.avail} seats` : 'Check Availability'}
                    </div>
                    <p className="text-xs text-slate-600">2A / 3A / SL</p>
                    <div className="flex gap-2">
                      <button className="w-9 h-9 glass rounded-xl flex items-center justify-center hover:border-white/20 transition-all">
                        <Star size={14} className="text-slate-400" />
                      </button>
                      <button
                        onClick={() => user ? navigate(`/live/${train.trainNumber || train.id}`) : navigate('/login')}
                        className="btn-primary text-sm px-5 py-2"
                      >
                        Track Live <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            {displayTrains.length === 0 && !error && (
              <div className="text-center py-20 text-slate-600">
                <Train size={48} className="mx-auto mb-4 opacity-30" />
                <p className="font-bold">No trains found</p>
                <p className="text-sm mt-1">Try a different search query</p>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default TrainResults;
