import { useState } from 'react';
import api from '../lib/api';
import type { ParkingSearchResponse, GeoResolveResponse } from '../types';

export const useParkingSearch = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ParkingSearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const search = async (address: string) => {
    setLoading(true);
    setError(null);
    try {
      // 1. Резолвим адрес в координаты через backend
      const geoRes = await api.post<GeoResolveResponse>('/geo/resolve', {
        address,
      });
      const { lat, lng } = geoRes.data;

      // 2. Ищем парковки по координатам
      const parkingRes = await api.get<ParkingSearchResponse>(
        '/parking/search',
        {
          params: { lat, lng },
        }
      );

      setResults(parkingRes.data);
    } catch (err: any) {
      console.error('Search failed:', err);
      setError('Ошибка при анализе территории. Попробуйте другой адрес.');
    } finally {
      setLoading(false);
    }
  };

  return { search, loading, results, error };
};
