import { useState, useEffect, useCallback } from 'react';
import { useChat } from '../../hooks/useChat';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import CSATRating from './CSATRating';
import EscalationBanner from './EscalationBanner';
import styles from './ChatWidget.module.css';

const OPEN_KEY = 'chat_widget_open';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(() => {
    return sessionStorage.getItem(OPEN_KEY) === 'true';
  });
  const [unreadCount, setUnreadCount] = useState(0);

  const {
    messages,
    connectionStatus,
    isTyping,
    typingSender,
    escalation,
    error,
    csatSubmitted,
    sendMessage,
    submitCsatRating,
  } = useChat();

  /* Persist open/close state */
  useEffect(() => {
    sessionStorage.setItem(OPEN_KEY, String(isOpen));
    if (isOpen) setUnreadCount(0);
  }, [isOpen]);

  /* Track unread when closed */
  useEffect(() => {
    if (!isOpen && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role !== 'USER') {
        setUnreadCount((c) => c + 1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  const toggle = useCallback(() => setIsOpen((v) => !v), []);

  const statusColor =
    connectionStatus === 'connected'
      ? 'var(--success)'
      : connectionStatus === 'connecting'
        ? 'var(--warning)'
        : 'var(--danger)';

  const statusLabel =
    connectionStatus === 'connected'
      ? 'Online'
      : connectionStatus === 'connecting'
        ? 'Connecting…'
        : 'Offline';

  const showCsat =
    escalation?.state === 'RESOLVED' && !csatSubmitted;

  return (
    <div className={styles.wrapper} role="region" aria-label="Chat support widget">
      {/* ---- Expanded Panel ---- */}
      {isOpen && (
        <div
          className={styles.panel}
          role="dialog"
          aria-label="Chat panel"
          aria-modal="false"
        >
          {/* Header */}
          <header className={styles.header}>
            <div className={styles.headerLeft}>
              <div className={styles.headerIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <div>
                <h2 className={styles.headerTitle}>Support Chat</h2>
                <div className={styles.headerStatus}>
                  <span
                    className={styles.statusDot}
                    style={{ backgroundColor: statusColor }}
                    aria-hidden="true"
                  />
                  <span className={styles.statusText}>{statusLabel}</span>
                </div>
              </div>
            </div>
            <button
              className={styles.closeBtn}
              onClick={toggle}
              aria-label="Close chat"
              type="button"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </header>

          {/* Error bar */}
          {error && (
            <div className={styles.errorBar} role="alert">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Escalation banner */}
          {escalation && escalation.state !== 'RESOLVED' && (
            <EscalationBanner escalation={escalation} />
          )}

          {/* Body */}
          <div className={styles.body}>
            <MessageList
              messages={messages}
              isTyping={isTyping}
              typingSender={typingSender}
            />
          </div>

          {/* CSAT */}
          {showCsat && (
            <CSATRating onSubmit={submitCsatRating} />
          )}

          {/* Footer */}
          <footer className={styles.footer}>
            <ChatInput
              onSend={sendMessage}
              disabled={
                connectionStatus !== 'connected' ||
                escalation?.state === 'PENDING_AGENT'
              }
            />
          </footer>
        </div>
      )}

      {/* ---- FAB ---- */}
      <button
        className={`${styles.fab} ${isOpen ? styles.fabOpen : ''}`}
        onClick={toggle}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        type="button"
      >
        <span className={styles.fabIconChat} aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </span>
        <span className={styles.fabIconClose} aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </span>

        {/* Unread badge */}
        {!isOpen && unreadCount > 0 && (
          <span className={styles.badge} aria-label={`${unreadCount} unread messages`}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
