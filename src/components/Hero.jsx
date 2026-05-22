import React from 'react';
import { motion } from 'framer-motion';

const Hero = () => {
  return (
    <div className="text-center mb-16 animate-fade-in">
      <motion.h2 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"
      >
        Track Your Journey <br />
        <span className="gradient-text">In Real-Time</span>
      </motion.h2>
      <p className="text-text-muted text-lg md:text-xl max-w-2xl mx-auto mb-10">
        Accurate live train locations, station updates, and delay predictions for Indian Railways.
      </p>
    </div>
  );
};

export default Hero;
