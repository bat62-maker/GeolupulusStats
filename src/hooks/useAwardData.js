import { useCallback, useEffect, useState } from 'react';
import { parseCSV } from '../utils/parseCSV';
import { parseAwardRecords } from '../utils/awards';
import { SHEET_URL_AWARDS as DEFAULT_SHEET_URL_AWARDS } from '../utils/constants';

const SHEET_URL_AWARDS = import.meta.env.VITE_SHEET_URL_AWARDS || DEFAULT_SHEET_URL_AWARDS;

export const useAwardData = (enabled) => {
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const refetch = useCallback(() => setRefreshVersion((version) => version + 1), []);

  useEffect(() => {
    if (!enabled) return undefined;
    if (!SHEET_URL_AWARDS) {
      setRecords([]);
      setError('Falta configurar VITE_SHEET_URL_AWARDS con la URL CSV de solo lectura de la hoja de recuerdos.');
      return undefined;
    }

    const controller = new AbortController();
    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(SHEET_URL_AWARDS, { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('No se pudo cargar la hoja de recuerdos.');
        const csv = await response.text();
        setRecords(parseAwardRecords(parseCSV(csv)));
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError(loadError.message || 'Error de conexión al cargar los recuerdos.');
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, [enabled, refreshVersion]);

  return { records, isLoading, error, refetch };
};
