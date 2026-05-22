import React from 'react';
import { AlertTriangle, Clock, Star, ArrowRight } from 'lucide-react';

const alerts = [
  {
    type: 'warning',
    title: 'Route Diversion',
    desc: '12810 HWH-CSMT diverted via Nagpur due to maintenance work on main line.',
    time: '2 min ago',
    icon: AlertTriangle,
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
    bar: 'bg-orange-500',
  },
  {
    type: 'info',
    title: 'Platform Change',
    desc: '12002 Bhopal Shatabdi will now arrive on Platform 1 instead of 3 at NDLS.',
    time: '8 min ago',
    icon: Clock,
    color: 'text-accent',
    bg: 'bg-accent/10',
    border: 'border-accent/20',
    bar: 'bg-accent',
  },
  {
    type: 'success',
    title: 'New Vande Bharat Service',
    desc: 'Delhi–Varanasi Vande Bharat now runs 7 days a week from 15 May 2026.',
    time: '1 hr ago',
    icon: Star,
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    bar: 'bg-green-500',
  },
];

const Alerts = () => (
  <section>
    <h2 className="text-2xl font-bold flex items-center gap-3 mb-6">
      <div className="w-1.5 h-6 bg-orange-500 rounded-full"></div>
      Live Alerts
    </h2>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {alerts.map((a, idx) => {
        const Icon = a.icon;
        return (
          <div
            key={idx}
            className={`glass p-5 border ${a.border} hover:border-white/20 transition-all duration-300 group cursor-pointer relative overflow-hidden`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${a.bar} rounded-r`}></div>
            <div className="flex items-start gap-4 pl-2">
              <div className={`w-10 h-10 ${a.bg} rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5`}>
                <Icon size={18} className={a.color} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1 gap-2">
                  <h4 className="font-bold text-sm">{a.title}</h4>
                  <span className="text-[10px] text-slate-600 flex-shrink-0">{a.time}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{a.desc}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </section>
);

export default Alerts;
