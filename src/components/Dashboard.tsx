import React from 'react';
import { Level } from '../types/game';
import sounds from '../utils/audio';

interface DashboardProps {
  levels: Level[];
  completedLevels: Record<number, { stars: number }>;
  onSelectLevel: (levelId: number) => void;
}

export default function Dashboard({ levels, completedLevels, onSelectLevel }: DashboardProps) {
  // Level is unlocked if it's the first level or the previous one is completed
  const isLevelUnlocked = (levelId: number) => {
    if (levelId === 1) return true;
    return !!completedLevels[levelId - 1];
  };

  const totalStars = Object.values(completedLevels).reduce((acc, curr) => acc + curr.stars, 0);
  const maxStars = levels.length * 3;

  const handleSelectLevel = (levelId: number) => {
    if (isLevelUnlocked(levelId)) {
      sounds.playClick();
      onSelectLevel(levelId);
    } else {
      sounds.playError();
    }
  };

  return (
    <div style={styles.container}>
      {/* Header Banner */}
      <header style={styles.header}>
        <div style={styles.logoArea}>
          <div style={styles.robotAvatar} className="animate-float">
            {/* Robo face svg */}
            <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="10" y="15" width="40" height="30" rx="8" fill="#6c5ce7" stroke="#ffffff" strokeWidth="3" />
              <rect x="20" y="5" width="20" height="10" rx="3" fill="#ff8a65" />
              <line x1="30" y1="10" x2="30" y2="15" stroke="#ff8a65" strokeWidth="4" />
              <circle cx="30" cy="5" r="4" fill="#ffeb3b" />
              {/* Eyes */}
              <circle cx="23" cy="30" r="4" fill="#ffffff" />
              <circle cx="23" cy="30" r="1.5" fill="#2c3e50" />
              <circle cx="37" cy="30" r="4" fill="#ffffff" />
              <circle cx="37" cy="30" r="1.5" fill="#2c3e50" />
              {/* Mouth */}
              <path d="M24 38 C24 38, 30 42, 36 38" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
              {/* Cheeks */}
              <circle cx="17" cy="34" r="2.5" fill="#ff5252" opacity="0.6" />
              <circle cx="43" cy="34" r="2.5" fill="#ff5252" opacity="0.6" />
            </svg>
          </div>
          <div>
            <h1 style={styles.title}>Coding Quest!</h1>
            <p style={styles.subtitle}>Help Robo find the magic crystals and learn to code!</p>
          </div>
        </div>

        {/* Progress Board */}
        <div style={styles.statsCard} className="glass-panel">
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Total Stars</span>
            <span style={styles.statValue}>
              ⭐ {totalStars} / {maxStars}
            </span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Missions</span>
            <span style={styles.statValue}>
              🚀 {Object.keys(completedLevels).length} / {levels.length}
            </span>
          </div>
        </div>
      </header>

      {/* Grid of levels */}
      <main style={styles.gridSection}>
        <h2 style={styles.sectionHeading}>Select a Mission</h2>
        
        <div style={styles.levelGrid}>
          {levels.map((level) => {
            const unlocked = isLevelUnlocked(level.id);
            const stats = completedLevels[level.id];
            
            return (
              <div 
                key={level.id} 
                id={`level-card-${level.id}`}
                style={{
                  ...styles.card,
                  ...(unlocked ? styles.cardUnlocked : styles.cardLocked),
                }}
                onClick={() => handleSelectLevel(level.id)}
              >
                {/* Lock Badge */}
                {!unlocked && (
                  <div style={styles.lockOverlay}>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  </div>
                )}

                {/* Card Header info */}
                <div style={styles.cardHeader}>
                  <span style={{
                    ...styles.difficulty,
                    backgroundColor: level.difficulty === 'easy' ? 'var(--success-light)' : level.difficulty === 'medium' ? 'var(--warning-light)' : 'var(--danger-light)',
                    color: level.difficulty === 'easy' ? 'var(--success-hover)' : level.difficulty === 'medium' ? 'var(--warning-hover)' : 'var(--danger-hover)',
                  }}>
                    {level.difficulty.toUpperCase()}
                  </span>
                  
                  {stats && (
                    <div style={styles.starsContainer}>
                      {[1, 2, 3].map((star) => (
                        <span key={star} style={styles.star}>
                          {star <= stats.stars ? '⭐' : '☆'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <h3 style={styles.cardTitle}>{level.title}</h3>
                <p style={styles.cardDesc}>{level.description}</p>

                <button 
                  id={`play-button-${level.id}`}
                  disabled={!unlocked}
                  style={{
                    ...styles.playBtn,
                    ...(unlocked ? styles.playBtnActive : styles.playBtnDisabled),
                  }}
                >
                  {stats ? 'Play Again 🔄' : 'Start Mission 🚀'}
                </button>
              </div>
            );
          })}
        </div>
      </main>

      {/* Guide for kids */}
      <section style={styles.guideSection} className="glass-panel">
        <h3 style={styles.guideTitle}>How to Play 🕹️</h3>
        <div style={styles.guideSteps}>
          <div style={styles.step}>
            <div style={{ ...styles.stepNumber, backgroundColor: 'var(--primary)' }}>1</div>
            <div>
              <strong>Drag & Click Blocks</strong>
              <p style={styles.stepText}>Choose moves like forward, left, or loops from your command toolbox.</p>
            </div>
          </div>
          <div style={styles.step}>
            <div style={{ ...styles.stepNumber, backgroundColor: 'var(--secondary)' }}>2</div>
            <div>
              <strong>Build Your Code</strong>
              <p style={styles.stepText}>Connect your blocks together in the queue to create a full plan.</p>
            </div>
          </div>
          <div style={styles.step}>
            <div style={{ ...styles.stepNumber, backgroundColor: 'var(--success)' }}>3</div>
            <div>
              <strong>Run & Learn!</strong>
              <p style={styles.stepText}>Press Play! If Robo gets stuck, just edit your blocks and try again!</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
    animation: 'slide-up 0.5s ease-out',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '20px',
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  robotAvatar: {
    background: 'white',
    borderRadius: '50%',
    padding: '8px',
    boxShadow: 'var(--shadow-md)',
    border: '3px solid var(--primary)',
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '800',
    color: 'var(--text-main)',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: 'var(--text-muted)',
    fontWeight: '500',
  },
  statsCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    padding: '16px 28px',
    borderRadius: '20px',
    boxShadow: 'var(--shadow-md)',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: 'var(--text-main)',
    marginTop: '4px',
  },
  statDivider: {
    width: '2px',
    height: '40px',
    backgroundColor: 'var(--border)',
  },
  gridSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  sectionHeading: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  levelGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  card: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: 'var(--radius-lg)',
    padding: '24px',
    background: 'var(--bg-card)',
    boxShadow: 'var(--shadow-md)',
    border: '2px solid transparent',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    minHeight: '230px',
  },
  cardUnlocked: {
    cursor: 'pointer',
    border: '2px solid #ffffff',
  },
  cardLocked: {
    backgroundColor: '#e2e8f0',
    opacity: 0.7,
    pointerEvents: 'none',
  },
  lockOverlay: {
    position: 'absolute',
    top: '20px',
    right: '20px',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  difficulty: {
    padding: '4px 10px',
    borderRadius: 'var(--radius-round)',
    fontSize: '0.75rem',
    fontWeight: '700',
  },
  starsContainer: {
    display: 'flex',
    gap: '2px',
  },
  star: {
    fontSize: '1.2rem',
  },
  cardTitle: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: 'var(--text-main)',
    marginBottom: '8px',
  },
  cardDesc: {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
    marginBottom: '20px',
    flexGrow: 1,
  },
  playBtn: {
    width: '100%',
    padding: '12px',
    borderRadius: 'var(--radius-md)',
    fontSize: '1rem',
    fontWeight: '700',
    textAlign: 'center',
    boxShadow: 'var(--shadow-sm)',
    marginTop: 'auto',
  },
  playBtnActive: {
    background: 'var(--primary)',
    color: 'white',
  },
  playBtnDisabled: {
    background: '#cbd5e1',
    color: '#94a3b8',
    cursor: 'not-allowed',
  },
  guideSection: {
    borderRadius: 'var(--radius-lg)',
    padding: '32px',
    boxShadow: 'var(--shadow-md)',
    marginTop: '16px',
  },
  guideTitle: {
    fontSize: '1.4rem',
    fontWeight: '700',
    marginBottom: '20px',
    color: 'var(--text-main)',
  },
  guideSteps: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '24px',
  },
  step: {
    display: 'flex',
    gap: '16px',
    alignItems: 'flex-start',
  },
  stepNumber: {
    color: 'white',
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    fontSize: '1.1rem',
    flexShrink: 0,
    boxShadow: 'var(--shadow-sm)',
  },
  stepText: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    marginTop: '4px',
  },
};
