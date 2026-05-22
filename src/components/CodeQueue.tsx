import React from 'react';
import { Command, CommandType } from '../types/game';
import sounds from '../utils/audio';

interface CodeQueueProps {
  commands: Command[];
  maxCommands: number;
  activeCommandId: string | null;
  selectedBlockId: string | null;
  isExecuting: boolean;
  onRemoveCommand: (id: string) => void;
  onUpdateLoopIterations: (id: string, delta: number) => void;
  onSelectBlock: (id: string | null) => void;
  onRun: () => void;
  onStep: () => void;
  onReset: () => void;
  onClear: () => void;
}

export default function CodeQueue({
  commands,
  maxCommands,
  activeCommandId,
  selectedBlockId,
  isExecuting,
  onRemoveCommand,
  onUpdateLoopIterations,
  onSelectBlock,
  onRun,
  onStep,
  onReset,
  onClear,
}: CodeQueueProps) {

  const commandMeta: Record<CommandType, { label: string; color: string; icon: string }> = {
    move: { label: "Move Forward", color: "var(--info)", icon: "🚶" },
    left: { label: "Turn Left", color: "var(--secondary)", icon: "left" },
    right: { label: "Turn Right", color: "var(--secondary)", icon: "right" },
    loop: { label: "Repeat", color: "var(--primary)", icon: "loop" },
    if_red: { label: "If on Red", color: "var(--danger)", icon: "if" },
    if_blue: { label: "If on Blue", color: "#00b0ff", icon: "if" },
  };

  // Count total blocks in workspace (including nested)
  const countBlocks = (cmds: Command[]): number => {
    let count = 0;
    cmds.forEach(cmd => {
      count++;
      if (cmd.nestedCommands) {
        count += countBlocks(cmd.nestedCommands);
      }
    });
    return count;
  };

  const totalBlocks = countBlocks(commands);
  const isOverLimit = totalBlocks > maxCommands;

  const handlePlayClick = () => {
    sounds.playClick();
    onRun();
  };

  const handleStepClick = () => {
    sounds.playClick();
    onStep();
  };

  const handleResetClick = () => {
    sounds.playClick();
    onReset();
  };

  const handleClearClick = () => {
    sounds.playClick();
    onClear();
  };

  // Helper to render a single command block (recursively for loops/conditionals)
  const renderCommandBlock = (cmd: Command, isNested = false) => {
    const meta = commandMeta[cmd.type];
    const isActive = activeCommandId === cmd.id;
    const isSelected = selectedBlockId === cmd.id;
    const isContainer = cmd.type === 'loop' || cmd.type === 'if_red' || cmd.type === 'if_blue';

    return (
      <div 
        key={cmd.id}
        style={{
          ...styles.blockWrapper,
          marginLeft: isNested ? '24px' : '0px',
        }}
      >
        <div
          id={`block-${cmd.id}`}
          onClick={(e) => {
            if (isExecuting) return;
            e.stopPropagation();
            if (isContainer) {
              // Toggle selection for nested adding
              sounds.playClick();
              onSelectBlock(isSelected ? null : cmd.id);
            }
          }}
          style={{
            ...styles.block,
            borderLeft: `6px solid ${meta.color}`,
            backgroundColor: isActive 
              ? 'var(--warning-light)' 
              : isSelected 
                ? 'var(--primary-light)' 
                : '#ffffff',
            borderColor: isActive 
              ? 'var(--warning)' 
              : isSelected 
                ? 'var(--primary)' 
                : 'var(--border)',
            boxShadow: isActive ? '0 0 12px var(--warning)' : 'var(--shadow-sm)',
            cursor: isContainer && !isExecuting ? 'pointer' : 'default',
          }}
        >
          <div style={styles.blockHeader}>
            <span style={styles.blockIcon}>
              {cmd.type === 'left' ? '↩️' : cmd.type === 'right' ? '↪️' : meta.icon}
            </span>
            <span style={styles.blockLabel}>
              {cmd.type === 'loop' ? `Repeat ${cmd.iterations}x` : meta.label}
            </span>
          </div>

          <div style={styles.blockActions}>
            {/* Loop Iteration Control */}
            {cmd.type === 'loop' && !isExecuting && (
              <div style={styles.counterControl} onClick={e => e.stopPropagation()}>
                <button 
                  onClick={() => onUpdateLoopIterations(cmd.id, -1)}
                  style={styles.counterBtn}
                >
                  -
                </button>
                <span style={styles.counterValue}>{cmd.iterations}</span>
                <button 
                  onClick={() => onUpdateLoopIterations(cmd.id, 1)}
                  style={styles.counterBtn}
                >
                  +
                </button>
              </div>
            )}

            {/* Trash button */}
            {!isExecuting && (
              <button 
                id={`delete-${cmd.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  sounds.playClick();
                  onRemoveCommand(cmd.id);
                }}
                style={styles.deleteBtn}
              >
                🗑️
              </button>
            )}
          </div>
        </div>

        {/* Render child blocks inside loops/conditionals */}
        {isContainer && (
          <div 
            style={{
              ...styles.containerBody,
              borderColor: isSelected ? 'var(--primary)' : 'var(--border)',
              backgroundColor: isSelected ? 'var(--primary-light)' : 'var(--bg-inner)',
            }}
          >
            {cmd.nestedCommands && cmd.nestedCommands.length > 0 ? (
              cmd.nestedCommands.map(nestedCmd => renderCommandBlock(nestedCmd, true))
            ) : (
              <div style={styles.emptySlotText}>
                {isSelected ? "⭐️ Tap commands to place inside!" : "Empty Slot"}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={styles.container} className="glass-panel">
      {/* Workspace Header */}
      <div style={styles.header}>
        <h3 style={styles.title}>My Program</h3>
        <div style={{
          ...styles.limitBadge,
          backgroundColor: isOverLimit ? 'var(--danger-light)' : 'var(--success-light)',
          color: isOverLimit ? 'var(--danger)' : 'var(--success-hover)',
        }}>
          Blocks: {totalBlocks} / {maxCommands}
        </div>
      </div>

      {/* Program Code Queue list */}
      <div style={styles.queueBody}>
        {commands.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyStateIcon}>🚀</div>
            <p style={styles.emptyStateTitle}>Your Workspace is Empty</p>
            <p style={styles.emptyStateDesc}>Add coding blocks from the left to start programming Robo!</p>
          </div>
        ) : (
          <div style={styles.blocksList}>
            {commands.map(cmd => renderCommandBlock(cmd, false))}
          </div>
        )}
      </div>

      {/* Control Actions Row */}
      <div style={styles.controlsRow}>
        {isExecuting ? (
          <button 
            id="stop-button"
            onClick={handleResetClick} 
            style={{ ...styles.controlBtn, ...styles.stopBtn }}
          >
            ⏹️ Stop & Reset
          </button>
        ) : (
          <>
            <button 
              id="run-button"
              onClick={handlePlayClick} 
              disabled={commands.length === 0 || isOverLimit}
              style={{ 
                ...styles.controlBtn, 
                ...styles.runBtn, 
                opacity: (commands.length === 0 || isOverLimit) ? 0.6 : 1 
              }}
            >
              ▶️ Run Program
            </button>

            <button 
              id="step-button"
              onClick={handleStepClick}
              disabled={commands.length === 0 || isOverLimit}
              style={{
                ...styles.controlBtn,
                ...styles.stepBtn,
                opacity: (commands.length === 0 || isOverLimit) ? 0.6 : 1
              }}
            >
              ➡️ Step Walk
            </button>

            <button 
              id="clear-button"
              onClick={handleClearClick} 
              disabled={commands.length === 0}
              style={{ 
                ...styles.controlBtn, 
                ...styles.clearBtn, 
                opacity: commands.length === 0 ? 0.6 : 1 
              }}
            >
              🗑️ Clear
            </button>
          </>
        )}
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
    height: '100%',
    minHeight: '400px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    flexShrink: 0,
  },
  title: {
    fontSize: '1.3rem',
    fontWeight: '800',
    color: 'var(--text-main)',
  },
  limitBadge: {
    padding: '6px 12px',
    borderRadius: 'var(--radius-round)',
    fontSize: '0.8rem',
    fontWeight: '700',
  },
  queueBody: {
    flexGrow: 1,
    overflowY: 'auto',
    marginBottom: '20px',
    padding: '4px',
    display: 'flex',
    flexDirection: 'column',
    maxHeight: '400px',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    textAlign: 'center',
    margin: 'auto',
  },
  emptyStateIcon: {
    fontSize: '3rem',
    marginBottom: '12px',
    animation: 'bounce 2s infinite',
  },
  emptyStateTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: 'var(--text-main)',
    marginBottom: '6px',
  },
  emptyStateDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    maxWidth: '220px',
    lineHeight: '1.4',
  },
  blocksList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  blockWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  block: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 14px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    transition: 'all 0.2s ease',
  },
  blockHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  blockIcon: {
    fontSize: '1.1rem',
  },
  blockLabel: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  blockActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  counterControl: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'var(--bg-app)',
    borderRadius: 'var(--radius-sm)',
    padding: '2px',
    border: '1px solid var(--border)',
  },
  counterBtn: {
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    fontSize: '0.9rem',
    color: 'var(--text-main)',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: 'var(--shadow-sm)',
  },
  counterValue: {
    padding: '0 8px',
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  deleteBtn: {
    fontSize: '1rem',
    opacity: 0.7,
    transition: 'opacity 0.2s',
  },
  containerBody: {
    marginLeft: '24px',
    marginTop: '-4px',
    marginBottom: '4px',
    borderRadius: '0 0 var(--radius-md) var(--radius-md)',
    borderLeft: '3px dashed var(--border)',
    borderRight: '1px solid var(--border)',
    borderBottom: '1px solid var(--border)',
    padding: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    minHeight: '50px',
  },
  emptySlotText: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    padding: '8px',
    fontStyle: 'italic',
  },
  controlsRow: {
    display: 'flex',
    gap: '10px',
    flexShrink: 0,
  },
  controlBtn: {
    flex: 1,
    padding: '12px 10px',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.9rem',
    fontWeight: '700',
    boxShadow: 'var(--shadow-sm)',
    color: '#ffffff',
    textAlign: 'center',
  },
  runBtn: {
    backgroundColor: 'var(--success)',
  },
  stepBtn: {
    backgroundColor: 'var(--info)',
  },
  stopBtn: {
    backgroundColor: 'var(--danger)',
  },
  clearBtn: {
    backgroundColor: '#94a3b8',
    maxWidth: '80px',
  },
};
