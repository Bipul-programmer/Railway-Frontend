import React, { useState } from 'react';
import { Search, MapPin, History, TrendingUp, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SearchBar = ({ searchQuery, setSearchQuery }) => {
  const navigate = useNavigate();
  const [focused, setFocused] = useState(false);
  const [fromStation, setFromStation] = useState('');
  const [toStation, setToStation] = useState('');

  const navigateForQuery = (queryVal, fromVal = '', toVal = '') => {
    const q = (queryVal || '').trim();
    const from = fromVal.trim().toUpperCase();
    const to = toVal.trim().toUpperCase();

    if (q && /^\d{5}$/.test(q)) {
      navigate(`/live/${q}`);
    } else if (from && to) {
      navigate(`/search?from=${from}&to=${to}`);
    } else if (q) {
      navigate(`/search?query=${q}`);
    } else {
      navigate('/search');
    }
  };

  const handleSearch = () => {
    navigateForQuery(searchQuery, fromStation, toStation);
  };

  return (
    <div className="w-full relative">
      {/* Outer Glow Wrapper */}
      <div className={`transition-all duration-700 rounded-[24px] p-[1px] ${
        focused ? 'bg-gradient-to-r from-primary/40 to-accent/40 shadow-[0_0_40px_rgba(0,210,255,0.15)]' : 'bg-white/5'
      }`}>
        <div className="glass flex flex-col md:flex-row items-stretch gap-0 p-1 bg-dark/80 rounded-[23px] overflow-hidden">
          
          {/* Train Search */}
          <div className="flex-1 flex items-center gap-3 px-6 py-4 transition-colors hover:bg-white/[0.02]">
            <Search size={20} className={`transition-colors ${focused ? 'text-accent' : 'text-slate-500'}`} />
            <input
              type="text"
              placeholder="Train number or name..."
              className="w-full bg-transparent border-none p-0 focus:ring-0 text-base font-medium placeholder-slate-600"
              value={searchQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <div className="hidden md:block w-px bg-white/5 my-3"></div>

          {/* From Station */}
          <div className="flex-1 flex items-center gap-3 px-6 py-4 transition-colors hover:bg-white/[0.02]">
            <MapPin size={20} className="text-slate-500" />
            <input
              type="text"
              placeholder="From (e.g. NDLS)"
              className="w-full bg-transparent border-none p-0 focus:ring-0 text-base font-medium placeholder-slate-600 uppercase"
              value={fromStation}
              onChange={(e) => setFromStation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <div className="hidden md:block w-px bg-white/5 my-3"></div>

          {/* To Station */}
          <div className="flex-1 flex items-center gap-3 px-6 py-4 transition-colors hover:bg-white/[0.02]">
            <MapPin size={20} className="text-slate-500" />
            <input
              type="text"
              placeholder="To (e.g. CNB)"
              className="w-full bg-transparent border-none p-0 focus:ring-0 text-base font-medium placeholder-slate-600 uppercase"
              value={toStation}
              onChange={(e) => setToStation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          {/* Search Button */}
          <button
            onClick={handleSearch}
            className="m-1 btn-primary justify-center text-sm px-10 py-3.5 rounded-[18px] group whitespace-nowrap"
          >
            Search Train 
            <ArrowRight size={16} className="ml-1 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Trending / Recent Context */}
      <div className="flex items-center gap-6 mt-4 px-4 overflow-x-auto scrollbar-hide">
        <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-600 uppercase tracking-widest whitespace-nowrap">
          <TrendingUp size={12} /> Trending
        </div>
        {[
          { id: '12424', label: 'NDLS Rajdhani' },
          { id: '22415', label: 'Vande Bharat' },
          { id: '12002', name: 'Shatabdi Exp' },
        ].map((item, i) => (
          <button 
            key={i}
            onClick={() => {
              setSearchQuery(item.id);
              navigateForQuery(item.id);
            }}
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-all whitespace-nowrap group"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover:bg-accent transition-colors"></div>
            {item.label || item.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchBar;
