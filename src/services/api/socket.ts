/**
 * Koneksi socket.io ke Dolan-cms (docs/API.md §4).
 * `io(url, { auth: { token } })` dengan `siswaToken`. Satu koneksi untuk satu sesi.
 */
import { io, type Socket } from 'socket.io-client';
import { SOCKET_URL } from '../../config/env';
import type { SocketEmits, SocketEvents } from '../../types/api';

type ServerToClient = { [K in keyof SocketEvents]: (payload: SocketEvents[K]) => void };
type ClientToServer = { [K in keyof SocketEmits]: (payload: SocketEmits[K]) => void };

export type DolanSocket = Socket<ServerToClient, ClientToServer>;

let socket: DolanSocket | null = null;

export function connectSocket(token: string): DolanSocket {
  disconnectSocket();
  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  }) as DolanSocket;
  return socket;
}

export function getSocket(): DolanSocket | null {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}
