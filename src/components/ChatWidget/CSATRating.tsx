import React, { useState } from 'react';
import styles from './CSATRating.module.css';

interface CSATRatingProps {
  onSubmit: (score: number) => void;
  onDismiss: () => void;
}

const CSATRating: React.FC<CSATRatingProps> = ({ onSubmit, onDismiss }) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (rating > 0) {
      onSubmit(rating);
      setSubmitted(true);
      setTimeout(onDismiss, 2500);
    }
  };

  if (submitted) {
    return (
      <div className={styles.container}>
        <div className={styles.thankYou}>
          <div className={styles.confetti}>🎉</div>
          <h3 className={styles.thankTitle}>Thank you!</h3>
          <p className={styles.thankText}>Your feedback helps us improve.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h3 className={styles.title}>How was your experience?</h3>
        <p className={styles.subtitle}>Rate your conversation</p>
        <div className={styles.stars}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              className={`${styles.star} ${star <= (hoveredRating || rating) ? styles.active : ''}`}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              aria-label={`Rate ${star} out of 5`}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill={star <= (hoveredRating || rating) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </button>
          ))}
        </div>
        <div className={styles.labels}>
          <span>Poor</span>
          <span>Excellent</span>
        </div>
        <div className={styles.actions}>
          <button className={styles.submitBtn} onClick={handleSubmit} disabled={rating === 0}>
            Submit Rating
          </button>
          <button className={styles.skipBtn} onClick={onDismiss}>
            Skip
          </button>
        </div>
      </div>
    </div>
  );
};

export default CSATRating;
