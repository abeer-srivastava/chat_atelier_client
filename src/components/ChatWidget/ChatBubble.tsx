import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ChatMessage } from '../../types';
import styles from './ChatBubble.module.css';

interface Props {
  message: ChatMessage;
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function ChatBubble({ message }: Props) {
  const { role, content, createdAt, confidence } = message;

  const timeLabel = useMemo(() => relativeTime(createdAt), [createdAt]);

  if (role === 'SYSTEM') {
    return (
      <div className={styles.system} role="status">
        <span className={styles.systemText}>{content}</span>
      </div>
    );
  }

  const isUser = role === 'USER';
  const isAgent = role === 'AGENT';

  const bubbleClass = [
    styles.bubble,
    isUser ? styles.user : isAgent ? styles.agent : styles.bot,
  ].join(' ');

  const rowClass = [
    styles.row,
    isUser ? styles.rowRight : styles.rowLeft,
  ].join(' ');

  return (
    <div className={rowClass}>
      {/* Avatar for non-user */}
      {!isUser && (
        <div
          className={`${styles.avatar} ${isAgent ? styles.avatarAgent : styles.avatarBot}`}
          aria-hidden="true"
        >
          {isAgent ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a4 4 0 0 1 4 4v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V6a4 4 0 0 1 4-4z" />
              <rect x="4" y="10" width="16" height="10" rx="3" />
              <circle cx="9" cy="15" r="1" />
              <circle cx="15" cy="15" r="1" />
            </svg>
          )}
        </div>
      )}

      <div className={styles.bubbleWrapper}>
        <div className={bubbleClass}>
          {isUser ? (
            <p className={styles.text}>{content}</p>
          ) : (
            <div className={styles.markdown}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </div>
          )}
        </div>

        <div className={styles.meta}>
          <span className={styles.time}>{timeLabel}</span>
          {confidence !== undefined && confidence < 0.7 && (
            <span className={styles.lowConfidence} title="Low confidence">
              ⚠ Low confidence
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
