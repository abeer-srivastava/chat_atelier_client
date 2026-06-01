import { useRef, useEffect, useMemo } from 'react';
import type { ChatMessage } from '../../types';
import ChatBubble from './ChatBubble';
import TypingIndicator from './TypingIndicator';
import styles from './MessageList.module.css';

interface Props {
  messages: ChatMessage[];
  isTyping: boolean;
  typingSender?: string;
}

function isSameDay(a: string, b: string): boolean {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

function formatDateSeparator(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const oneDay = 86400000;

  if (diff < oneDay && d.getDate() === now.getDate()) return 'Today';
  if (diff < 2 * oneDay) return 'Yesterday';

  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export default function MessageList({ messages, isTyping, typingSender }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  /* Auto-scroll to bottom on new messages */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isTyping]);

  /* Build items with date separators */
  const items = useMemo(() => {
    const result: Array<
      | { type: 'separator'; label: string; key: string }
      | { type: 'message'; msg: ChatMessage; key: string }
    > = [];

    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      const prevMsg = i > 0 ? messages[i - 1] : null;

      if (!prevMsg || !isSameDay(prevMsg.createdAt, msg.createdAt)) {
        result.push({
          type: 'separator',
          label: formatDateSeparator(msg.createdAt),
          key: `sep-${msg.createdAt}`,
        });
      }

      result.push({ type: 'message', msg, key: msg.id });
    }

    return result;
  }, [messages]);

  const isEmpty = messages.length === 0;

  return (
    <div className={styles.container} ref={containerRef} role="log" aria-live="polite">
      {isEmpty && !isTyping && (
        <div className={styles.empty}>
          <span className={styles.wave} aria-hidden="true">👋</span>
          <h3 className={styles.emptyTitle}>Welcome!</h3>
          <p className={styles.emptyText}>
            How can we help you today? Ask us anything and we&apos;ll get you the answers you need.
          </p>
        </div>
      )}

      {items.map((item) =>
        item.type === 'separator' ? (
          <div className={styles.separator} key={item.key} role="separator">
            <span className={styles.separatorLine} aria-hidden="true" />
            <span className={styles.separatorLabel}>{item.label}</span>
            <span className={styles.separatorLine} aria-hidden="true" />
          </div>
        ) : (
          <ChatBubble key={item.key} message={item.msg} />
        ),
      )}

      {isTyping && <TypingIndicator sender={typingSender} />}

      <div ref={bottomRef} />
    </div>
  );
}
