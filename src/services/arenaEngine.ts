import type {
  AnswerSubmitPayload,
  Room,
  RoomErrorReason,
  RoomJoinPayload,
} from '../types/speed';

export type JoinResult =
  | { ok: true; room: Room }
  | { ok: false; reason: RoomErrorReason | string; message: string };

/**
 * Mesin permainan yang dipakai ArenaContext. Ada dua implementasi:
 * - `speedMockScenario` (simulasi lokal, tanpa server)
 * - `cmsArenaEngine` (Dolan-cms: REST + socket.io sesuai docs/API.md)
 *
 * Keduanya memancarkan event internal yang sama:
 * room:joined, room:state, room:error, question:show, question:result,
 * leaderboard:show, room:finished.
 */
export interface ArenaEngine {
  joinRoom(payload: RoomJoinPayload): Promise<JoinResult>;
  submitAnswer(payload: AnswerSubmitPayload): void;
  leaveRoom(): void;
  on(event: string, handler: (data: any) => void): () => void;
  off(event: string, handler: (data: any) => void): void;
}

type Handler = (data: any) => void;

/** Event emitter kecil yang aman di Hermes/web. */
export class Emitter {
  private listeners = new Map<string, Set<Handler>>();

  on(event: string, handler: Handler) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(handler);
    return () => this.off(event, handler);
  }

  off(event: string, handler: Handler) {
    this.listeners.get(event)?.delete(handler);
  }

  emit(event: string, payload: unknown) {
    this.listeners.get(event)?.forEach((fn) => {
      try {
        fn(payload);
      } catch (err) {
        console.error(`Listener ${event} gagal:`, err);
      }
    });
  }
}
