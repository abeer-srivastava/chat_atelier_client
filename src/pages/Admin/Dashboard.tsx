import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import type { AnalyticsSummary } from '../../types';
import styles from './Dashboard.module.css';

const Dashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const data = await api.getAnalytics();
        setAnalytics(data);
      } catch {
        setAnalytics({
          totalSessions: 0, activeSessions: 0, deflectionRate: 0,
          averageCsat: 0, escalationCount: 0, totalMessages: 0,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const stats = analytics ? [
    { label: 'Total Sessions', value: analytics.totalSessions, icon: '📊', color: '#6366f1' },
    { label: 'Deflection Rate', value: `${(analytics.deflectionRate * 100).toFixed(1)}%`, icon: '🎯', color: '#10b981' },
    { label: 'Avg. CSAT', value: analytics.averageCsat ? `${analytics.averageCsat.toFixed(1)}/5` : 'N/A', icon: '⭐', color: '#fbbf24' },
    { label: 'Active Sessions', value: analytics.activeSessions, icon: '🟢', color: '#06b6d4' },
  ] : [];

  if (loading) {
    return <div className={styles.loading}>Loading analytics...</div>;
  }

  return (
    <div className={styles.dashboard}>
      <div className={styles.statsGrid}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.statCard}>
            <div className={styles.statIcon}>{stat.icon}</div>
            <div className={styles.statValue} style={{ color: stat.color }}>{stat.value}</div>
            <div className={styles.statLabel}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div className={styles.panels}>
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>📈 Quick Stats</h3>
          <div className={styles.quickStats}>
            <div className={styles.quickStat}>
              <span className={styles.quickLabel}>Total Messages</span>
              <span className={styles.quickValue}>{analytics?.totalMessages || 0}</span>
            </div>
            <div className={styles.quickStat}>
              <span className={styles.quickLabel}>Escalations</span>
              <span className={styles.quickValue}>{analytics?.escalationCount || 0}</span>
            </div>
          </div>
        </div>

        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>⚡ Quick Actions</h3>
          <div className={styles.actions}>
            <a href="/admin/faqs" className={styles.actionBtn}>Add New FAQ</a>
            <a href="/admin/sessions" className={styles.actionBtn}>View Sessions</a>
            <a href="/admin/agent" className={styles.actionBtn}>Agent Console</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
