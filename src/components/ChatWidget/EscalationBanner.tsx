import React from 'react';
import styles from './EscalationBanner.module.css';
import type { EscalationStatus } from '../../types';

interface EscalationBannerProps {
  status: EscalationStatus;
}

const EscalationBanner: React.FC<EscalationBannerProps> = ({ status }) => {
  const getStatusContent = () => {
    switch (status.state) {
      case 'PENDING_AGENT':
        return {
          icon: '⏳',
          title: 'Connecting you with an agent',
          subtitle: status.queuePosition
            ? `Queue position: ${status.queuePosition} • Est. wait: ${status.eta || '~2 min'}`
            : 'Finding the best available agent...',
          dotClass: styles.dotWaiting,
        };
      case 'AGENT_ASSIGNED':
        return {
          icon: '🙋',
          title: `${status.agentName || 'An agent'} is joining`,
          subtitle: 'Please wait a moment...',
          dotClass: styles.dotJoining,
        };
      case 'IN_PROGRESS':
        return {
          icon: '💬',
          title: `Chatting with ${status.agentName || 'Support Agent'}`,
          subtitle: 'Live conversation in progress',
          dotClass: styles.dotActive,
        };
      case 'RESOLVED':
        return {
          icon: '✅',
          title: 'Conversation resolved',
          subtitle: 'Thank you for contacting support!',
          dotClass: styles.dotResolved,
        };
      case 'TIMEOUT':
        return {
          icon: '⚠️',
          title: 'No agents available',
          subtitle: 'Please try again later or leave a message.',
          dotClass: styles.dotTimeout,
        };
      default:
        return null;
    }
  };

  const content = getStatusContent();
  if (!content) return null;

  return (
    <div className={styles.banner}>
      <div className={styles.statusRow}>
        <span className={`${styles.dot} ${content.dotClass}`} />
        <span className={styles.icon}>{content.icon}</span>
        <div className={styles.textContent}>
          <span className={styles.title}>{content.title}</span>
          <span className={styles.subtitle}>{content.subtitle}</span>
        </div>
      </div>
    </div>
  );
};

export default EscalationBanner;
