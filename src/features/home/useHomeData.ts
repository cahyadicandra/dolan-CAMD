import { useCallback, useEffect, useRef, useState } from 'react';
import { applyStoredProgress } from '../practice/practiceStorage';
import {
  getLiveSessions,
  getNotifications,
  getPracticeModules,
  getProfileStats,
} from '../../services/homeService';
import type { HomeData } from '../../types/home';

interface UseHomeDataResult {
  data: HomeData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  refreshLiveSessions: () => Promise<void>;
}

export function useHomeData(): UseHomeDataResult {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchAll = useCallback(async () => {
    try {
      const [profile, liveSessions, rawModules, notifications] =
        await Promise.all([
          getProfileStats(),
          getLiveSessions(),
          getPracticeModules(),
          getNotifications(),
        ]);
      const practiceModules = await applyStoredProgress(rawModules);

      if (!mountedRef.current) return;
      setError(null);
      setData({
        profile,
        liveSessions,
        practiceModules,
        unreadNotificationsCount: notifications.filter((n) => !n.isRead).length,
      });
    } catch (err) {
      if (!mountedRef.current) return;
      setError(
        err instanceof Error ? err.message : 'Gagal memuat data beranda.',
      );
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  const refreshLiveSessions = useCallback(async () => {
    try {
      const liveSessions = await getLiveSessions();
      if (!mountedRef.current) return;
      setData((prev) => (prev ? { ...prev, liveSessions } : prev));
    } catch {
      // Abaikan error polling latar belakang agar UI tetap stabil
    }
  }, []);

  return { data, loading, error, refresh: fetchAll, refreshLiveSessions };
}
