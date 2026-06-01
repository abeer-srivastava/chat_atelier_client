import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Home.module.css';

const Home: React.FC = () => {
  return (
    <div className={styles.page}>
      <div className={styles.bgGlow} />
      <div className={styles.bgGlow2} />

      <header className={styles.header}>
        <div className={styles.logo}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="url(#grad)" />
            <path d="M10 12h12M10 16h8M10 20h10" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="32" y2="32">
                <stop stopColor="#6366f1" />
                <stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          <span className={styles.logoText}>ChatBot</span>
        </div>
        <nav className={styles.nav}>
          <Link to="/admin" className={styles.adminLink}>
            Admin Dashboard →
          </Link>
        </nav>
      </header>

      <main className={styles.hero}>
        <div className={styles.badge}>🚀 AI-Powered Support Platform</div>
        <h1 className={styles.title}>
          Enterprise{' '}
          <span className={styles.gradient}>Chat Support</span>
        </h1>
        <p className={styles.subtitle}>
          AI-powered customer support. Instant answers. Human when you need it.
          <br />
          Built with Gemini AI, NestJS, and React.
        </p>
        <div className={styles.cta}>
          <button className={styles.primaryBtn} onClick={() => {
            const fab = document.querySelector('[data-chat-fab]') as HTMLButtonElement;
            if (fab) fab.click();
          }}>
            💬 Try the Chat Widget
          </button>
          <Link to="/admin" className={styles.secondaryBtn}>
            View Admin Panel
          </Link>
        </div>
      </main>

      <section className={styles.features}>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>⚡</div>
          <h3 className={styles.featureTitle}>Instant FAQ Resolution</h3>
          <p className={styles.featureDesc}>
            3-stage matching pipeline: keyword matching, TF-IDF similarity, and Gemini AI semantic understanding. Answers in under 500ms.
          </p>
        </div>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>🧠</div>
          <h3 className={styles.featureTitle}>Smart Escalation</h3>
          <p className={styles.featureDesc}>
            Automatic detection of frustration, unresolved queries, and explicit requests. Seamless handoff to live agents with full context.
          </p>
        </div>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>🌐</div>
          <h3 className={styles.featureTitle}>24/7 Availability</h3>
          <p className={styles.featureDesc}>
            Always-on AI support with real-time WebSocket messaging. Multi-tenant architecture for enterprise-scale deployments.
          </p>
        </div>
      </section>

      <section className={styles.techStack}>
        <h2 className={styles.techTitle}>Built With</h2>
        <div className={styles.techGrid}>
          {['NestJS', 'React', 'TypeScript', 'PostgreSQL', 'Redis', 'Socket.IO', 'Gemini AI', 'Docker'].map((tech) => (
            <div key={tech} className={styles.techBadge}>{tech}</div>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <p>Enterprise Chatbot Widget v1.0 • Built with ❤️</p>
      </footer>
    </div>
  );
};

export default Home;
