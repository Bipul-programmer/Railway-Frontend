import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Globe, Shield, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SearchBar from '../components/SearchBar';

const Home = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="min-h-screen bg-dark overflow-hidden selection:bg-primary/30">
      {/* ── PREMIUM BACKGROUND ── */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Dynamic Mesh Gradients */}
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[160px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[140px]"></div>
        
        {/* Subtle Grid Pattern */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:40px_40px]"></div>
      </div>

      {/* ── HERO SECTION ── */}
      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-6xl mx-auto"
        >
          {/* Live System Status Badge */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-3 px-4 py-2 glass border-green-500/20 bg-green-500/5 rounded-full text-[11px] font-black text-green-400 uppercase tracking-[0.15em] mb-10"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Real-time NTES Feed Active • 12,847 Trains Live
          </motion.div>

          {/* Main Headline */}
          <h1 className="text-6xl md:text-[7.5rem] font-black mb-8 tracking-[-0.04em] leading-[0.95]">
            {user ? (
              <>Welcome back,<br /><span className="gradient-text">{user.name}</span></>
            ) : (
              <>Precision Tracking<br /><span className="gradient-text">For Every Journey</span></>
            )}
          </h1>

          {/* Value Proposition */}
          <p className="text-slate-400 text-xl md:text-2xl max-w-2xl mx-auto mb-16 leading-relaxed font-light">
            {user
              ? 'Your personalized dashboard is optimized. Search any train to begin monitoring with sub-minute precision.'
              : 'Experience India\'s most advanced real-time railway monitoring system. Accurate data, live GPS tracking, and intelligent delay predictions.'}
          </p>

          {/* High-Performance Search */}
          <div className="max-w-3xl mx-auto mb-12 relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-accent/50 rounded-[22px] blur-xl opacity-0 group-hover:opacity-30 transition-all duration-700"></div>
            <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
          </div>

          {/* Production-Ready CTA Group */}
          {!user && (
            <div className="flex flex-col sm:flex-row justify-center gap-5 items-center mb-24">
              <Link to="/signup" className="btn-primary text-lg px-10 py-5 shadow-[0_20px_50px_rgba(0,82,155,0.4)] group">
                Join 2M+ Commuters <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <div className="flex items-center gap-2 text-slate-500 text-sm font-semibold">
                <Shield size={16} className="text-green-500/60" /> 
                Enterprise-grade Data
              </div>
            </div>
          )}

          {/* Trust Metrics / Proof Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-12 gap-y-8 pt-12 border-t border-white/5">
            {[
              { val: '99.9%', label: 'Data Accuracy', icon: <Activity size={14} /> },
              { val: '2.4M', label: 'Monthly Users', icon: <Globe size={14} /> },
              { val: '<30s', label: 'Update Latency', icon: <Zap size={14} /> },
              { val: '24/7', label: 'Live Monitoring', icon: <Shield size={14} /> },
            ].map((s, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + (i * 0.1) }}
                className="flex flex-col items-center md:items-start"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-primary-light/60">{s.icon}</span>
                  <span className="text-2xl md:text-3xl font-black text-white tracking-tight">{s.val}</span>
                </div>
                <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Subtle Bottom Glow */}
      <div className="fixed bottom-0 left-0 right-0 h-[30vh] bg-gradient-to-t from-primary/5 to-transparent pointer-events-none z-0"></div>
    </div>
  );
};

export default Home;
