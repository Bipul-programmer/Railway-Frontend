import React, { useState, useEffect } from 'react';
import { Train, Bell, Menu, X, Clock, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ isMenuOpen, setIsMenuOpen }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => {
      clearInterval(t);
      window.removeEventListener('scroll', fn);
    };
  }, []);

  const navLinks = [
    { label: 'Live Status', to: '/live' },
    { label: 'Station Status', to: '/stations' },
    { label: 'Schedules', to: '/schedules' },
    { label: 'PNR Status', to: '/pnr' },
  ];

  const formattedTime = time.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true
  });

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${
      scrolled ? 'py-4' : 'py-6'
    }`}>
      <div className="max-w-7xl mx-auto px-6">
        <div className={`glass flex items-center justify-between px-6 py-3.5 transition-all duration-500 ${
          scrolled ? 'shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-white/20 bg-dark/80' : 'border-white/5 bg-white/[0.02]'
        }`}>
          
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3 no-underline group">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-light rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-primary/40 transition-all duration-500">
              <Train size={20} className="text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tighter leading-none">RailTracker</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">National Feed</span>
            </div>
          </Link>

          {/* Nav Links */}
          <div className="hidden lg:flex items-center gap-2">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                  location.pathname === link.to 
                    ? 'bg-primary/10 text-accent shadow-[inset_0_0_10px_rgba(0,210,255,0.1)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Action Area */}
          <div className="flex items-center gap-4">
            {/* IST Clock */}
            <div className="hidden sm:flex items-center gap-2.5 px-4 py-2 bg-white/5 rounded-xl border border-white/5 text-[11px] font-black text-slate-400">
              <Clock size={12} className="text-accent" />
              {formattedTime} IST
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2.5 px-3 py-2 glass border-primary/20 rounded-xl">
                  <div className="w-6 h-6 bg-primary/20 rounded-lg flex items-center justify-center text-[10px] font-black text-accent">
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-sm font-bold">{user.name}</span>
                </div>
                <button onClick={logout} className="p-2.5 hover:bg-red-500/10 text-red-400/70 hover:text-red-400 rounded-xl transition-all">
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-3">
                <Link to="/login" className="text-sm font-bold text-slate-400 hover:text-white px-4 py-2 transition-all">Sign In</Link>
                <Link to="/signup" className="btn-primary py-2.5 px-6 text-sm">Join Now</Link>
              </div>
            )}

            <button className="lg:hidden p-2.5 hover:bg-white/5 rounded-xl transition-all" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
