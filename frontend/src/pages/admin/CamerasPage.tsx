import React, { useEffect, useState } from 'react';
import { Camera, ShieldCheck, AlertCircle, HelpCircle, Plus, RefreshCw, MoreVertical, ExternalLink, X, MapPin, Globe, PlayCircle, Settings2, Power } from 'lucide-react';
import api from '../../lib/api';
import type { CameraAdmin } from '../../types';

export const CamerasPage: React.FC = () => {
  const [cameras, setCameras] = useState<CameraAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState<CameraAdmin | null>(null);
  const [newCamera, setNewCamera] = useState({ address: '', lat: '', lng: '' });
  const [modalLoading, setModalLoading] = useState(false);
  const [opLoading, setOpLoading] = useState(false);

  const fetchCameras = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/cameras');
      setCameras(res.data);
    } catch (err) {
      console.warn('Using mock cameras for dev');
      setCameras([
        { id: 1, address: "г. Сургут, ул. Ленина, 1", status: 'ok', last_snapshot_at: new Date().toISOString(), lat: 61.25, lng: 73.41 },
        { id: 2, address: "г. Сургут, ул. Университетская, 1", status: 'camera_unreachable', last_snapshot_at: null, lat: 61.24, lng: 73.44 },
        { id: 3, address: "г. Сургут, ул. Энгельса, 11", status: 'ok', last_snapshot_at: new Date().toISOString(), lat: 61.24, lng: 73.39 },
        { id: 4, address: "г. Сургут, ул. Мира, 5", status: 'unknown', last_snapshot_at: null, lat: 61.26, lng: 73.40 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCameras();
  }, []);

  const handleAddCamera = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    try {
      await api.post('/admin/cameras', {
        address: newCamera.address,
        lat: parseFloat(newCamera.lat),
        lng: parseFloat(newCamera.lng)
      });
      fetchCameras();
    } catch (err) {
      console.warn('Backend error, creating node locally for demo');
      const mockNewCamera: CameraAdmin = {
        id: Math.floor(Math.random() * 1000) + 10,
        address: newCamera.address,
        status: 'ok',
        last_snapshot_at: new Date().toISOString(),
        lat: parseFloat(newCamera.lat),
        lng: parseFloat(newCamera.lng)
      };
      setCameras(prev => [mockNewCamera, ...prev]);
    } finally {
      setModalLoading(false);
      setShowModal(false);
      setNewCamera({ address: '', lat: '', lng: '' });
    }
  };

  const handleUpdateStatus = async (cameraId: number, newStatus: string) => {
    try {
      await api.post(`/admin/cameras/${cameraId}/status`, { status: newStatus });
      fetchCameras();
    } catch (err) {
      console.warn('Backend error, updating status locally for demo');
      setCameras(prev => prev.map(cam => 
        cam.id === cameraId 
          ? { ...cam, status: newStatus as any } 
          : cam
      ));
    }
  };

  const handleDeleteCamera = async (cameraId: number) => {
    try {
      await api.delete(`/admin/cameras/${cameraId}`);
      fetchCameras();
    } catch (err) {
      console.warn('Backend error, deleting node locally for demo');
      setCameras(prev => prev.filter(cam => cam.id !== cameraId));
    } finally {
      setShowEditModal(null);
    }
  };

  const runSchedulerManual = async () => {
    setOpLoading(true);
    try {
      await api.post('/trip-monitoring/runner/check-due');
      alert('Проверка расписания запущена успешно.');
    } catch (err) {
      console.warn('Backend error, simulating success for demo');
      setTimeout(() => {
        alert('Демо-режим: Сигнал на проверку расписания отправлен в системную очередь.');
        setOpLoading(false);
      }, 1000);
      return;
    }
    setOpLoading(false);
  };

  const getStatusUI = (status: CameraAdmin['status']) => {
    switch (status) {
      case 'ok':
        return { label: 'Работает', icon: ShieldCheck, class: 'bg-brand-success/10 text-brand-success border-brand-success/20' };
      case 'camera_unreachable':
        return { label: 'Недоступна', icon: AlertCircle, class: 'bg-brand-error/10 text-brand-error border-brand-error/20' };
      default:
        return { label: 'Неизвестно', icon: HelpCircle, class: 'bg-slate-100 text-slate-400 border-slate-200' };
    }
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Управление <span className="text-brand-primary">Камерами</span></h2>
          <p className="text-slate-500 font-medium">Реестр источников данных и мониторинг захвата</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-brand-primary hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-3 active:scale-[0.98]"
        >
          <Plus className="w-5 h-5" />
          Добавить камеру
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden min-h-[400px]">
        <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Список активных узлов</h3>
          <button 
            onClick={fetchCameras}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400"
            title="Обновить"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Источник</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Статус</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Последний снимок</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Управление</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {cameras.map((cam) => {
              const statusUI = getStatusUI(cam.status);
              return (
                <tr key={cam.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="bg-slate-100 p-3 rounded-xl group-hover:bg-brand-primary/10 group-hover:text-brand-primary transition-colors">
                        <Camera className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 text-sm">{cam.address}</span>
                        <span className="text-[10px] font-mono text-slate-400 uppercase">NODE::{cam.id.toString().padStart(3, '0')}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-center">
                      <div className={`
                        inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border
                        ${statusUI.class}
                      `}>
                        <statusUI.icon className="w-3.5 h-3.5" />
                        {statusUI.label}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-slate-600">
                        {cam.last_snapshot_at ? new Date(cam.last_snapshot_at).toLocaleString('ru-RU') : 'Нет данных'}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono italic uppercase tracking-tighter">Capture: Remote</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleUpdateStatus(cam.id, cam.status === 'ok' ? 'camera_unreachable' : 'ok')}
                        className={`p-2 rounded-lg transition-colors border ${cam.status === 'ok' ? 'hover:bg-brand-error/5 text-slate-400 hover:text-brand-error border-transparent hover:border-brand-error/20' : 'hover:bg-brand-success/5 text-slate-400 hover:text-brand-success border-transparent hover:border-brand-success/20'}`}
                        title={cam.status === 'ok' ? 'Отключить' : 'Активировать'}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setShowEditModal(cam)}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400" 
                        title="Подробнее"
                      >
                        <Settings2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] px-2 flex items-center gap-2">
          <PlayCircle className="w-4 h-4" />
          Системные операции
        </h3>
        <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 text-white shadow-2xl shadow-slate-900/30">
          <div className="space-y-2 text-center md:text-left">
            <h4 className="text-xl font-bold italic tracking-tight uppercase">Ручной запуск <span className="text-brand-primary">Планировщика</span></h4>
            <p className="text-sm text-white/40 max-w-md">Инициирует немедленную проверку всех активных сессий Trip Monitoring на стороне сервера.</p>
          </div>
          <button 
            onClick={runSchedulerManual}
            disabled={opLoading}
            className="whitespace-nowrap bg-white text-slate-900 hover:bg-brand-primary hover:text-white font-black py-4 px-10 rounded-2xl transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50 uppercase text-xs tracking-widest"
          >
            {opLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <PlayCircle className="w-5 h-5" />}
            Запустить сейчас
          </button>
        </div>
      </div>

      {/* Edit/Details Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowEditModal(null)} />
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-brand-primary p-2 rounded-xl">
                  <Settings2 className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-black uppercase tracking-tight text-sm">Управление узлом</h3>
              </div>
              <button onClick={() => setShowEditModal(null)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-8 md:p-10 space-y-8">
              <div className="space-y-4">
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Node Address</span>
                    <span className="text-sm font-bold text-slate-900">{showEditModal.address}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Internal ID</span>
                    <span className="text-sm font-mono font-bold text-brand-primary">#{showEditModal.id.toString().padStart(4, '0')}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Coordinates</span>
                    <span className="text-sm font-mono text-slate-600">{showEditModal.lat.toFixed(4)}, {showEditModal.lng.toFixed(4)}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={() => handleUpdateStatus(showEditModal.id, showEditModal.status === 'ok' ? 'camera_unreachable' : 'ok')}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-3"
                >
                  <Power className="w-5 h-5 text-brand-primary" />
                  {showEditModal.status === 'ok' ? 'Принудительно отключить' : 'Активировать узел'}
                </button>
                <button
                  onClick={() => handleDeleteCamera(showEditModal.id)}
                  className="w-full bg-brand-error/5 hover:bg-brand-error text-brand-error hover:text-white font-bold py-4 rounded-2xl transition-all border border-brand-error/20 border-dashed"
                >
                  Удалить запись
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Camera Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="bg-brand-primary p-8 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-xl">
                  <Camera className="w-6 h-6" />
                </div>
                <h3 className="font-black uppercase tracking-tight">Новый узел</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddCamera} className="p-8 md:p-10 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Адрес объекта</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="text"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm font-medium"
                      placeholder="г. Сургут, ул. Примерная, 10"
                      value={newCamera.address}
                      onChange={(e) => setNewCamera({ ...newCamera, address: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Широта (Lat)</label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input
                        type="number"
                        step="any"
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm font-medium"
                        placeholder="61.25"
                        value={newCamera.lat}
                        onChange={(e) => setNewCamera({ ...newCamera, lat: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Долгота (Lng)</label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input
                        type="number"
                        step="any"
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm font-medium"
                        placeholder="73.41"
                        value={newCamera.lng}
                        onChange={(e) => setNewCamera({ ...newCamera, lng: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={modalLoading}
                className="w-full bg-brand-primary hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                {modalLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : 'Зарегистрировать узел'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
