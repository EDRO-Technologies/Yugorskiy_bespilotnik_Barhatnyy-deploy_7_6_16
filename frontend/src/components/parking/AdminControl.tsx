import React, { useState } from 'react';
import { Settings, ShieldAlert, Zap, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import api from '../../lib/api';

const ADMIN_TOKEN = 'HACK_THE_PLANET_2026';

export const AdminControl: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleOverride = async (cameraId: number, slots: number) => {
    setLoading(true);
    setStatus(null);
    try {
      await api.patch(`/internal/x-override-99/${cameraId}`, 
        { manual_free_slots: slots },
        { headers: { 'X-Admin-Token': ADMIN_TOKEN } }
      );
      setStatus(`Камера ${cameraId}: Места установлены в ${slots}`);
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      console.error('Override failed:', err);
      setStatus('Ошибка доступа. Проверьте токен.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed top-24 right-8 z-[100]">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="bg-smart-dark/80 backdrop-blur-md p-3 rounded-full border border-white/10 text-white/20 hover:text-smart-red hover:border-smart-red/50 focus-visible:ring-2 focus-visible:ring-smart-red outline-none transition-all shadow-xl group active:scale-95"
        title="Admin Override (Control Panel)"
      >
        <Settings className={`w-5 h-5 ${isOpen ? 'rotate-90 text-smart-red' : ''} transition-transform duration-500`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.9 }}
            className="absolute top-16 right-0 w-80"
          >
            <GlassCard className="p-6 border-smart-red/30 bg-slate-950/90 shadow-[0_0_40px_rgba(239,68,68,0.2)] ring-1 ring-white/5">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-smart-red/20 rounded-lg text-smart-red shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase italic tracking-tighter text-white">
                    Reality <span className="text-smart-red">Override</span>
                  </h3>
                  <p className="text-[9px] font-mono text-slate-400 uppercase">System Manipulation Interface</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-[10px] font-mono text-slate-400 uppercase flex justify-between px-1">
                    <span>Target: CAM_001 (Main)</span>
                    <Lock className="w-2.5 h-2.5 opacity-50" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => handleOverride(1, 0)}
                      disabled={loading}
                      className="bg-smart-red/10 hover:bg-smart-red/20 border border-smart-red/30 text-smart-red py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 focus-visible:ring-1 focus-visible:ring-smart-red outline-none"
                    >
                      Empty Slots (0)
                    </button>
                    <button 
                      onClick={() => handleOverride(1, 1)}
                      disabled={loading}
                      className="bg-smart-green/10 hover:bg-smart-green/20 border border-smart-green/30 text-smart-green py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 focus-visible:ring-1 focus-visible:ring-smart-green outline-none"
                    >
                      Restore (1)
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5">
                  <div className="bg-black/40 rounded-lg p-3 border border-white/5 font-mono">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-3 h-3 text-smart-accent" />
                      <span className="text-[9px] text-white/40 uppercase">Terminal Status</span>
                    </div>
                    <div className="text-[10px] text-slate-300 leading-relaxed min-h-[1.5em]">
                      {loading ? (
                        <span className="animate-pulse">Injecting reality packets...</span>
                      ) : status || 'READY FOR INTERVENTION'}
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-[8px] font-mono text-white/10 uppercase text-center tracking-[0.2em]">
                Unauthorized use is strictly prohibited by AI Council
              </p>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
