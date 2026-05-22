import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Train, ArrowRight, Eye, EyeOff, Check } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

const Signup = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      login(data.data);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const pwdStrength = form.password.length >= 8 ? 'strong' : form.password.length >= 5 ? 'medium' : 'weak';
  const perks = ['Real-time train alerts', 'Save favourite routes', 'PNR tracking dashboard', 'Platform change notifications'];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-secondary/15 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-primary/15 rounded-full blur-[80px]"></div>
      </div>

      <div className="relative w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel - Perks */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="glass p-8 flex flex-col justify-between hidden lg:flex"
        >
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-br from-secondary to-orange-600 rounded-xl flex items-center justify-center">
                <Train size={22} className="text-white" />
              </div>
              <span className="text-xl font-black gradient-text">RailTracker</span>
            </div>
            <h2 className="text-3xl font-black mb-3 leading-tight">Join 2 million+ commuters</h2>
            <p className="text-slate-400 mb-8">Everything you need to track and manage your railway journeys.</p>
            <div className="space-y-4">
              {perks.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Check size={12} className="text-green-400" />
                  </div>
                  <span className="text-sm text-slate-300">{p}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass bg-white/5 border-0 p-4 rounded-2xl mt-8">
            <p className="text-sm text-slate-300 italic mb-2">"RailTracker saved me from missing my train twice this month. Best railway app in India!"</p>
            <p className="text-xs text-slate-500">— Priya Sharma, Mumbai</p>
          </div>
        </motion.div>

        {/* Right Panel - Form */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="glass p-8 shadow-2xl shadow-black/50"
        >
          <div className="text-center mb-8 lg:hidden">
            <div className="w-12 h-12 bg-gradient-to-br from-secondary to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Train size={24} className="text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-black mb-1">Create Account</h1>
          <p className="text-slate-500 text-sm mb-8">It's free. No credit card required.</p>

          {/* Error Alert */}
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-200 text-sm px-4 py-3 rounded-xl mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" required placeholder="Bipul Kumar" className="input-field pl-11" value={form.name} onChange={set('name')} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="email" required placeholder="name@example.com" className="input-field pl-11" value={form.email} onChange={set('email')} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type={showPwd ? 'text' : 'password'} required placeholder="Min. 6 characters" className="input-field pl-11 pr-11"
                  value={form.password} onChange={set('password')} />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {form.password && (
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${pwdStrength === 'strong' ? 'w-full bg-green-500' : pwdStrength === 'medium' ? 'w-2/3 bg-yellow-500' : 'w-1/3 bg-red-500'}`}></div>
                  </div>
                  <span className={`text-xs font-bold capitalize ${pwdStrength === 'strong' ? 'text-green-400' : pwdStrength === 'medium' ? 'text-yellow-400' : 'text-red-400'}`}>{pwdStrength}</span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-500">By signing up, you agree to our <a href="#" className="text-accent hover:underline">Terms of Service</a> and <a href="#" className="text-accent hover:underline">Privacy Policy</a>.</p>

            <button type="submit" disabled={loading}
              className="btn-primary w-full justify-center py-4 text-base shadow-xl disabled:opacity-60" style={{ background: 'linear-gradient(135deg, #ff6b00, #ff8c00)' }}>
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Create Free Account <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p className="text-center text-slate-500 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-light font-bold hover:underline no-underline">Sign In</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;
