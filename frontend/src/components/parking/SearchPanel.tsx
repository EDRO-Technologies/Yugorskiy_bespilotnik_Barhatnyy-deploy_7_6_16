import React, { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface SearchPanelProps {
  onSearch: (address: string) => void;
  loading: boolean;
}

export const SearchPanel: React.FC<SearchPanelProps> = ({ onSearch, loading }) => {
  const [address, setAddress] = useState('');
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (address.trim()) {
      onSearch(address);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <label htmlFor="address-search" className="sr-only">{t('searchHeader')}</label>
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            id="address-search"
            type="text"
            placeholder={t('searchPlaceholder')}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm font-medium text-slate-900"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={loading || !address.trim()}
          className="w-full bg-brand-primary hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-2 text-sm uppercase tracking-wider active:scale-[0.98]"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {t('searching')}
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              {t('searchButton')}
            </>
          )}
        </button>
      </form>
    </div>
  );
};

