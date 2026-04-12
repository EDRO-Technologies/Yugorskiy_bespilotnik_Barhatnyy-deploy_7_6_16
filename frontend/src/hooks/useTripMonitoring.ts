import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import type { TripSessionResponse, TripNotification } from '../types';

export const useTripMonitoring = () => {
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [notification, setNotification] = useState<TripNotification | null>(null);
  const [isActive, setIsActive] = useState(false);

  const startTrip = async (address: string, eta: number) => {
    try {
      const res = await api.post<TripSessionResponse>(
        '/trip-monitoring/sessions',
        {
          destination_address: address,
          eta_minutes: eta,
        }
      );
      setSessionId(res.data.session_id);
      setIsActive(true);
      setNotification({
        type: 'status',
        message: 'Мониторинг активирован. Счастливого пути!',
      });
    } catch (err) {
      console.error('Failed to start trip:', err);
    }
  };

  const stopTrip = useCallback(() => {
    setIsActive(false);
    setSessionId(null);
    setNotification(null);
  }, []);

  useEffect(() => {
    let interval: any;
    if (isActive && sessionId) {
      // Polling backend для получения уведомлений
      interval = setInterval(async () => {
        try {
          const res = await api.get<TripNotification>(
            '/trip-monitoring/notifications/pull',
            {
              params: { session_id: sessionId },
            }
          );
          setNotification(res.data);
        } catch (err) {
          console.error('Failed to pull notifications:', err);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isActive, sessionId]);

  return { startTrip, stopTrip, notification, isActive };
};
