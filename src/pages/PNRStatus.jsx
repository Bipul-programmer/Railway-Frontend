import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, FileText, CheckCircle, Clock, Train, MapPin, Users, ChevronLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

const PNRStatus = () => {
  const { user } = useAuth();
  const { pnrNumber } = useParams();
  const [pnr, setPnr] = useState(pnrNumber || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchPNRStatus = async (pnrToFetch) => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const headers = {};
      if (user && user.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
      }

      const res = await fetch(`${API_URL}/api/pnr/${pnrToFetch}`, {
        method: 'GET',
        headers,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'PNR fetch failed');
      }

      const pnrData = data.data;
      const formattedDate = new Date(pnrData.dateOfJourney).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric'
      });

      setResult({
        pnr: pnrData.pnrNumber,
        train: `${pnrData.trainNumber} - ${pnrData.trainName}`,
        date: formattedDate,
        from: `${pnrData.sourceStation?.name || ''} (${pnrData.sourceStation?.code || ''})`,
        to: `${pnrData.destinationStation?.name || ''} (${pnrData.destinationStation?.code || ''})`,
        class: pnrData.className || 'N/A',
        chartStatus: pnrData.chartStatus || 'CHART NOT PREPARED',
        passengers: (pnrData.passengers || []).map(p => ({
          name: p.name,
          age: p.age,
          gender: p.gender,
          booking: p.bookingStatus,
          current: p.currentStatus,
        })),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pnr.length === 10) {
      fetchPNRStatus(pnr);
    } else {
      setError('Please enter a valid 10-digit PNR number.');
    }
  };

  useEffect(() => {
    if (pnrNumber && pnrNumber.length === 10) {
      setPnr(pnrNumber);
      fetchPNRStatus(pnrNumber);
    }
  }, [pnrNumber]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen">
      <div className="max-w-3xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="mb-8">
          <Link to="/" className="flex items-center gap-1 text-slate-500 hover:text-white text-sm mb-3 transition-colors no-underline">
            <ChevronLeft size={16} /> Back
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center">
              <FileText size={22} className="text-secondary" />
            </div>
            <div>
              <h1 className="text-3xl font-black">PNR Status</h1>
              <p className="text-slate-500 text-sm">Check your booking and passenger details</p>
            </div>
          </div>
        </div>

        {/* Search Form */}
        <div className="glass p-8 mb-6">
          <form onSubmit={handleSubmit}>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Enter 10-digit PNR Number
            </label>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  maxLength={10}
                  placeholder="e.g. 4532789012"
                  className="input-field pl-12 font-mono tracking-[0.2em] text-lg"
                  value={pnr}
                  onChange={(e) => setPnr(e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <button type="submit" disabled={loading || pnr.length < 10}
                className="btn-primary px-8 disabled:opacity-50 whitespace-nowrap"
                style={{ background: 'linear-gradient(135deg, #ff6b00, #ff8c00)' }}
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Get Status'}
              </button>
            </div>
            <p className="text-xs text-slate-600 mt-3">Your PNR is the 10-digit number on your booking confirmation / e-ticket.</p>
          </form>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-200 text-sm px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">

            {/* Train Info */}
            <div className="glass p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-1">PNR: {result.pnr}</p>
                  <h3 className="text-lg font-black">{result.train}</h3>
                </div>
                <span className="status-badge-green text-sm px-4 py-2">{result.chartStatus}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { icon: Clock, label: 'Date', value: result.date, color: 'text-accent', bg: 'bg-accent/10' },
                  { icon: MapPin, label: 'From', value: result.from, color: 'text-primary-light', bg: 'bg-primary/10' },
                  { icon: MapPin, label: 'To', value: result.to, color: 'text-secondary', bg: 'bg-secondary/10' },
                  { icon: Train, label: 'Class', value: result.class, color: 'text-green-400', bg: 'bg-green-500/10' },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="bg-white/[0.03] border border-white/[0.06] p-4 rounded-2xl">
                      <div className={`w-8 h-8 ${item.bg} rounded-xl flex items-center justify-center mb-3`}>
                        <Icon size={14} className={item.color} />
                      </div>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">{item.label}</p>
                      <p className="text-xs font-bold text-white leading-tight">{item.value}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Passengers */}
            <div className="glass p-6">
              <h4 className="font-bold flex items-center gap-2 mb-5">
                <Users size={16} className="text-primary-light" /> Passenger Details
              </h4>
              <div className="space-y-3">
                {result.passengers.map((p, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white/[0.03] border border-white/[0.06] rounded-2xl gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center font-black text-primary-light text-sm">{i + 1}</div>
                      <div>
                        <p className="font-bold">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.age} yrs · {p.gender === 'M' ? 'Male' : 'Female'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Booking</p>
                        <p className="font-mono font-black text-sm text-slate-300">{p.booking}</p>
                      </div>
                      <div className="w-px h-8 bg-white/10"></div>
                      <div className="text-center">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Current</p>
                        <p className="font-mono font-black text-sm text-green-400">{p.current}</p>
                      </div>
                      <CheckCircle size={20} className="text-green-400" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default PNRStatus;
