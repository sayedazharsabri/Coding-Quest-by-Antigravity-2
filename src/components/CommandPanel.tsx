import React from 'react';
import { CommandType, Level } from '../types/game';
import sounds from '../utils/audio';

interface CommandPanelProps {
  level: Level;
  onAddCommand: (type: CommandType) => void;
  disabled: boolean;
}

export default function CommandPanel({ level, onAddCommand, disabled }: CommandPanelProps) {
  const available = level.availableCommands;

  const handleAdd = (type: CommandType) => {
    if (disabled) return;
    sounds.playClick();
    onAddCommand(type);
  };

  const commandMeta: Record<CommandType, { label: string; desc: string; color: string; icon: string }> = {
    move: {
      label: "Move Forward",
      desc: "Walk 1 step forward",
      color: "var(--info)",
      icon: "🚶"
    },
    left: {
      label: "Turn Left",
      desc: "Turn 90° left",
      color: "var(--secondary)",
      icon: "↩️"
    },
    right: {
      label: "Turn Right",
      desc: "Turn 90° right",
      color: "var(--secondary)",
      icon: "↪️"
    },
    loop: {
      label: "Repeat Loop",
      desc: "Do actions multiple times",
      color: "var(--primary)",
      icon: "🔁"
    },
    if_red: {
      label: "If standing on Red",
      desc: "Check if floor is Red",
      color: "var(--danger)",
      icon: "🔴"
    },
    if_blue: {
      label: "If standing on Blue",
      desc: "Check if floor is Blue",
      color: "#00b0ff",
      icon: "🔵"
    }
  };

  return (
    <div style={styles.container} className="glass-panel">
      <h3 style={styles.heading}>Command Blocks</h3>
      <p style={styles.subheading}>Click blocks to add them to your program queue!</p>
      
      <div style={styles.buttonList}>
        {available.map((type) => {
          const meta = commandMeta[type];
          if (!meta) return null;
          
          return (
            <button
              key={type}
              id={`cmd-btn-${type}`}
              onClick={() => handleAdd(type)}
              disabled={disabled}
              style={{
                ...styles.cmdBtn,
                borderLeft: `8px solid ${meta.color}`,
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.6 : 1,
              }}
              className="glow-on-hover"
            >
              <div style={styles.iconContainer}>
                <span style={styles.icon}>{meta.icon}</span>
              </div>
              <div style={styles.textContainer}>
                <span style={styles.btnLabel}>{meta.label}</span>
                <span style={styles.btnDesc}>{meta.desc}</span>
              </div>
              <div style={{ ...styles.plusBadge, backgroundColor: meta.color }}>+</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '20px',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
  },
  heading: {
    fontSize: '1.3rem',
    fontWeight: '800',
    color: 'var(--text-main)',
  },
  subheading: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontWeight: '500',
    marginBottom: '8px',
  },
  buttonList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  cmdBtn: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px 16px',
    backgroundColor: '#ffffff',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border)',
    textAlign: 'left',
    position: 'relative',
    transition: 'all 0.2s ease',
  },
  iconContainer: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    backgroundColor: 'var(--bg-app)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '12px',
    flexShrink: 0,
  },
  icon: {
    fontSize: '1.2rem',
  },
  textContainer: {
    display: 'flex',
    flexDirection: 'column',
  },
  btnLabel: {
    fontSize: '0.95rem',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  btnDesc: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '2px',
  },
  plusBadge: {
    position: 'absolute',
    right: '16px',
    color: '#ffffff',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.85rem',
    fontWeight: '800',
    boxShadow: 'var(--shadow-sm)',
  },
};
