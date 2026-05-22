import React from 'react';
import { motion } from 'framer-motion';
import { Train, MapPin } from 'lucide-react';

const TrainProgressAnimation = ({ stations = [], currentStationIndex = 2 }) => {
  // Default stations if none provided
  const defaultStations = [
    { name: 'New Delhi', code: 'NDLS' },
    { name: 'Kanpur Central', code: 'CNB' },
    { name: 'Lucknow NR', code: 'LKO' },
    { name: 'Varanasi Jn', code: 'BSB' },
    { name: 'Patna Jn', code: 'PNBE' }
  ];

  const displayStations = stations.length > 0 ? stations : defaultStations;
  
  // Calculate progress percentage
  const progress = (currentStationIndex / (displayStations.length - 1)) * 100;

  return (
    <div className="glass p-8 py-16 relative overflow-hidden">
      {/* Track Background */}
      <div className="absolute top-1/2 left-10 right-10 h-1 bg-white/10 -translate-y-1/2 rounded-full"></div>
      
      {/* Active Track */}
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 2, ease: "easeInOut" }}
        className="absolute top-1/2 left-10 h-1 bg-gradient-to-r from-primary to-accent -translate-y-1/2 rounded-full shadow-[0_0_15px_rgba(0,210,255,0.5)]"
        style={{ maxWidth: 'calc(100% - 80px)' }}
      ></motion.div>

      {/* Stations */}
      <div className="relative flex justify-between px-2">
        {displayStations.map((station, idx) => (
          <div key={idx} className="flex flex-col items-center gap-4 relative z-10">
            <div className={`w-5 h-5 rounded-full border-4 transition-all duration-500 ${
              idx < currentStationIndex ? 'bg-primary border-primary/30' :
              idx === currentStationIndex ? 'bg-accent border-accent/30 scale-125 shadow-[0_0_15px_rgba(0,210,255,0.8)]' :
              'bg-slate-800 border-white/10'
            }`}>
              {idx === currentStationIndex && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2">
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="flex flex-col items-center"
                  >
                    <div className="bg-accent text-dark font-black text-[10px] px-2 py-1 rounded-md mb-1 whitespace-nowrap shadow-xl">
                      CURRENTLY HERE
                    </div>
                    <div className="w-2 h-2 bg-accent rotate-45 -mt-2"></div>
                  </motion.div>
                </div>
              )}
            </div>
            <div className="text-center">
              <p className={`font-black text-xs ${idx === currentStationIndex ? 'text-accent' : 'text-slate-400'}`}>
                {station.code || station.name.split(' ')[0]}
              </p>
              <p className="text-[10px] text-slate-600 mt-1 font-bold hidden md:block">{station.name}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Moving Train Symbol */}
      <motion.div
        initial={{ left: "10%" }}
        animate={{ left: `${10 + (progress * 0.8)}%` }} // Adjusting for padding
        transition={{ duration: 2, ease: "easeInOut" }}
        className="absolute top-1/2 -translate-y-[120%] z-20"
      >
        <motion.div
          animate={{ x: [0, 2, 0] }}
          transition={{ repeat: Infinity, duration: 0.5 }}
          className="flex items-center gap-2 bg-dark/80 backdrop-blur-md p-2 rounded-xl border border-white/10 shadow-2xl"
        >
          <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
            <Train size={24} className="text-primary-light" />
          </div>
          <div className="pr-2">
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Moving</span>
            </div>
            <p className="text-[11px] font-black text-white leading-tight">12424 Rajdhani</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Decorative Track Sleepers */}
      <div className="absolute top-1/2 left-10 right-10 h-4 -translate-y-1/2 flex justify-between items-center pointer-events-none opacity-20">
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="w-0.5 h-3 bg-white/20 rotate-12"></div>
        ))}
      </div>
    </div>
  );
};

export default TrainProgressAnimation;
