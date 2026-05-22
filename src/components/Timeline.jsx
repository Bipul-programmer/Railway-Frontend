import React from 'react';
import { motion } from 'framer-motion';
import { Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Timeline = ({ route }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="glass p-6 h-full flex flex-col shadow-2xl"
    >
      <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
        <Clock className="text-secondary" size={20} /> Station Timeline
      </h3>
      <div className="flex-1 overflow-y-auto pr-2 space-y-6 custom-scrollbar">
        {route.map((stop, idx) => (
          <div key={idx} className="flex gap-4 relative">
            {idx !== route.length - 1 && (
              <div className="absolute left-[9px] top-6 bottom-0 w-[1px] bg-white/10"></div>
            )}
            <div className={`w-5 h-5 rounded-full z-10 flex-shrink-0 mt-1 ${
              stop.status === 'Departed' ? 'bg-primary' :
              stop.status === 'Current' ? 'bg-accent shadow-[0_0_10px_rgba(0,210,255,0.5)] animate-pulse' :
              'bg-slate-700'
            }`}></div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h4 className={`font-bold text-sm ${stop.status === 'Current' ? 'text-accent' : 'text-slate-200'}`}>{stop.station}</h4>
                <span className="text-xs font-mono text-slate-500">{stop.arrival === '--' ? stop.departure : stop.arrival}</span>
              </div>
              <div className="flex justify-between mt-1">
                <p className="text-[10px] text-slate-600">Platform: {Math.floor(Math.random() * 5) + 1}</p>
                <p className={`text-[10px] font-bold ${stop.status === 'Upcoming' ? 'text-slate-500' : 'text-green-400'}`}>
                  {stop.status === 'Upcoming' ? 'Planned' : 'On Time'}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Link to="/live" className="btn-ghost w-full mt-6 justify-center text-sm no-underline">
        View Full Route <ChevronRight size={14} />
      </Link>
    </motion.div>
  );
};

export default Timeline;
