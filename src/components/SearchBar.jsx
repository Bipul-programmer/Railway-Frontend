import React, { useState } from 'react';
import { Search, MapPin, TrendingUp, ArrowRight, Train, Navigation, FileText, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SearchBar = ({ searchQuery, setSearchQuery }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('search'); // 'search', 'track', 'pnr'
  const [focused, setFocused] = useState(false);
  
  // Tab 1 state
  const [fromStation, setFromStation] = useState('');
  const [toStation, setToStation] = useState('');
  const [journeyDate, setJourneyDate] = useState(new Date().toISOString().split('T')[0]);

  // Tab 2 state
  const [trackTrainNum, setTrackTrainNum] = useState('');

  // Tab 3 state
  const [pnrNumber, setPnrNumber] = useState('');

  const handleSearchTrains = (e) => {
    e?.preventDefault();
    const from = fromStation.trim().toUpperCase();
    const to = toStation.trim().toUpperCase();
    
    if (from && to) {
      navigate(`/search?from=${from}&to=${to}&date=${journeyDate}`);
    } else {
      // Fallback to name/query search if only searchQuery is populated
      const q = searchQuery?.trim();
      if (q) {
        if (/^\d{5}$/.test(q)) {
          navigate(`/live/${q}`);
        } else {
          navigate(`/search?query=${q}`);
        }
      }
    }
  };

  const handleTrackTrain = (e) => {
    e?.preventDefault();
    const num = trackTrainNum.trim();
    if (num && /^\d+$/.test(num)) {
      navigate(`/live/${num}`);
    }
  };

  const handleCheckPNR = (e) => {
    e?.preventDefault();
    const num = pnrNumber.trim();
    if (num && num.length === 10 && /^\d+$/.test(num)) {
      navigate(`/pnr/${num}`);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* ── PREMIUM TABS ── */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
        {[
          { id: 'search', label: 'Search Trains', icon: Train },
          { id: 'track', label: 'Track Live Train', icon: Navigation },
          { id: 'pnr', label: 'Check PNR Status', icon: FileText }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider border transition-all duration-300 ${
                isActive 
                  ? tab.id === 'search' 
                    ? 'bg-primary text-white border-primary shadow-[0_10px_25px_rgba(99,102,241,0.3)] scale-[1.02]' 
                    : tab.id === 'track'
                      ? 'bg-accent text-white border-accent shadow-[0_10px_25px_rgba(6,182,212,0.3)] scale-[1.02]'
                      : 'bg-secondary text-white border-secondary shadow-[0_10px_25px_rgba(249,115,22,0.3)] scale-[1.02]'
                  : 'glass border-white/5 text-slate-400 hover:text-white hover:border-white/10'
              }`}
            >
              <Icon size={14} className={isActive ? 'text-white' : 'text-slate-400'} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── SEARCH WIDGET CONTAINER ── */}
      <div className={`transition-all duration-500 rounded-[26px] p-[1.5px] ${
        focused ? activeTab === 'search' ? 'bg-gradient-to-r from-primary to-primary-light shadow-[0_0_40px_rgba(99,102,241,0.25)]' 
          : activeTab === 'track' ? 'bg-gradient-to-r from-accent to-cyan-400 shadow-[0_0_40px_rgba(6,182,212,0.25)]'
          : 'bg-gradient-to-r from-secondary to-orange-400 shadow-[0_0_40px_rgba(249,115,22,0.25)]'
        : 'bg-white/5'
      }`}>
        <div className="glass bg-dark/80 rounded-[25px] overflow-hidden p-2">
          
          {/* TAB CONTENT: SEARCH TRAINS */}
          {activeTab === 'search' && (
            <form onSubmit={handleSearchTrains} className="flex flex-col md:flex-row items-stretch gap-2">
              {/* From Station */}
              <div className="flex-1 flex items-center gap-3 px-5 py-4 rounded-2xl hover:bg-white/[0.02] transition-all">
                <MapPin size={20} className="text-slate-500 flex-shrink-0" />
                <div className="flex-1 text-left">
                  <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-black mb-0.5">From Station</span>
                  <input
                    type="text"
                    placeholder="e.g. NDLS (New Delhi)"
                    className="w-full bg-transparent border-none p-0 focus:ring-0 text-base font-bold placeholder-slate-600 uppercase text-white"
                    value={fromStation}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onChange={(e) => setFromStation(e.target.value)}
                  />
                </div>
              </div>

              <div className="hidden md:block w-px bg-white/5 my-3"></div>

              {/* To Station */}
              <div className="flex-1 flex items-center gap-3 px-5 py-4 rounded-2xl hover:bg-white/[0.02] transition-all">
                <MapPin size={20} className="text-slate-500 flex-shrink-0" />
                <div className="flex-1 text-left">
                  <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-black mb-0.5">To Station</span>
                  <input
                    type="text"
                    placeholder="e.g. CNB (Kanpur)"
                    className="w-full bg-transparent border-none p-0 focus:ring-0 text-base font-bold placeholder-slate-600 uppercase text-white"
                    value={toStation}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onChange={(e) => setToStation(e.target.value)}
                  />
                </div>
              </div>

              <div className="hidden md:block w-px bg-white/5 my-3"></div>

              {/* Date of Journey */}
              <div className="flex-1 flex items-center gap-3 px-5 py-4 rounded-2xl hover:bg-white/[0.02] transition-all">
                <Calendar size={20} className="text-slate-500 flex-shrink-0" />
                <div className="flex-1 text-left">
                  <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-black mb-0.5">Journey Date</span>
                  <input
                    type="date"
                    className="w-full bg-transparent border-none p-0 focus:ring-0 text-base font-bold text-white [color-scheme:dark]"
                    value={journeyDate}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onChange={(e) => setJourneyDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Search Action */}
              <button
                type="submit"
                className="btn-primary justify-center text-sm px-8 py-4 rounded-2xl group whitespace-nowrap shadow-lg shadow-primary/20 md:self-center"
              >
                Search Trains 
                <ArrowRight size={16} className="ml-2 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </form>
          )}

          {/* TAB CONTENT: TRACK LIVE TRAIN */}
          {activeTab === 'track' && (
            <form onSubmit={handleTrackTrain} className="flex flex-col md:flex-row items-stretch gap-2">
              <div className="flex-1 flex items-center gap-3 px-5 py-4 rounded-2xl hover:bg-white/[0.02] transition-all">
                <Search size={20} className="text-slate-500 flex-shrink-0" />
                <div className="flex-1 text-left">
                  <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-black mb-0.5">Train Number</span>
                  <input
                    type="text"
                    maxLength={5}
                    placeholder="Enter 5-digit train number (e.g. 12424, 12002)"
                    className="w-full bg-transparent border-none p-0 focus:ring-0 text-base font-bold placeholder-slate-600 text-white font-mono tracking-wider"
                    value={trackTrainNum}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onChange={(e) => setTrackTrainNum(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={trackTrainNum.length < 5}
                className="m-1 btn-primary justify-center text-sm px-10 py-4 rounded-2xl group whitespace-nowrap bg-accent border-accent hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-accent/20 md:self-center"
                style={{ background: 'linear-gradient(135deg, #06b6d4, #0891b2)' }}
              >
                Locate Train 
                <Navigation size={16} className="ml-2 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </form>
          )}

          {/* TAB CONTENT: CHECK PNR STATUS */}
          {activeTab === 'pnr' && (
            <form onSubmit={handleCheckPNR} className="flex flex-col md:flex-row items-stretch gap-2">
              <div className="flex-1 flex items-center gap-3 px-5 py-4 rounded-2xl hover:bg-white/[0.02] transition-all">
                <FileText size={20} className="text-slate-500 flex-shrink-0" />
                <div className="flex-1 text-left">
                  <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-black mb-0.5">PNR Number</span>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="Enter 10-digit PNR number (e.g. 4532789012)"
                    className="w-full bg-transparent border-none p-0 focus:ring-0 text-base font-bold placeholder-slate-600 text-white font-mono tracking-widest"
                    value={pnrNumber}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onChange={(e) => setPnrNumber(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={pnrNumber.length < 10}
                className="m-1 btn-primary justify-center text-sm px-10 py-4 rounded-2xl group whitespace-nowrap bg-secondary border-secondary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-secondary/20 md:self-center"
                style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}
              >
                Check Status 
                <ArrowRight size={16} className="ml-2 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </form>
          )}

        </div>
      </div>

      {/* Trending / Recent Context */}
      <div className="flex flex-wrap items-center gap-6 mt-6 px-4 overflow-x-auto scrollbar-hide">
        <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-600 uppercase tracking-widest whitespace-nowrap">
          <TrendingUp size={12} /> Popular Live Trains
        </div>
        {[
          { id: '12424', label: 'NDLS Rajdhani' },
          { id: '22415', label: 'Vande Bharat' },
          { id: '12002', label: 'Shatabdi Exp' },
        ].map((item, i) => (
          <button 
            key={i}
            type="button"
            onClick={() => {
              setActiveTab('track');
              setTrackTrainNum(item.id);
              navigate(`/live/${item.id}`);
            }}
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-all whitespace-nowrap group"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover:bg-accent transition-colors"></div>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchBar;
