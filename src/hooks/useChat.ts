import { useReducer, useEffect, useCallback, useRef } from 'react';
import { chatSocket } from '../services/socket';
import { api } from '../services/api';
import { useSession } from './useSession';
import type {
  ChatMessage,
  Session,
  EscalationStatus,
  ConnectionStatus,
} from '../types';

/* ============================================================
   State & Reducer
   ============================================================ */

interface ChatState {
  messages: ChatMessage[];
  connectionStatus: ConnectionStatus;
  isTyping: boolean;
  typingSender: string | undefined;
  escalation: EscalationStatus | null;
  session: Session | null;
  error: string | null;
  csatSubmitted: boolean;
}

type ChatAction =
  | { type: 'SET_SESSION'; payload: Session }
  | { type: 'SET_MESSAGES'; payload: ChatMessage[] }
  | { type: 'ADD_MESSAGE'; payload: ChatMessage }
  | { type: 'SET_STATUS'; payload: ConnectionStatus }
  | { type: 'SET_TYPING'; payload: { isTyping: boolean; sender?: string } }
  | { type: 'SET_ESCALATION'; payload: EscalationStatus | null }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CSAT_SUBMITTED'; payload: boolean };

const initialState: ChatState = {
  messages: [],
  connectionStatus: 'disconnected',
  isTyping: false,
  typingSender: undefined,
  escalation: null,
  session: null,
  error: null,
  csatSubmitted: false,
};

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'SET_SESSION':
      return { ...state, session: action.payload };
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };
    case 'SET_STATUS':
      return { ...state, connectionStatus: action.payload };
    case 'SET_TYPING':
      return {
        ...state,
        isTyping: action.payload.isTyping,
        typingSender: action.payload.sender,
      };
    case 'SET_ESCALATION':
      return { ...state, escalation: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_CSAT_SUBMITTED':
      return { ...state, csatSubmitted: action.payload };
    default:
      return state;
  }
}

/* ============================================================
   Hook
   ============================================================ */

const TENANT_ID = import.meta.env.VITE_TENANT_ID || 'default-tenant';

export function useChat() {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const { getSession, saveSession, clearSession } = useSession();
  const mountedRef = useRef(true);

  /* ---- initialise session & socket ---- */
  const initSession = useCallback(async () => {
    try {
      let session = getSession();

      if (!session) {
        session = await api.createSession(TENANT_ID);
        saveSession(session);
      }

      dispatch({ type: 'SET_SESSION', payload: session });

      /* Fetch history */
      try {
        const history = await api.getMessages(session.sessionId);
        if (mountedRef.current) {
          dispatch({ type: 'SET_MESSAGES', payload: history });
        }
      } catch {
        /* no history yet – that's fine */
      }

      /* Connect socket */
      chatSocket.connect(session.wsUrl, session.token);
      chatSocket.joinRoom(session.sessionId);

      /* Wire up listeners */
      chatSocket.onMessage((msg) => {
        if (mountedRef.current) {
          dispatch({ type: 'ADD_MESSAGE', payload: msg });
          dispatch({ type: 'SET_TYPING', payload: { isTyping: false } });
        }
      });

      chatSocket.onTypingIndicator((p) => {
        if (mountedRef.current) {
          dispatch({ type: 'SET_TYPING', payload: p });
        }
      });

      chatSocket.onEscalationStatus((s) => {
        if (mountedRef.current) {
          dispatch({ type: 'SET_ESCALATION', payload: s });
        }
      });

      chatSocket.onAgentJoin(({ agentName }) => {
        if (mountedRef.current) {
          dispatch({
            type: 'ADD_MESSAGE',
            payload: {
              id: `sys-${Date.now()}`,
              sessionId: session!.sessionId,
              role: 'SYSTEM',
              content: `${agentName} has joined the conversation.`,
              createdAt: new Date().toISOString(),
            },
          });
          dispatch({
            type: 'SET_ESCALATION',
            payload: { state: 'IN_PROGRESS', agentName },
          });
        }
      });

      chatSocket.onAgentLeave(({ agentName }) => {
        if (mountedRef.current) {
          dispatch({
            type: 'ADD_MESSAGE',
            payload: {
              id: `sys-${Date.now()}`,
              sessionId: session!.sessionId,
              role: 'SYSTEM',
              content: `${agentName} has left the conversation.`,
              createdAt: new Date().toISOString(),
            },
          });
          dispatch({ type: 'SET_ESCALATION', payload: null });
        }
      });

      chatSocket.onHistory((msgs) => {
        if (mountedRef.current) {
          dispatch({ type: 'SET_MESSAGES', payload: msgs });
        }
      });

      chatSocket.onError(({ message }) => {
        if (mountedRef.current) {
          dispatch({ type: 'SET_ERROR', payload: message });
        }
      });

      const unsubStatus = chatSocket.onStatusChange((s) => {
        if (mountedRef.current) {
          dispatch({ type: 'SET_STATUS', payload: s });
        }
      });

      return unsubStatus;
    } catch (err) {
      if (mountedRef.current) {
        dispatch({
          type: 'SET_ERROR',
          payload: err instanceof Error ? err.message : 'Failed to initialise chat',
        });
      }
    }
  }, [getSession, saveSession]);

  /* ---- mount / unmount ---- */
  useEffect(() => {
    mountedRef.current = true;
    let cleanupStatus: (() => void) | undefined;

    initSession().then((unsub) => {
      if (typeof unsub === 'function') cleanupStatus = unsub;
    });

    return () => {
      mountedRef.current = false;
      cleanupStatus?.();
      chatSocket.disconnect();
    };
  }, [initSession]);

  /* ---- sendMessage ---- */
  const sendMessage = useCallback(
    (content: string) => {
      if (!state.session || !content.trim()) return;

      const userMessage: ChatMessage = {
        id: `local-${Date.now()}`,
        sessionId: state.session.sessionId,
        role: 'USER',
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };

      dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
      chatSocket.sendMessage(state.session.sessionId, content.trim());
    },
    [state.session],
  );

  /* ---- submitCsatRating ---- */
  const submitCsatRating = useCallback(
    async (rating: number) => {
      if (!state.session) return;
      try {
        await api.submitCsat(state.session.sessionId, rating);
        dispatch({ type: 'SET_CSAT_SUBMITTED', payload: true });
      } catch {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to submit rating.' });
      }
    },
    [state.session],
  );

  /* ---- resetSession ---- */
  const resetSession = useCallback(() => {
    chatSocket.disconnect();
    clearSession();
    dispatch({ type: 'SET_SESSION', payload: null as unknown as Session });
    dispatch({ type: 'SET_MESSAGES', payload: [] });
    dispatch({ type: 'SET_CSAT_SUBMITTED', payload: false });
    dispatch({ type: 'SET_ESCALATION', payload: null });
    initSession();
  }, [clearSession, initSession]);

  return {
    messages: state.messages,
    connectionStatus: state.connectionStatus,
    isTyping: state.isTyping,
    typingSender: state.typingSender,
    escalation: state.escalation,
    session: state.session,
    error: state.error,
    csatSubmitted: state.csatSubmitted,
    sendMessage,
    submitCsatRating,
    resetSession,
  };
}
