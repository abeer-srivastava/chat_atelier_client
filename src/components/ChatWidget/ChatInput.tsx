import {
  useState,
  useRef,
  useCallback,
  type KeyboardEvent,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import styles from './ChatInput.module.css';

interface Props {
  onSend: (content: string) => void;
  disabled?: boolean;
}

const MAX_CHARS = 2000;
const SHOW_COUNT_THRESHOLD = 1800;

export default function ChatInput({ onSend, disabled = false }: Props) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, []);

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      const v = e.target.value;
      if (v.length <= MAX_CHARS) {
        setValue(v);
        requestAnimationFrame(adjustHeight);
      }
    },
    [adjustHeight],
  );

  const handleSubmit = useCallback(
    (e?: FormEvent) => {
      e?.preventDefault();
      const trimmed = value.trim();
      if (!trimmed || disabled) return;
      onSend(trimmed);
      setValue('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    },
    [value, disabled, onSend],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit],
  );

  const isEmpty = value.trim().length === 0;
  const showCount = value.length >= SHOW_COUNT_THRESHOLD;
  const remaining = MAX_CHARS - value.length;

  return (
    <form className={styles.container} onSubmit={handleSubmit}>
      <div className={styles.inputRow}>
        <textarea
          ref={textareaRef}
          className={styles.textarea}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type your message…"
          disabled={disabled}
          rows={1}
          aria-label="Chat message input"
          maxLength={MAX_CHARS}
        />

        <button
          className={`${styles.sendBtn} ${!isEmpty && !disabled ? styles.sendBtnActive : ''}`}
          type="submit"
          disabled={isEmpty || disabled}
          aria-label="Send message"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>

      {showCount && (
        <div
          className={`${styles.charCount} ${remaining < 50 ? styles.charCountDanger : ''}`}
          aria-live="polite"
        >
          {remaining} characters remaining
        </div>
      )}
    </form>
  );
}
