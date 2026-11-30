import { useCallback, useEffect, useState } from 'react';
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

  const fetchAll = useCallback(async () => {
    try {
      const [profile, liveSessions, practiceModules, notifications] =
        await Promise.all([
          getProfileStats(),
          getLiveSessions(),
          getPracticeModules(),
          getNotifications(),
        ]);

      setError(null);
      setData({
        profile,
        liveSessions,
        practiceModules,
        unreadNotificationsCount: notifications.filter((n) => !n.isRead).length,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memuat data beranda.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshLiveSessions = useCallback(async () => {
    try {
      const liveSessions = await getLiveSessions();
      setData((prev) => (prev ? { ...prev, liveSessions } : prev));
    } catch {
      // Abaikan error polling latar belakang agar UI tetap stabil
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      getProfileStats(),
      getLiveSessions(),
      getPracticeModules(),
      getNotifications(),
    ])
      .then(([profile, liveSessions, practiceModules, notifications]) => {
        if (!active) return;
        setError(null);
        setData({
          profile,
          liveSessions,
          practiceModules,
          unreadNotificationsCount: notifications.filter((n) => !n.isRead)
            .length,
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Gagal memuat data beranda.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    await fetchAll();
  }, [fetchAll]);

  return { data, loading, error, refresh, refreshLiveSessions };
}
