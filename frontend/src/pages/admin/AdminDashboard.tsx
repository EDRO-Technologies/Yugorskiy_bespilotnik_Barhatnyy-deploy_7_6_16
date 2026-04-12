import React, { useEffect, useState } from 'react';
import { Users, Camera, BarChart3, TrendingUp, Zap, ShieldCheck, AlertCircle, MapPin, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import api from '../../lib/api';
import type { AdminStatsRequests, AdminStatsAvailability } from '../../types';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStatsRequests | null>(null);
  const [availability, setAvailability] = useState<AdminStatsAvailability>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [statsRes, availabilityRes] = await Promise.all([
        api.get('/admin/stats/requests'),
        api.get('/admin/stats/availability')
      ]);
      setStats(statsRes.data);
      setAvailability(availabilityRes.data);
    } catch (err) {
      setError('Не удалось загрузить данные дашборда.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Центр <span className="text-brand-primary">Управления</span></h2>
          <p className="text-slate-500 font-medium">Статистика системных вызовов и инференса</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-brand-success animate-pulse" />
          Синхронизация: Live
        </div>
      </div>

      {error && (
        <div className="bg-brand-error/5 border border-brand-error/20 rounded-2xl p-4 flex items-center gap-3 text-sm text-brand-error font-medium">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Всего запросов', value: stats?.total_requests || '0', icon: TrendingUp, color: 'text-brand-primary', bg: 'bg-brand-primary/10' },
          { label: 'Успешно (200 OK)', value: stats?.successful_requests || '0', icon: ShieldCheck, color: 'text-brand-success', bg: 'bg-brand-success/10' },
          { label: 'Ошибки системы', value: stats?.failed_requests || '0', icon: AlertCircle, color: 'text-brand-error', bg: 'bg-brand-error/10' },
          { label: 'Ср. Инференс', value: `${stats?.avg_inference_ms || 0}ms`, icon: Zap, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-5">
            <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1.5">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900 leading-none">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] px-2">Аналитика зон доступности</h3>
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Зона / Адрес</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Статус</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Мест</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {availability.map((zone) => (
                  <tr key={zone.zone_id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 text-sm">{zone.address}</span>
                        <span className="text-[10px] font-mono text-slate-400 uppercase">ID: {zone.zone_id}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className={`
                        inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
                        ${zone.status === 'high' ? 'bg-brand-success/10 text-brand-success' : 'bg-brand-error/10 text-brand-error'}
                      `}>
                        {zone.status === 'high' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {zone.status === 'high' ? 'Высокая доступность' : 'Мест мало'}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right font-black text-slate-900">{zone.available_slots}</td>
                  </tr>
                ))}
                {availability.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-8 py-20 text-center text-slate-400 font-medium italic text-sm">
                      Данные о зонах отсутствуют
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white space-y-6 self-start sticky top-32 shadow-2xl shadow-slate-900/20">
          <h3 className="text-xs font-bold text-white/40 uppercase tracking-[0.2em]">Системный Лог</h3>
          <div className="font-mono text-[10px] space-y-3 opacity-80 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            <p className="text-brand-success">[OK] AUTH_SERVICE::BOOTSTRAP_COMPLETE</p>
            <p className="text-brand-primary">[INFO] TRIP_SCHEDULER::WAKE_UP</p>
            <p className="text-brand-warning">[WARN] EDGE_NODE_04::LATENCY_SPIKE (450ms)</p>
            <p className="text-slate-500">[DEBUG] CACHE_FLUSH::VO_012</p>
            <p className="text-brand-success">[OK] DB_SYNC::SNAPSHOT_STORED</p>
            <p className="text-brand-primary">[INFO] STATS_ENGINE::CALCULATE_SUCCESS</p>
            <p className="text-slate-500">[DEBUG] API_CALL::GET_AVAILABILITY</p>
          </div>
        </div>
      </div>
    </div>
  );
};
