import React from 'react';
import { Level, RobotState } from '../types/game';

interface GameWorldProps {
  level: Level;
  robotState: RobotState;
  collectedGems: string[]; // List of coordinates, e.g. "x,y"
  isExecuting: boolean;
}

export default function GameWorld({ level, robotState, collectedGems, isExecuting }: GameWorldProps) {
  const grid = level.grid;
  const height = grid.length;
  const width = grid[0].length;

  // Directions mapping to rotation degrees
  const getRotation = (dir: string) => {
    switch (dir) {
      case 'right': return 0;
      case 'down': return 90;
      case 'left': return 180;
      case 'up': return 270;
      default: return 0;
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.gridContainer}>
        {/* Render grid tiles */}
        <div 
          style={{
            ...styles.grid,
            gridTemplateColumns: `repeat(${width}, 1fr)`,
            gridTemplateRows: `repeat(${height}, 1fr)`,
          }}
        >
          {grid.map((row, y) =>
            row.map((cellType, x) => {
              const hasCollectedGem = collectedGems.includes(`${x},${y}`);
              
              return (
                <div 
                  key={`${x}-${y}`} 
                  id={`cell-${x}-${y}`}
                  style={{
                    ...styles.cell,
                    ...(cellType === 'wall' ? styles.wallCell : styles.pathCell),
                  }}
                >
                  {/* Goal (Crystal) */}
                  {cellType === 'goal' && (
                    <div style={styles.crystalContainer} className="animate-bounce">
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2L4 10L12 22L20 10L12 2Z" fill="url(#crystalGrad)" stroke="#ffffff" strokeWidth="1.5" />
                        <path d="M12 2V22" stroke="#ffffff" strokeWidth="1" strokeDasharray="2 2" />
                        <path d="M4 10H20" stroke="#ffffff" strokeWidth="1" opacity="0.3" />
                        <defs>
                          <linearGradient id="crystalGrad" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#a855f7" />
                            <stop offset="1" stopColor="#6c5ce7" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div style={styles.crystalGlow} />
                    </div>
                  )}

                  {/* Gem (Collectable) */}
                  {cellType === 'gem' && !hasCollectedGem && (
                    <div style={styles.gemContainer} className="animate-bounce">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 3L21 9L12 21L3 9L12 3Z" fill="#00bcd4" stroke="#ffffff" strokeWidth="1.5" />
                        <path d="M12 3L12 21" stroke="#ffffff" strokeWidth="1" opacity="0.4" />
                        <circle cx="12" cy="11" r="2" fill="#ffffff" opacity="0.6" />
                      </svg>
                    </div>
                  )}

                  {/* Red Tile */}
                  {cellType === 'red_tile' && (
                    <div style={{ ...styles.colorTile, backgroundColor: '#ff8a80', border: '3px solid #ff5252' }}>
                      <span style={styles.tileLabel}>Sensor</span>
                    </div>
                  )}

                  {/* Blue Tile */}
                  {cellType === 'blue_tile' && (
                    <div style={{ ...styles.colorTile, backgroundColor: '#80d8ff', border: '3px solid #00b0ff' }}>
                      <span style={styles.tileLabel}>Sensor</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Absolutely positioned Robot */}
        <div 
          id="robot-sprite"
          style={{
            ...styles.robot,
            width: `calc(100% / ${width})`,
            height: `calc(100% / ${height})`,
            transform: `translate(calc(${robotState.x} * 100%), calc(${robotState.y} * 100%))`,
            transition: isExecuting ? 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)' : 'transform 0.1s linear',
          }}
        >
          <div 
            style={{
              ...styles.robotSpriteInner,
              transform: `rotate(${getRotation(robotState.dir)}deg)`,
              transition: 'transform 0.3s ease-out',
            }}
          >
            {/* Robot SVG */}
            <svg width="85%" height="85%" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Head antenna */}
              <circle cx="30" cy="8" r="4" fill="#ffeb3b" stroke="#333" strokeWidth="2" />
              <line x1="30" y1="12" x2="30" y2="20" stroke="#333" strokeWidth="3" />
              
              {/* Body */}
              <rect x="12" y="24" width="36" height="30" rx="10" fill="#6c5ce7" stroke="#ffffff" strokeWidth="3" />
              <rect x="18" y="30" width="24" height="18" rx="4" fill="#f8fafc" stroke="#333" strokeWidth="2" />
              
              {/* Eyes panel */}
              <rect x="15" y="16" width="30" height="14" rx="7" fill="#2c3e50" stroke="#ffffff" strokeWidth="2.5" />
              
              {/* Glowing Eyes */}
              <circle cx="23" cy="23" r="3.5" fill="#00e676" />
              <circle cx="37" cy="23" r="3.5" fill="#00e676" />
              
              {/* Heart/Energy light on chest */}
              <circle cx="30" cy="39" r="3.5" fill="#ff1744" className="animate-bounce" />
              
              {/* Left & Right hands */}
              <rect x="6" y="30" width="6" height="15" rx="3" fill="#ff8a65" stroke="#333" strokeWidth="1.5" />
              <rect x="48" y="30" width="6" height="15" rx="3" fill="#ff8a65" stroke="#333" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    backgroundColor: '#e2e8f0',
    padding: '16px',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-inset)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    aspectRatio: '1',
  },
  gridContainer: {
    position: 'relative',
    width: '100%',
    height: '100%',
  },
  grid: {
    display: 'grid',
    width: '100%',
    height: '100%',
    gap: '6px',
  },
  cell: {
    borderRadius: '12px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  pathCell: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.02)',
  },
  wallCell: {
    backgroundColor: '#475569',
    backgroundImage: `radial-gradient(circle, #64748b 20%, transparent 20%), 
                      radial-gradient(circle, #64748b 20%, transparent 20%)`,
    backgroundSize: '16px 16px',
    backgroundPosition: '0 0, 8px 8px',
    border: '2px solid #334155',
    boxShadow: 'var(--shadow-sm)',
  },
  crystalContainer: {
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  crystalGlow: {
    position: 'absolute',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'rgba(168, 85, 247, 0.4)',
    filter: 'blur(8px)',
    zIndex: -1,
  },
  gemContainer: {
    zIndex: 2,
  },
  colorTile: {
    width: '75%',
    height: '75%',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'var(--shadow-sm)',
  },
  tileLabel: {
    fontSize: '0.65rem',
    fontWeight: '800',
    color: '#ffffff',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  robot: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  robotSpriteInner: {
    width: '100%',
    height: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
};
