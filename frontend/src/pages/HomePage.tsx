import React, { useState, useEffect } from 'react';
import { Search, MapPin, Navigation, Info, Car, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SearchPanel } from '../components/parking/SearchPanel';
import { StatusBoard } from '../components/parking/StatusBoard';
import { TripWidget } from '../components/parking/TripWidget';
import { useParkingSearch } from '../hooks/useParkingSearch';
import { useTripMonitoring } from '../hooks/useTripMonitoring';
import { useLanguage } from '../contexts/LanguageContext';
import type { ParkingSource } from '../types';

export const HomePage: React.FC = () => {
  const { search, loading, results, error } = useParkingSearch();
  const { startTrip, stopTrip, notification, isActive } = useTripMonitoring();
  const { language, setLanguage, t } = useLanguage();
  const [selectedSource, setSelectedSource] = useState<ParkingSource | null>(null);

  useEffect(() => {
    if (results?.sources && results.sources.length > 0) {
      if (!selectedSource || !results.sources.find(s => s.camera_id === selectedSource.camera_id)) {
        setSelectedSource(results.sources[0]);
      }
    }
  }, [results, selectedSource]);

  const handleStartMonitoring = () => {
    if (results?.sources && results.sources.length > 0) {
      const mainSource = results.sources[0];
      startTrip(mainSource.address, 10);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-primary/10">
      {/* Friendly Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 md:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-brand-primary p-2 rounded-2xl shadow-lg shadow-brand-primary/20">
              <Car className="text-white w-6 h-6 md:w-7 md:h-7" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                {t('title').slice(0, 4)}<span className="text-brand-primary">{t('title').slice(4)}</span>
              </h1>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                {t('subtitle')}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4 md:gap-8">
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button 
                onClick={() => setLanguage('ru')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${language === 'ru' ? 'bg-white text-brand-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                RU
              </button>
              <button 
                onClick={() => setLanguage('en')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${language === 'en' ? 'bg-white text-brand-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                EN
              </button>
            </div>

            <div className="hidden sm:flex flex-col items-end border-l border-slate-100 pl-6">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('systemStatus')}</span>
              <div className="flex items-center gap-2 text-brand-success font-bold text-xs">
                <ShieldCheck className="w-4 h-4" />
                {t('statusOk')}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Sidebar: Search & Controls */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-1">{t('searchHeader')}</h2>
              <SearchPanel onSearch={search} loading={loading} />
            </div>
            
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-brand-error/5 border border-brand-error/20 rounded-2xl p-4 text-sm text-brand-error font-medium flex items-center gap-3"
                >
                  <Info className="w-5 h-5 flex-shrink-0" />
                  {t('errorSearch')}
                </motion.div>
              )}
            </AnimatePresence>

            {results && !isActive && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4"
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-lg leading-tight text-slate-900">{t('routeHeader')}</h3>
                  <p className="text-sm text-slate-500">{t('routeDescription')}</p>
                </div>
                <button
                  onClick={handleStartMonitoring}
                  className="w-full bg-brand-primary hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-lg shadow-brand-primary/25 flex items-center justify-center gap-3 group active:scale-[0.98]"
                >
                  <Navigation className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  {t('startMonitoring')}
                </button>
              </motion.div>
            )}
          </div>

          {/* Main Area: Status Visualization */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden min-h-[600px] flex flex-col">
              <div className="h-2 bg-brand-primary/5" />
              <StatusBoard results={results} loading={loading} notification={notification} />
              
              {/* Soft Footer Info */}
              <div className="px-8 py-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-4 font-medium uppercase tracking-wider">
                  <span>{t('radiusLabel')}</span>
                  <span>{t('updatedLabel')}</span>
                </div>
                <div className="font-mono bg-white px-2 py-1 rounded border border-slate-200 text-[10px]">
                  VER: 1.2.0-MVP
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Trip Overlay */}
      {isActive && (
        <TripWidget 
          notification={notification} 
          onStop={stopTrip} 
          address={results?.sources[0]?.address || ''} 
        />
      )}

      {/* Accessibility Helper */}
      <a href="#address-search" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:bg-brand-primary focus:text-white focus:p-4 focus:rounded-xl focus:z-[100]">
        {language === 'ru' ? 'Перейти к поиску' : 'Skip to search'}
      </a>
    </div>
  );
};
