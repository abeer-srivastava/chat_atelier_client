import styles from './TypingIndicator.module.css';

interface Props {
  sender?: string;
}

export default function TypingIndicator({ sender }: Props) {
  const label = sender ? `${sender} is typing…` : 'AI is thinking…';

  return (
    <div className={styles.container} role="status" aria-label={label}>
      <div className={styles.avatar} aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a4 4 0 0 1 4 4v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V6a4 4 0 0 1 4-4z" />
          <rect x="4" y="10" width="16" height="10" rx="3" />
          <circle cx="9" cy="15" r="1" />
          <circle cx="15" cy="15" r="1" />
        </svg>
      </div>

      <div className={styles.bubble}>
        <div className={styles.dots}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
        <span className={styles.label}>{label}</span>
      </div>
    </div>
  );
}
