import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { Car, Mail, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';

export const ForgotPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/auth/forgot-password', { email });
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка. Проверьте правильность email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-brand-primary p-8 flex flex-col items-center text-white relative">
          <button 
            onClick={() => navigate('/login')}
            className="absolute left-6 top-1/2 -translate-y-1/2 p-2 hover:bg-white/20 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="bg-white/20 p-3 rounded-2xl mb-4">
            <Car className="w-10 h-10" />
          </div>
          <h1 className="text-xl font-black tracking-tight uppercase">Восстановление</h1>
        </div>

        <div className="p-8 md:p-10">
          {success ? (
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <div className="bg-brand-success/10 p-4 rounded-full">
                  <CheckCircle2 className="w-12 h-12 text-brand-success" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">Инструкции отправлены</h3>
                <p className="text-sm text-slate-500">Проверьте вашу почту {email} для сброса пароля.</p>
              </div>
              <button
                onClick={() => navigate('/login')}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl transition-all"
              >
                Вернуться ко входу
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <p className="text-sm text-slate-500 text-center px-4">
                Введите ваш email, и мы отправим вам ссылку для восстановления доступа.
              </p>

              {error && (
                <div className="bg-brand-error/5 border border-brand-error/20 rounded-2xl p-4 flex items-center gap-3 text-sm text-brand-error font-medium">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="email"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm font-medium"
                    placeholder="admin@dvorparking.ai"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-primary hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-2 text-sm uppercase tracking-wider active:scale-[0.98]"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : 'Отправить ссылку'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
