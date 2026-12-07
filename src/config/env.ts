/**
 * Konfigurasi koneksi ke backend Dolan-cms.
 *
 * Isi `EXPO_PUBLIC_API_URL` di file `.env` (lihat `.env.example`), contoh:
 *   EXPO_PUBLIC_API_URL=http://192.168.1.10:5000/api
 * Di HP pakai IP LAN laptop yang menjalankan server, bukan `localhost`.
 *
 * Kalau kosong, aplikasi berjalan dengan data simulasi (mock), seperti sebelumnya.
 */
const rawApiUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');

export const API_URL = rawApiUrl;

/** socket.io berada di origin yang sama dengan REST (`/socket.io`), tanpa akhiran `/api`. */
export const SOCKET_URL = rawApiUrl.replace(/\/api$/, '');

export const USE_MOCK = rawApiUrl.length === 0;
