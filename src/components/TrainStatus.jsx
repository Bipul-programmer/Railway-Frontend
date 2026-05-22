import React from 'react';
import { motion } from 'framer-motion';
import { Navigation, Zap } from 'lucide-react';

const TrainStatus = ({ data }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    className="glass p-6 lg:col-span-2"
  >
    <div className="flex items-start justify-between mb-6">
      <div>
        <p className="text-xs font-mono text-slate-500 mb-1">{data.number}</p>
        <h3 className="text-xl font-black">{data.name}</h3>
        <p className="text-slate-400 text-sm mt-1 flex items-center gap-1.5">
          <Navigation size={13} className="text-accent" />
          Currently near <span className="text-white font-semibold ml-1">{data.currentStation}</span>
        </p>
      </div>
      <div className="text-right flex-shrink-0">
        <span className="status-badge-green">{data.status}</span>
        <p className="text-slate-600 text-xs mt-2">Updated 1 min ago</p>
      </div>
    </div>

    {/* Route Bar */}
    <div className="relative py-10 mb-4">
      <div className="absolute top-1/2 left-0 w-full h-1 bg-white/10 -translate-y-1/2 rounded-full"></div>
      <div className="absolute top-1/2 left-0 w-3/4 h-1 bg-gradient-to-r from-primary to-accent -translate-y-1/2 rounded-full shadow-[0_0_10px_rgba(0,210,255,0.4)]"></div>
      <div className="relative flex justify-between">
        {data.route.map((stop, idx) => (
          <div key={idx} className="flex flex-col items-center gap-2">
            <div className={`w-4 h-4 rounded-full border-2 z-10 ${
              stop.status === 'Departed' ? 'bg-primary border-primary/50' :
              stop.status === 'Current'  ? 'bg-accent border-accent/50 shadow-[0_0_10px_rgba(0,210,255,0.7)] animate-pulse scale-150' :
              'bg-slate-700 border-slate-600'
            }`}></div>
            <div className="text-center">
              <p className={`text-[11px] font-bold hidden sm:block ${stop.status === 'Current' ? 'text-accent' : 'text-slate-400'}`}>
                {stop.station.split(' ')[0]}
              </p>
              <p className="text-[10px] text-slate-600 font-mono hidden sm:block">{stop.departure}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Stats Row */}
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {[
        { label: 'Delay', value: data.delay, color: 'text-green-400' },
        { label: 'Platform', value: data.platform, color: 'text-white' },
        { label: 'Next ETA', value: data.eta, color: 'text-accent' },
        { label: 'Distance', value: '1,245 km', color: 'text-white' },
      ].map((s, i) => (
        <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 text-center">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">{s.label}</p>
          <p className={`text-lg font-black ${s.color}`}>{s.value}</p>
        </div>
      ))}
    </div>

    {/* Coach Strip */}
    <div className="mt-6">
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Coach Composition</p>
      <div className="flex gap-1.5 overflow-x-auto pb-2">
        {['LOCO','PWR','H1','A1','A2','B1','B2','B3','B4','B5','PC','S1','S2','S3','GEN','PWR'].map((c, i) => (
          <div key={i} className={`w-10 h-12 flex-shrink-0 rounded-lg border flex items-center justify-center text-[9px] font-black ${
            c === 'LOCO' ? 'bg-primary/30 border-primary/50 text-primary-light' :
            c.startsWith('A') ? 'bg-accent/20 border-accent/30 text-accent' :
            c.startsWith('B') ? 'bg-secondary/20 border-secondary/30 text-secondary' :
            'bg-white/5 border-white/10 text-slate-500'
          }`}>{c}</div>
        ))}
      </div>
    </div>
  </motion.div>
);

export default TrainStatus;
