import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import TrainResults from './pages/TrainResults';
import Login from './pages/Login';
import Signup from './pages/Signup';
import LiveTracking from './pages/LiveTracking';
import PNRStatus from './pages/PNRStatus';
import SeatAvailability from './pages/SeatAvailability';
import StationStatus from './pages/StationStatus';
import ProtectedRoute from './components/ProtectedRoute';

const App = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const handleAuthChange = (e) => {
      setNotification(e.detail);
      setTimeout(() => setNotification(null), 3000);
    };
    window.addEventListener('auth-change', handleAuthChange);
    return () => window.removeEventListener('auth-change', handleAuthChange);
  }, []);

  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen relative text-white">
          {/* Static Background Layer */}
          <div className="fixed inset-0 z-[-2] bg-dark"></div>
          
          {/* Animated Background Orbs (Global) */}
          <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none opacity-40">
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[120px]"></div>
          </div>

          <Navbar isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />

          <main className="pt-24 min-h-[calc(100vh-200px)]">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
                <Route path="/search" element={<ProtectedRoute><TrainResults /></ProtectedRoute>} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/live" element={<ProtectedRoute><LiveTracking /></ProtectedRoute>} />
                <Route path="/live/:trainNumber" element={<ProtectedRoute><LiveTracking /></ProtectedRoute>} />
                <Route path="/pnr" element={<ProtectedRoute><PNRStatus /></ProtectedRoute>} />
                <Route path="/pnr/:pnrNumber" element={<ProtectedRoute><PNRStatus /></ProtectedRoute>} />
                <Route path="/seat-availability" element={<ProtectedRoute><SeatAvailability /></ProtectedRoute>} />
                <Route path="/stations" element={<ProtectedRoute><StationStatus /></ProtectedRoute>} />
              </Routes>
            </AnimatePresence>
          </main>

          <Footer />

          {/* Global Notification Toast */}
          <AnimatePresence>
            {notification && (
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 50, scale: 0.9 }}
                className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[200]"
              >
                <div className="glass px-6 py-3 flex items-center gap-4 border-primary/30 shadow-2xl shadow-primary/20">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.8)]"></div>
                  <span className="text-sm font-bold tracking-tight">{notification}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
