import React from 'react';
import { CheckCircle2, AlertCircle, Clock, MapPin, Car } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ParkingSearchResponse, TripNotification } from '../../types';

interface StatusBoardProps {
  results: ParkingSearchResponse | null;
  loading: boolean;
  notification: TripNotification | null;
}

export const StatusBoard: React.FC<StatusBoardProps> = ({ results, loading, notification }) => {
  const { t } = useLanguage();
  const isAlert = notification?.type === 'alert';

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
          <Car className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-primary w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-surface-dark">{t('analyzing')}</h3>
          <p className="text-brand-secondary">{t('pleaseWait')}</p>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-4 text-brand-secondary">
        <MapPin className="w-16 h-16 opacity-20" />
        <p className="text-lg">{t('introText')}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-6 md:p-10 space-y-8 overflow-y-auto">
      <AnimatePresence>
        {isAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-brand-error/10 border-l-4 border-brand-error p-4 rounded-r-xl flex items-start gap-4 shadow-sm"
          >
            <AlertCircle className="text-brand-error w-6 h-6 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-brand-error uppercase text-xs tracking-wider">{t('attention')}</h4>
              <p className="text-surface-dark text-sm mt-1">{notification.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Total Slots Card */}
        <div className="bg-surface-base rounded-3xl p-8 card-shadow border border-slate-100 flex flex-col items-center justify-center text-center">
          <span className="text-brand-secondary uppercase text-xs font-bold tracking-widest mb-2">{t('totalSlots')}</span>
          <div className="text-8xl font-black text-brand-success mb-2 leading-none">
            {results.total_free}
          </div>
          <div className="flex items-center gap-2 text-brand-success font-bold text-sm bg-brand-success/10 px-4 py-1 rounded-full">
            <CheckCircle2 className="w-4 h-4" />
            {t('availableNow')}
          </div>
        </div>

        {/* Classes Breakdown */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-brand-secondary uppercase tracking-widest px-2">{t('byClass')}</h3>
          <div className="space-y-3">
            {Object.entries(results.by_class).map(([cls, count]) => (
              <div key={cls} className="bg-surface-base rounded-2xl p-4 card-shadow border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                    <span className="font-bold text-brand-secondary text-sm">{cls}</span>
                  </div>
                  <span className="font-medium text-surface-dark">{t('classLabel')} {cls}</span>
                </div>
                <div className="text-xl font-bold text-brand-primary">{count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sources Map Representation (Abstract) */}
      <div className="space-y-4 pt-4">
        <h3 className="text-sm font-bold text-brand-secondary uppercase tracking-widest px-2 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          {t('nearbyZones')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.sources.map((source) => (
            <div key={source.camera_id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-brand-primary transition-all cursor-default group">
              <div className="flex justify-between items-start mb-3">
                <div className={`w-3 h-3 rounded-full ${source.free_total > 3 ? 'bg-brand-success' : source.free_total > 0 ? 'bg-brand-warning' : 'bg-brand-error'} shadow-sm`} />
                <span className="text-[10px] font-mono text-brand-secondary uppercase bg-slate-50 px-2 py-0.5 rounded">ID: {source.camera_id}</span>
              </div>
              <h4 className="font-bold text-surface-dark text-sm mb-1 group-hover:text-brand-primary transition-colors">{source.address}</h4>
              <p className="text-xs text-brand-secondary flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {source.distance_m} {t('metersFromTarget')}
              </p>
              <div className="mt-4 pt-4 border-t border-slate-50 flex items-end justify-between">
                <span className="text-[10px] text-brand-secondary uppercase font-bold tracking-tighter">{t('free')}</span>
                <span className="text-2xl font-black text-brand-primary leading-none">{source.free_total}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

