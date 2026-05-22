import React from 'react';
import { Train, Globe, MessageCircle, Mail, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="border-t border-white/5 mt-20">
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        {/* Brand */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 bg-gradient-to-br from-primary to-primary-light rounded-xl flex items-center justify-center">
              <Train size={18} className="text-white" />
            </div>
            <span className="text-xl font-black gradient-text">RailTracker</span>
          </div>
          <p className="text-slate-500 text-sm leading-relaxed mb-6">
            India's most accurate real-time train tracking and route monitoring platform.
          </p>
          <div className="flex gap-3">
            {[Globe, MessageCircle, Mail].map((Icon, i) => (
              <button key={i} className="w-9 h-9 glass rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:border-white/20 transition-all">
                <Icon size={15} />
              </button>
            ))}
          </div>
        </div>

        {/* Links */}
        {[
          {
            title: 'Features',
            links: ['Live Status', 'Train Schedule', 'PNR Status', 'Seat Availability', 'Route Map'],
          },
          {
            title: 'Company',
            links: ['About Us', 'Blog', 'Careers', 'Press Kit', 'Contact'],
          },
          {
            title: 'Legal',
            links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Disclaimer'],
          },
        ].map((col) => (
          <div key={col.title}>
            <h5 className="text-white font-bold text-sm uppercase tracking-wider mb-5">{col.title}</h5>
            <ul className="space-y-3">
              {col.links.map((l) => (
                <li key={l}>
                  <a href="#" className="text-slate-500 text-sm hover:text-slate-200 transition-colors no-underline">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Newsletter */}
      <div className="glass p-6 flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
        <div>
          <h4 className="font-bold mb-1">Get delay alerts straight to your inbox</h4>
          <p className="text-slate-500 text-sm">Subscribe to notifications for your favourite trains.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <input placeholder="you@email.com" className="input-field flex-1 md:w-64 text-sm" />
          <button className="btn-primary text-sm px-5 py-3 whitespace-nowrap">
            Subscribe <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/5 text-xs text-slate-600">
        <p>© 2026 RailTracker India. Not an official Indian Railways product.</p>
        <div className="flex gap-2">
          <span className="px-3 py-1 glass rounded-full text-[10px] text-slate-500 border-0">
            Data: NTES • Indian Railways
          </span>
          <span className="px-3 py-1 glass rounded-full text-[10px] text-green-500 border-0 flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> All Systems Operational
          </span>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
