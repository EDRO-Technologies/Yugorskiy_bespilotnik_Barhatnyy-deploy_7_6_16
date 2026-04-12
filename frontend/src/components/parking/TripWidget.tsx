import React from 'react';
import { Navigation, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../../contexts/LanguageContext';
import type { TripNotification } from '../../types';

interface TripWidgetProps {
  notification: TripNotification | null;
  onStop: () => void;
  address: string;
}

export const TripWidget: React.FC<TripWidgetProps> = ({ notification, onStop, address }) => {
  const { t } = useLanguage();
  const isAlert = notification?.type === 'alert';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.95 }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-lg"
      >
        <div className={`bg-white rounded-[2rem] shadow-2xl border transition-colors duration-500 overflow-hidden ${
          isAlert ? 'border-brand-error ring-4 ring-brand-error/10' : 'border-slate-200'
        }`}>
          <div className="p-5 flex items-start gap-4">
            <div className={`p-3 rounded-2xl flex-shrink-0 ${
              isAlert ? 'bg-brand-error/10 text-brand-error animate-pulse' : 'bg-brand-primary/10 text-brand-primary'
            }`}>
              {isAlert ? <AlertTriangle className="w-6 h-6" /> : <Navigation className="w-6 h-6" />}
            </div>
            
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex justify-between items-center mb-1">
                <span className={`text-[10px] font-bold uppercase tracking-widest ${isAlert ? 'text-brand-error' : 'text-brand-primary'}`}>
                  {isAlert ? t('changeWarning') : t('activeMonitoring')}
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-success animate-pulse" />
                  Live
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 truncate">{address}</h4>
              <p className={`text-xs mt-1 font-medium leading-relaxed ${isAlert ? 'text-brand-error' : 'text-slate-500'}`}>
                {notification?.message || t('waitingData')}
              </p>
            </div>

            <button 
              onClick={onStop}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 group"
              title={t('stop')}
            >
              <X className="w-5 h-5 group-hover:text-slate-600" />
            </button>
          </div>
          
          {/* Subtle Progress Bar */}
          <div className="h-1.5 w-full bg-slate-100">
            <motion.div 
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 120, ease: "linear" }}
              className={`h-full ${isAlert ? 'bg-brand-error' : 'bg-brand-primary'}`}
            />
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

