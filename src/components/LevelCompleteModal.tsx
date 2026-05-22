import React, { useEffect, useState } from 'react';
import sounds from '../utils/audio';

interface LevelCompleteModalProps {
  stars: number;
  blocksUsed: number;
  gemsCount: number;
  totalGems: number;
  isLastLevel: boolean;
  onNextLevel: () => void;
  onRetry: () => void;
  onBackToDashboard: () => void;
}

export default function LevelCompleteModal({
  stars,
  blocksUsed,
  gemsCount,
  totalGems,
  isLastLevel,
  onNextLevel,
  onRetry,
  onBackToDashboard,
}: LevelCompleteModalProps) {
  const [animatedStars, setAnimatedStars] = useState<number>(0);

  // Play success sound and trigger star animation delays
  useEffect(() => {
    sounds.playSuccess();
    
    // Animate stars entering one by one
    const timers: NodeJS.Timeout[] = [];
    for (let i = 1; i <= stars; i++) {
      const t = setTimeout(() => {
        setAnimatedStars(i);
        sounds.playClick();
      }, i * 400);
      timers.push(t);
    }
    return () => timers.forEach(clearTimeout);
  }, [stars]);

  const getEncouragement = () => {
    if (stars === 3) {
      return "Fantastic! You wrote a super short and clean program. You're a master coder! 🏆";
    }
    if (stars === 2) {
      return "Great job! Robo reached the crystal. Try rewriting your code to use fewer blocks and get 3 stars! 🌟";
    }
    return "You solved the puzzle! Try to see if you can make it shorter or use loops for a higher score! 💪";
  };

  return (
    <div style={styles.overlay}>
      {/* Confetti Background */}
      <div style={styles.confettiContainer}>
        {Array.from({ length: 40 }).map((_, i) => {
          const size = Math.random() * 8 + 6;
          const left = Math.random() * 100;
          const delay = Math.random() * 3;
          const duration = Math.random() * 2 + 2;
          const colors = ['#a855f7', '#ff8a65', '#2ecc71', '#f1c40f', '#ff5252', '#00bcd4'];
          const color = colors[Math.floor(Math.random() * colors.length)];
          return (
            <div
              key={i}
              className="confetti"
              style={{
                left: `${left}%`,
                width: `${size}px`,
                height: `${size}px`,
                backgroundColor: color,
                animationDelay: `${delay}s`,
                animationDuration: `${duration}s`,
              }}
            />
          );
        })}
      </div>

      <div style={styles.modal} className="animate-bounce">
        <div style={styles.badge} className="animate-float">🎉</div>
        
        <h2 style={styles.title}>Mission Accomplished!</h2>
        
        {/* Animated Stars */}
        <div style={styles.starsRow}>
          {[1, 2, 3].map((num) => {
            const filled = num <= animatedStars;
            return (
              <span 
                key={num} 
                id={`modal-star-${num}`}
                style={{
                  ...styles.star,
                  transform: filled ? 'scale(1.2)' : 'scale(0.8)',
                  opacity: filled ? 1 : 0.2,
                  textShadow: filled ? '0 0 16px rgba(241, 196, 15, 0.6)' : 'none',
                }}
              >
                ⭐
              </span>
            );
          })}
        </div>

        <p style={styles.encouragement}>{getEncouragement()}</p>

        {/* Stats card */}
        <div style={styles.statsCard}>
          <div style={styles.statLine}>
            <span style={styles.statLabel}>Blocks Used:</span>
            <span style={styles.statVal}>{blocksUsed}</span>
          </div>
          
          {totalGems > 0 && (
            <div style={styles.statLine}>
              <span style={styles.statLabel}>Gems Collected:</span>
              <span style={styles.statVal}>💎 {gemsCount} / {totalGems}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={styles.actions}>
          <button 
            id="modal-dashboard-button"
            onClick={() => { sounds.playClick(); onBackToDashboard(); }}
            style={{ ...styles.btn, ...styles.btnBack }}
          >
            🗺️ Mission Map
          </button>
          
          <button 
            id="modal-retry-button"
            onClick={() => { sounds.playClick(); onRetry(); }}
            style={{ ...styles.btn, ...styles.btnRetry }}
          >
            🔄 Try Again
          </button>

          {!isLastLevel && (
            <button 
              id="modal-next-button"
              onClick={() => { sounds.playClick(); onNextLevel(); }}
              style={{ ...styles.btn, ...styles.btnNext }}
            >
              Next Mission 🚀
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(44, 62, 80, 0.6)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  confettiContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    top: 0,
    left: 0,
    pointerEvents: 'none',
    overflow: 'hidden',
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: 'var(--radius-lg)',
    padding: '40px 32px 32px 32px',
    maxWidth: '500px',
    width: '100%',
    boxShadow: 'var(--shadow-lg)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: '-36px',
    fontSize: '3.5rem',
    backgroundColor: 'var(--success-light)',
    border: '4px solid #ffffff',
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'var(--shadow-md)',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '800',
    color: 'var(--text-main)',
    marginTop: '20px',
    marginBottom: '16px',
  },
  starsRow: {
    display: 'flex',
    gap: '12px',
    marginBottom: '20px',
  },
  star: {
    fontSize: '3rem',
    transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    display: 'inline-block',
  },
  encouragement: {
    fontSize: '1rem',
    color: 'var(--text-muted)',
    lineHeight: '1.5',
    marginBottom: '24px',
    fontWeight: '500',
  },
  statsCard: {
    backgroundColor: 'var(--bg-inner)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '16px 24px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '32px',
  },
  statLine: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.95rem',
    fontWeight: '600',
  },
  statLabel: {
    color: 'var(--text-muted)',
  },
  statVal: {
    color: 'var(--text-main)',
  },
  actions: {
    display: 'flex',
    gap: '12px',
    width: '100%',
    flexWrap: 'wrap',
  },
  btn: {
    flex: 1,
    padding: '14px',
    borderRadius: 'var(--radius-md)',
    fontWeight: '700',
    fontSize: '0.95rem',
    boxShadow: 'var(--shadow-sm)',
    minWidth: '130px',
  },
  btnBack: {
    backgroundColor: 'var(--bg-app)',
    color: 'var(--text-main)',
    border: '1px solid var(--border)',
  },
  btnRetry: {
    backgroundColor: 'var(--secondary-light)',
    color: 'var(--secondary-hover)',
    border: '1px solid var(--secondary)',
  },
  btnNext: {
    backgroundColor: 'var(--primary)',
    color: '#ffffff',
  },
};
