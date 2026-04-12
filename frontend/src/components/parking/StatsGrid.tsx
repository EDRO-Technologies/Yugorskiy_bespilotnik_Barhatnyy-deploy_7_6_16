import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import type { ParkingSearchResponse, ParkingSource } from '../../types';

interface StatsGridProps {
  results: ParkingSearchResponse;
  onSelectSource: (source: ParkingSource) => void;
  selectedSourceId?: number;
}

export const StatsGrid: React.FC<StatsGridProps> = ({ results, onSelectSource, selectedSourceId }) => {
  return (
    <div className="space-y-6">
      {/* Total Count */}
      <GlassCard className="p-6 text-center" delay={0.1}>
        <div className="text-xs text-smart-gray uppercase tracking-[0.2em] mb-1 font-bold">Свободных слотов</div>
        <div className="text-7xl font-black text-smart-green drop-shadow-[0_0_15px_rgba(16,185,129,0.4)]">
          {results.total_free}
        </div>
        <div className="text-xs text-smart-gray mt-2 font-mono">Radius: 1000m | Verified</div>
      </GlassCard>

      {/* Class Distribution */}
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(results.by_class).map(([cls, count], idx) => (
          <motion.div 
            key={cls}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + idx * 0.05 }}
            className="bg-smart-blue/30 border border-white/5 rounded-xl p-3 flex items-center justify-between"
          >
            <span className="text-[10px] font-bold text-smart-gray uppercase">Class {cls}</span>
            <span className={`font-mono font-bold ${count > 0 ? 'text-smart-accent' : 'text-slate-600'}`}>
              {count}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Source List */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-smart-gray uppercase tracking-widest px-1">Источники данных</h3>
        {results.sources.map((source, idx) => (
          <button
            key={source.camera_id}
            onClick={() => onSelectSource(source)}
            className={`w-full text-left transition-all duration-300 ${
              selectedSourceId === source.camera_id ? 'scale-[1.02]' : 'hover:scale-[1.01]'
            }`}
          >
            <GlassCard 
              className={`p-4 border-l-4 ${
                selectedSourceId === source.camera_id ? 'border-l-smart-accent bg-smart-accent/5' : 'border-l-transparent'
              }`}
              delay={0.3 + idx * 0.1}
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="text-sm font-bold truncate max-w-[180px]">{source.address}</div>
                  <div className="text-[10px] text-smart-gray font-mono">{source.distance_m}m away</div>
                </div>
                <div className={`px-2 py-1 rounded text-[10px] font-bold font-mono ${
                  source.free_slots > 0 ? 'bg-smart-green/10 text-smart-green' : 'bg-smart-red/10 text-smart-red'
                }`}>
                  {source.free_slots} FREE
                </div>
              </div>
            </GlassCard>
          </button>
        ))}
      </div>
    </div>
  );
};
