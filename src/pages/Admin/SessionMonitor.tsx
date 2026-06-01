import React from 'react';
import styles from './SessionMonitor.module.css';

const SessionMonitor: React.FC = () => {
  const sessions = [
    { id: 'demo-1', status: 'ACTIVE', userRef: 'user-123', createdAt: new Date().toISOString(), messageCount: 5 },
    { id: 'demo-2', status: 'ESCALATED', userRef: 'user-456', createdAt: new Date(Date.now() - 300000).toISOString(), messageCount: 12 },
    { id: 'demo-3', status: 'RESOLVED', userRef: 'user-789', createdAt: new Date(Date.now() - 3600000).toISOString(), messageCount: 8 },
  ];

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'ACTIVE': return styles.statusActive;
      case 'ESCALATED': return styles.statusEscalated;
      case 'RESOLVED': return styles.statusResolved;
      case 'ABANDONED': return styles.statusAbandoned;
      default: return '';
    }
  };

  const timeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className={styles.monitor}>
      <div className={styles.header}>
        <div className={styles.liveIndicator}>
          <span className={styles.liveDot} />
          <span>Live Updates</span>
        </div>
      </div>

      <div className={styles.sessionList}>
        {sessions.map(session => (
          <div key={session.id} className={styles.sessionCard}>
            <div className={styles.sessionHeader}>
              <span className={styles.sessionId}>{session.id.slice(0, 8)}...</span>
              <span className={`${styles.statusBadge} ${getStatusClass(session.status)}`}>
                {session.status}
              </span>
            </div>
            <div className={styles.sessionMeta}>
              <span>👤 {session.userRef || 'Anonymous'}</span>
              <span>💬 {session.messageCount} messages</span>
              <span>🕐 {timeAgo(session.createdAt)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SessionMonitor;
