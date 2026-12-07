import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/auth/authService';
import { sinkronkanAkun } from '../services/profileService';
import type { AkunSiswa, DaftarSiswaBody, MasukSiswaBody, TimId } from '../types/api';

type Status = 'memuat' | 'tamu' | 'masuk';

interface AuthContextValue {
  status: Status;
  akun: AkunSiswa | null;
  daftar(body: DaftarSiswaBody): Promise<void>;
  masuk(body: MasukSiswaBody): Promise<void>;
  keluar(): Promise<void>;
  gabungKelas(kodeKelas: string): Promise<AkunSiswa>;
  keluarKelas(): Promise<void>;
  gabungTim(timId: TimId): Promise<AkunSiswa>;
  keluarTim(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/** Sesi akun siswa. Status `memuat` selama token tersimpan dipulihkan. */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('memuat');
  const [akun, setAkun] = useState<AkunSiswa | null>(null);

  useEffect(() => {
    let aktif = true;
    authService
      .pulihkan()
      .then((a) => {
        if (!aktif) return;
        setAkun(a);
        setStatus(a ? 'masuk' : 'tamu');
      })
      .catch(() => aktif && setStatus('tamu'));
    return () => {
      aktif = false;
    };
  }, []);

  // Profil siswa (nama, kelas, sekolah) selalu mengikuti akun yang sedang masuk
  useEffect(() => {
    sinkronkanAkun(akun);
  }, [akun]);

  const daftar = useCallback(async (body: DaftarSiswaBody) => {
    const a = await authService.daftar(body);
    setAkun(a);
    setStatus('masuk');
  }, []);

  const masuk = useCallback(async (body: MasukSiswaBody) => {
    const a = await authService.masuk(body);
    setAkun(a);
    setStatus('masuk');
  }, []);

  const keluar = useCallback(async () => {
    await authService.keluar();
    setAkun(null);
    setStatus('tamu');
  }, []);

  const gabungKelas = useCallback(async (kodeKelas: string) => {
    const a = await authService.gabungKelas(kodeKelas);
    setAkun(a);
    return a;
  }, []);

  const keluarKelas = useCallback(async () => {
    setAkun(await authService.keluarKelas());
  }, []);

  const gabungTim = useCallback(async (timId: TimId) => {
    const a = await authService.gabungTim(timId);
    setAkun(a);
    return a;
  }, []);

  const keluarTim = useCallback(async () => {
    setAkun(await authService.keluarTim());
  }, []);

  const value = useMemo(
    () => ({ status, akun, daftar, masuk, keluar, gabungKelas, keluarKelas, gabungTim, keluarTim }),
    [status, akun, daftar, masuk, keluar, gabungKelas, keluarKelas, gabungTim, keluarTim],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
