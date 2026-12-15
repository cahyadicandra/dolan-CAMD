/**
 * Klien REST untuk DOLAN API (docs/API.md).
 * - Sukses: `{ data, pesan }`
 * - Error : `{ data: null, pesan, message?, errors? }` dengan status 400/401/403/404/409/500
 */
import { API_URL } from '../../config/env';
import type { ApiErrorBody } from '../../types/api';

const REQUEST_TIMEOUT_MS = 12_000;

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: Record<string, string>;

  constructor(status: number, message: string, errors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

let authToken: string | null = null;
/** Estimasi selisih jam server - jam HP (ms), diperbarui dari header HTTP `Date`. */
let serverClockOffsetMs = 0;

/** Token akun siswa (`siswaToken`) dari daftar/masuk. */
export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken() {
  return authToken;
}

export function getServerClockOffsetMs() {
  return serverClockOffsetMs;
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  if (!API_URL) throw new ApiError(0, 'Alamat server belum diatur (EXPO_PUBLIC_API_URL).');

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    throw new ApiError(
      0,
      isAbort
        ? 'Koneksi ke server melebihi batas waktu. Coba lagi.'
        : 'Tidak bisa terhubung ke server. Pastikan HP satu jaringan dengan server kelas.',
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const dateHeader = res.headers?.get?.('date');
  if (dateHeader) {
    const serverMs = Date.parse(dateHeader);
    if (Number.isFinite(serverMs)) {
      serverClockOffsetMs = serverMs - Date.now();
    }
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const json = (await res.json().catch(() => null)) as
    | ({ data: T; pesan?: string } & Partial<ApiErrorBody>)
    | null;

  if (!res.ok) {
    throw new ApiError(
      res.status,
      json?.pesan || json?.message || `Permintaan gagal (${res.status}).`,
      json?.errors,
    );
  }
  if (!json) {
    throw new ApiError(0, 'Respons server tidak valid. Pastikan alamat server benar.');
  }
  return json.data;
}

export const http = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
