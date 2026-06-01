import React from 'react';
import styles from './AgentConsole.module.css';

const AgentConsole: React.FC = () => {
  const queueItems = [
    { sessionId: 'esc-001', userRef: 'user-456', waitTime: '2m 30s', messagePreview: 'I need help with my billing issue...' },
    { sessionId: 'esc-002', userRef: 'user-789', waitTime: '1m 15s', messagePreview: 'My account seems to be locked...' },
  ];

  return (
    <div className={styles.console}>
      <div className={styles.queueSection}>
        <div className={styles.queueHeader}>
          <h3 className={styles.queueTitle}>🎧 Escalation Queue</h3>
          <span className={styles.queueCount}>{queueItems.length} waiting</span>
        </div>

        <div className={styles.queueList}>
          {queueItems.map(item => (
            <div key={item.sessionId} className={styles.queueItem}>
              <div className={styles.queueItemHeader}>
                <div>
                  <span className={styles.userId}>👤 {item.userRef}</span>
                  <span className={styles.waitTime}>⏱ {item.waitTime}</span>
                </div>
                <button className={styles.acceptBtn}>Accept</button>
              </div>
              <p className={styles.preview}>{item.messagePreview}</p>
            </div>
          ))}
          {queueItems.length === 0 && (
            <div className={styles.emptyQueue}>
              <span className={styles.emptyIcon}>✨</span>
              <p>No escalations in queue</p>
            </div>
          )}
        </div>
      </div>

      <div className={styles.chatSection}>
        <div className={styles.chatPlaceholder}>
          <span className={styles.placeholderIcon}>💬</span>
          <h3>Select a conversation</h3>
          <p>Accept an escalated session from the queue to start chatting with a customer.</p>
        </div>
      </div>
    </div>
  );
};

export default AgentConsole;
