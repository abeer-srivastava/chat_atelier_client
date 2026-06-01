import { io, type Socket } from 'socket.io-client';
import type { ChatMessage, EscalationStatus, ConnectionStatus } from '../types';

/* ============================================================
   Socket.IO typed event maps
   ============================================================ */

export interface ServerToClientEvents {
  'chat:response': (message: ChatMessage) => void;
  'chat:typing_indicator': (payload: { isTyping: boolean; sender?: string }) => void;
  'chat:agent_join': (payload: { agentName: string; agentId: string }) => void;
  'chat:agent_leave': (payload: { agentName: string }) => void;
  'chat:escalation_status': (status: EscalationStatus) => void;
  'chat:error': (payload: { code: string; message: string }) => void;
  'chat:history': (messages: ChatMessage[]) => void;
}

export interface ClientToServerEvents {
  'chat:join': (payload: { sessionId: string }) => void;
  'chat:message': (payload: { content: string; sessionId: string }) => void;
  'chat:typing': (payload: { sessionId: string; isTyping: boolean }) => void;
}

/* ============================================================
   ChatSocket — wraps a Socket.IO connection with typed API
   ============================================================ */

export class ChatSocket {
  private socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;
  private _status: ConnectionStatus = 'disconnected';
  private statusListeners: Set<(s: ConnectionStatus) => void> = new Set();

  get status(): ConnectionStatus {
    return this._status;
  }

  /* ---------- Connect ---------- */
  connect(wsUrl: string, token: string): void {
    if (this.socket?.connected) return;

    const baseUrl = wsUrl || import.meta.env.VITE_WS_URL || 'http://localhost:3001';

    this._setStatus('connecting');

    this.socket = io(`${baseUrl}/chat`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      timeout: 20000,
    }) as Socket<ServerToClientEvents, ClientToServerEvents>;

    this.socket.on('connect', () => this._setStatus('connected'));
    this.socket.on('disconnect', () => this._setStatus('disconnected'));
    this.socket.on('connect_error', () => this._setStatus('error'));
  }

  /* ---------- Disconnect ---------- */
  disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
      this._setStatus('disconnected');
    }
  }

  /* ---------- Emitters ---------- */
  joinRoom(sessionId: string): void {
    this.socket?.emit('chat:join', { sessionId });
  }

  sendMessage(sessionId: string, content: string): void {
    this.socket?.emit('chat:message', { content, sessionId });
  }

  sendTyping(sessionId: string, isTyping: boolean): void {
    this.socket?.emit('chat:typing', { sessionId, isTyping });
  }

  /* ---------- Listeners ---------- */
  onMessage(cb: (msg: ChatMessage) => void): void {
    this.socket?.on('chat:response', cb);
  }

  onTypingIndicator(cb: (p: { isTyping: boolean; sender?: string }) => void): void {
    this.socket?.on('chat:typing_indicator', cb);
  }

  onAgentJoin(cb: (p: { agentName: string; agentId: string }) => void): void {
    this.socket?.on('chat:agent_join', cb);
  }

  onAgentLeave(cb: (p: { agentName: string }) => void): void {
    this.socket?.on('chat:agent_leave', cb);
  }

  onEscalationStatus(cb: (s: EscalationStatus) => void): void {
    this.socket?.on('chat:escalation_status', cb);
  }

  onError(cb: (p: { code: string; message: string }) => void): void {
    this.socket?.on('chat:error', cb);
  }

  onHistory(cb: (msgs: ChatMessage[]) => void): void {
    this.socket?.on('chat:history', cb);
  }

  /* ---------- Status tracking ---------- */
  onStatusChange(cb: (s: ConnectionStatus) => void): () => void {
    this.statusListeners.add(cb);
    return () => {
      this.statusListeners.delete(cb);
    };
  }

  private _setStatus(s: ConnectionStatus): void {
    this._status = s;
    this.statusListeners.forEach((cb) => cb(s));
  }
}

/* Singleton for the chat widget */
export const chatSocket = new ChatSocket();
