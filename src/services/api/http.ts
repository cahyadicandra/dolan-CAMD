/**
 * Klien REST untuk Dolan-cms (docs/API.md §1).
 * - Sukses: `{ data }` (list: `{ data, meta }`)
 * - Error : `{ message, errors? }` dengan status 400/401/403/404/409/500
 */
import { API_URL } from '../../config/env';
import type { ApiErrorBody } from '../../types/api';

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

/** Token siswa (`siswaToken`) dari `POST /sesi/join`. */
export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken() {
  return authToken;
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  if (!API_URL) throw new ApiError(0, 'Alamat server belum diatur (EXPO_PUBLIC_API_URL).');

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Tidak bisa terhubung ke server. Pastikan HP satu jaringan dengan server kelas.');
  }

  const json = (await res.json().catch(() => null)) as ({ data: T } & Partial<ApiErrorBody>) | null;

  if (!res.ok) {
    throw new ApiError(res.status, json?.message || `Permintaan gagal (${res.status}).`, json?.errors);
  }
  return (json?.data ?? (undefined as unknown)) as T;
}

export const http = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
