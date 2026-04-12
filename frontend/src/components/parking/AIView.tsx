import React from 'react';
import { Camera, Activity, ShieldCheck, Crosshair, AlertCircle, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ParkingSource, TripNotification } from '../../types';

interface AIViewProps {
  source?: ParkingSource | null;
  loading?: boolean;
  notification?: TripNotification | null;
}

export const AIView: React.FC<AIViewProps> = ({ source, loading, notification }) => {
  const isAlert = notification?.type === 'alert';

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center space-y-6 relative overflow-hidden">
        {/* Animated Scanning Line */}
        <motion.div 
          initial={{ top: 0 }}
          animate={{ top: '100%' }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="absolute left-0 right-0 h-[2px] bg-smart-accent shadow-[0_0_15px_#38BDF8] z-20 opacity-50"
        />
        <Crosshair className="w-16 h-16 text-smart-accent/20 animate-spin-slow" />
        <div className="text-center space-y-2">
          <p className="text-smart-accent font-mono text-sm tracking-[0.3em] uppercase animate-pulse">Initializing Visual Core</p>
          <p className="text-slate-600 font-mono text-[10px]">Loading Weights: YOLOv8_Surgut_v2.bin</p>
        </div>
      </div>
    );
  }

  if (!source) {
    return (
      <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <Camera className="w-16 h-16 text-slate-900" />
        <p className="text-slate-700 font-medium italic font-mono text-xs tracking-widest uppercase">Waiting for telemetry input...</p>
      </div>
    );
  }

  return (
    <div className={`relative flex-1 bg-black overflow-hidden group transition-all duration-700 ${isAlert ? 'ring-4 ring-inset ring-smart-red/50 shadow-[0_0_50px_rgba(239,68,68,0.3)]' : ''}`}>
      {/* CRT Scanline Effect */}
      <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_2px,3px_100%] animate-scan" />
      
      <AnimatePresence>
        {isAlert && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 pointer-events-none overflow-hidden"
          >
            {/* Glitch Overlay */}
            <motion.div 
              animate={{ 
                x: [0, -5, 5, -2, 2, 0],
                opacity: [0.3, 0.5, 0.2, 0.6, 0.3]
              }}
              transition={{ repeat: Infinity, duration: 0.2 }}
              className="absolute inset-0 bg-smart-red/5 mix-blend-overlay" 
            />
            
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-smart-red text-white px-10 py-5 rounded-sm font-black uppercase tracking-[0.4em] shadow-[0_0_60px_rgba(239,68,68,0.6)] flex flex-col items-center gap-2 border-y-4 border-white/30 backdrop-blur-md"
              >
                <div className="flex items-center gap-4">
                  <AlertCircle className="w-8 h-8 animate-pulse" />
                  <span className="text-xl">CRITICAL_EVENT</span>
                  <ArrowUpRight className="w-8 h-8" />
                </div>
                <div className="text-[10px] font-mono tracking-[0.8em] opacity-70">REROUTING_PROTOCOL_ALPHA</div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Yard Image */}
      <img 
        src="https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&q=80&w=1200" 
        alt={`Вид с камеры ${source.camera_id}: ${source.address}`}
        className={`w-full h-full object-cover opacity-40 transition-all duration-[2000ms] group-hover:scale-105 ${isAlert ? 'grayscale contrast-125 sepia-[.3] hue-rotate-[320deg]' : ''}`}
      />
      
      {/* HUD Layer: Top Info */}
      <div className="absolute top-6 left-6 z-20 space-y-3" role="status" aria-label="Статус камеры">
        <div className="bg-black/80 backdrop-blur-md border border-white/10 rounded-sm px-4 py-2 font-mono flex items-center gap-4 shadow-xl">
          <div className="relative">
            <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
            <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-red-600 animate-ping opacity-75" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold tracking-widest text-white/90">LIVE_FEED::NODE_{source.camera_id.toString().padStart(3, '0')}</span>
            <span className="text-[8px] text-white/40 tracking-[0.2em]">{new Date().toISOString().split('T')[1].split('.')[0]} // GMT+5</span>
          </div>
        </div>
      </div>

      {/* SVG AI Overlay */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none z-10" 
        viewBox="0 0 1000 1000"
        role="img"
        aria-label="Схема парковочных мест"
      >
        <defs>
          <filter id="glow-heavy">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <pattern id="diagonal-stripe" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="white" strokeWidth="2" strokeOpacity="0.1" />
          </pattern>
        </defs>

        {/* Slot 1: Dynamic */}
        <g filter="url(#glow-heavy)">
          <motion.path 
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.5, ease: "circOut" }}
            d="M 200,300 L 400,300 L 420,450 L 180,450 Z" 
            fill={source.free_slots > 0 ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.15)"} 
            stroke={source.free_slots > 0 ? "#10B981" : "#EF4444"} 
            strokeWidth="3"
            strokeDasharray={source.free_slots > 0 ? "none" : "10 5"}
          />
          {source.free_slots === 0 && (
            <path d="M 200,300 L 400,300 L 420,450 L 180,450 Z" fill="url(#diagonal-stripe)" />
          )}
          <motion.text 
            x="210" y="325" 
            className={`font-mono text-[14px] font-black tracking-tighter ${source.free_slots > 0 ? 'fill-smart-green' : 'fill-smart-red'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {source.free_slots > 0 ? '>>> AVAILABLE_01' : '!!! OCCUPIED'}
          </motion.text>
        </g>

        {/* Tactical Crosshair Overlay */}
        <g stroke="white" strokeWidth="0.5" strokeOpacity="0.1">
          <line x1="500" y1="0" x2="500" y2="1000" />
          <line x1="0" y1="500" x2="1000" y2="500" />
          <circle cx="500" cy="500" r="100" fill="none" />
          <circle cx="500" cy="500" r="200" fill="none" />
        </g>

        {/* Slot 2: Always Occupied */}
        <g opacity="0.6">
          <path 
            d="M 450,300 L 650,300 L 670,450 L 430,450 Z" 
            fill="rgba(239, 68, 68, 0.2)" 
            stroke="#EF4444" 
            strokeWidth="1"
            strokeDasharray="4 2"
          />
          <text x="460" y="325" className="fill-smart-red font-mono text-[10px]">ID_042::STATIC</text>
        </g>
      </svg>

      {/* Grid Lines Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* Corner Brackets */}
      <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-white/20 rounded-tr-lg" />
      <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-white/20 rounded-bl-lg" />

      {/* Bottom Telemetry */}
      <div className="absolute bottom-6 left-6 flex items-center gap-4 font-mono text-[9px] text-white/40 uppercase tracking-[0.2em]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3 h-3 text-smart-green" />
          Neural Integrity: Validated
        </div>
        <span>CRC32: 0xFD42A1</span>
      </div>
    </div>
  );
};
