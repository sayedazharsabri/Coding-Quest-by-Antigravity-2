'use strict';

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Level, Command, CommandType, RobotState, Direction } from '../types/game';
import { levels } from '../utils/levels';
import sounds from '../utils/audio';
import Dashboard from '../components/Dashboard';
import GameWorld from '../components/GameWorld';
import CommandPanel from '../components/CommandPanel';
import CodeQueue from '../components/CodeQueue';
import LevelCompleteModal from '../components/LevelCompleteModal';

export default function Page() {
  // Navigation & Level State
  const [screen, setScreen] = useState<'dashboard' | 'game'>('dashboard');
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);
  const [completedLevels, setCompletedLevels] = useState<Record<number, { stars: number }>>({});

  // Active Level gameplay state
  const [commands, setCommands] = useState<Command[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  
  const [robotState, setRobotState] = useState<RobotState>({ x: 0, y: 0, dir: 'right' });
  const [collectedGems, setCollectedGems] = useState<string[]>([]);
  const [mascotText, setMascotText] = useState<string>('');
  
  // Execution loop states
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionMode, setExecutionMode] = useState<'auto' | 'step'>('auto');
  const [compiledActions, setCompiledActions] = useState<Command[]>([]);
  const [currentActionIndex, setCurrentActionIndex] = useState<number>(-1);
  const [activeCommandId, setActiveCommandId] = useState<string | null>(null);
  
  // Modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [modalStars, setModalStars] = useState(1);

  // Synchronization refs for execution loop (avoids stale closures in setInterval)
  const robotStateRef = useRef(robotState);
  const compiledActionsRef = useRef(compiledActions);
  const currentActionIndexRef = useRef(currentActionIndex);
  const collectedGemsRef = useRef(collectedGems);
  const isExecutingRef = useRef(isExecuting);
  const selectedLevelIdRef = useRef(selectedLevelId);

  useEffect(() => { robotStateRef.current = robotState; }, [robotState]);
  useEffect(() => { compiledActionsRef.current = compiledActions; }, [compiledActions]);
  useEffect(() => { currentActionIndexRef.current = currentActionIndex; }, [currentActionIndex]);
  useEffect(() => { collectedGemsRef.current = collectedGems; }, [collectedGems]);
  useEffect(() => { isExecutingRef.current = isExecuting; }, [isExecuting]);
  useEffect(() => { selectedLevelIdRef.current = selectedLevelId; }, [selectedLevelId]);

  // Load progress on mount
  useEffect(() => {
    const saved = localStorage.getItem('coding_quest_completed_levels');
    if (saved) {
      try {
        setCompletedLevels(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse progress", e);
      }
    }
  }, []);

  // Save progress helper
  const saveProgress = (levelId: number, stars: number) => {
    const updated = {
      ...completedLevels,
      [levelId]: { stars: Math.max(completedLevels[levelId]?.stars || 0, stars) }
    };
    setCompletedLevels(updated);
    localStorage.setItem('coding_quest_completed_levels', JSON.stringify(updated));
  };

  const activeLevel = levels.find(l => l.id === selectedLevelId);

  // Reset Level state to default
  const resetLevelState = () => {
    if (!activeLevel) return;
    setRobotState(activeLevel.startPos);
    setCollectedGems([]);
    setMascotText(activeLevel.mascotIntro);
    setIsExecuting(false);
    setCompiledActions([]);
    setCurrentActionIndex(-1);
    setActiveCommandId(null);
    setShowSuccessModal(false);
  };

  // On Level Select
  useEffect(() => {
    if (selectedLevelId !== null) {
      resetLevelState();
    }
  }, [selectedLevelId]);

  // Command handlers
  const handleAddCommand = (type: CommandType) => {
    if (isExecuting) return;

    const newCommand: Command = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      ...(type === 'loop' ? { iterations: 2, nestedCommands: [] } : {})
    };

    if (selectedBlockId) {
      // Find the selected loop block in the queue and inject inside it
      const insertNested = (list: Command[]): boolean => {
        for (let i = 0; i < list.length; i++) {
          if (list[i].id === selectedBlockId) {
            list[i].nestedCommands = [...(list[i].nestedCommands || []), newCommand];
            return true;
          }
          if (list[i].nestedCommands) {
            const inserted = insertNested(list[i].nestedCommands || []);
            if (inserted) return true;
          }
        }
        return false;
      };

      const copy = [...commands];
      const inserted = insertNested(copy);
      if (inserted) {
        setCommands(copy);
      } else {
        // Fallback: if block not found, add to main
        setCommands([...commands, newCommand]);
      }
    } else {
      setCommands([...commands, newCommand]);
    }
  };

  const handleRemoveCommand = (id: string) => {
    if (isExecuting) return;

    // Deselect if we are removing the active insertion block
    if (selectedBlockId === id) {
      setSelectedBlockId(null);
    }

    const filterList = (list: Command[]): Command[] => {
      return list
        .filter(cmd => cmd.id !== id)
        .map(cmd => ({
          ...cmd,
          nestedCommands: cmd.nestedCommands ? filterList(cmd.nestedCommands) : undefined
        }));
    };

    setCommands(filterList(commands));
  };

  const handleUpdateLoopIterations = (id: string, delta: number) => {
    if (isExecuting) return;
    
    const updateLoop = (list: Command[]): Command[] => {
      return list.map(cmd => {
        if (cmd.id === id && cmd.type === 'loop') {
          const current = cmd.iterations || 2;
          const updatedVal = Math.min(Math.max(current + delta, 2), 10); // Loop range [2-10]
          return { ...cmd, iterations: updatedVal };
        }
        return {
          ...cmd,
          nestedCommands: cmd.nestedCommands ? updateLoop(cmd.nestedCommands) : undefined
        };
      });
    };

    setCommands(updateLoop(commands));
  };

  // Direction rotation math helpers
  const turnLeft = (dir: Direction): Direction => {
    const dirs: Direction[] = ['up', 'left', 'down', 'right'];
    const idx = dirs.indexOf(dir);
    return dirs[(idx + 1) % 4];
  };

  const turnRight = (dir: Direction): Direction => {
    const dirs: Direction[] = ['up', 'right', 'down', 'left'];
    const idx = dirs.indexOf(dir);
    return dirs[(idx + 1) % 4];
  };

  // Compile loops and conditionals into expanded list
  const compileWorkspace = (cmds: Command[]): Command[] => {
    const compiled: Command[] = [];
    cmds.forEach(cmd => {
      if (cmd.type === 'loop') {
        const loopTimes = cmd.iterations || 2;
        const subCompiled = compileWorkspace(cmd.nestedCommands || []);
        
        // Push the loop block itself for rendering highlight before entering loop
        compiled.push({ id: cmd.id, type: 'loop', iterations: loopTimes });
        
        for (let i = 0; i < loopTimes; i++) {
          compiled.push(...subCompiled);
        }
      } else if (cmd.type === 'if_red' || cmd.type === 'if_blue') {
        compiled.push({
          id: cmd.id,
          type: cmd.type,
          nestedCommands: compileWorkspace(cmd.nestedCommands || [])
        });
      } else {
        compiled.push({ id: cmd.id, type: cmd.type });
      }
    });
    return compiled;
  };

  // Calculate total command score (weighting loops correctly)
  const countWorkspaceBlocks = (cmds: Command[]): number => {
    let count = 0;
    cmds.forEach(cmd => {
      count++;
      if (cmd.nestedCommands) {
        count += countWorkspaceBlocks(cmd.nestedCommands);
      }
    });
    return count;
  };

  // Core execution step evaluator
  // Returns true to continue, false to stop
  const evaluateNextAction = (): boolean => {
    const actions = compiledActionsRef.current;
    const idx = currentActionIndexRef.current + 1;
    const currentRobot = robotStateRef.current;
    const level = activeLevel;

    if (!level) return false;

    // Check if we finished all actions
    if (idx >= actions.length) {
      // Validate final placement on crystal
      const finalCell = level.grid[currentRobot.y][currentRobot.x];
      if (finalCell === 'goal') {
        triggerLevelComplete();
      } else {
        sounds.playError();
        setMascotText("Hmm... I ran out of commands, but I didn't reach the crystal! Let's try rearranging our blocks.");
      }
      setIsExecuting(false);
      return false;
    }

    const action = actions[idx];
    setCurrentActionIndex(idx);
    setActiveCommandId(action.id);

    // Evaluate action logic
    if (action.type === 'move') {
      let nextX = currentRobot.x;
      let nextY = currentRobot.y;

      switch (currentRobot.dir) {
        case 'up': nextY -= 1; break;
        case 'down': nextY += 1; break;
        case 'left': nextX -= 1; break;
        case 'right': nextX += 1; break;
      }

      // Check boundary limits
      const isOutOfBounds = nextX < 0 || nextX >= level.grid[0].length || nextY < 0 || nextY >= level.grid.length;
      
      // Check wall collision
      const isWall = !isOutOfBounds && level.grid[nextY][nextX] === 'wall';

      if (isOutOfBounds || isWall) {
        sounds.playError();
        setMascotText("CRASH! 💥 I hit an obstacle or fell off the grid map! Make sure I turn before hitting walls!");
        setIsExecuting(false);
        return false;
      }

      // Valid movement path
      sounds.playMove();
      const updatedRobot = { ...currentRobot, x: nextX, y: nextY };
      setRobotState(updatedRobot);
      
      const newCellType = level.grid[nextY][nextX];

      // Gem collection
      if (newCellType === 'gem') {
        const gemKey = `${nextX},${nextY}`;
        if (!collectedGemsRef.current.includes(gemKey)) {
          setCollectedGems(prev => [...prev, gemKey]);
          sounds.playCollect();
          setMascotText("Glimmering space gem collected! 💎 Outstanding!");
        }
      }

      // Reached goal crystal
      if (newCellType === 'goal') {
        triggerLevelComplete(updatedRobot);
        setIsExecuting(false);
        return false;
      }

    } else if (action.type === 'left') {
      sounds.playMove();
      setRobotState({ ...currentRobot, dir: turnLeft(currentRobot.dir) });
      setMascotText("Robo turns Left! ↩️");
    } else if (action.type === 'right') {
      sounds.playMove();
      setRobotState({ ...currentRobot, dir: turnRight(currentRobot.dir) });
      setMascotText("Robo turns Right! ↪️");
    } else if (action.type === 'loop') {
      // Loop indicator step
      sounds.playMove();
      setMascotText(`Entering Repeat Loop... Let's repeat!`);
    } else if (action.type === 'if_red' || action.type === 'if_blue') {
      const currentCell = level.grid[currentRobot.y][currentRobot.x];
      const matchesRed = action.type === 'if_red' && currentCell === 'red_tile';
      const matchesBlue = action.type === 'if_blue' && currentCell === 'blue_tile';

      if (matchesRed || matchesBlue) {
        sounds.playMove();
        // Dynamically inject nested commands into remaining action list
        const remaining = [...actions];
        remaining.splice(idx + 1, 0, ...(action.nestedCommands || []));
        setCompiledActions(remaining);
        setMascotText(`Tile color matched! Loading custom commands! 💫`);
      } else {
        setMascotText(`No tile color match detected. Skipping conditional block.`);
      }
    }

    return true;
  };

  // Success handler
  const triggerLevelComplete = (finalRoboPos?: RobotState) => {
    const level = activeLevel;
    if (!level) return;

    const roboPos = finalRoboPos || robotStateRef.current;
    
    // Safety check that Robo is on goal
    if (level.grid[roboPos.y][roboPos.x] !== 'goal') return;

    // Calculate score
    const totalCommandsUsed = countWorkspaceBlocks(commands);
    let starsEarned = 1;
    if (totalCommandsUsed <= level.starLimits.three) {
      starsEarned = 3;
    } else if (totalCommandsUsed <= level.starLimits.two) {
      starsEarned = 2;
    }

    setModalStars(starsEarned);
    saveProgress(level.id, starsEarned);
    
    // Delay victory modal slightly to let move animation finish
    setTimeout(() => {
      setShowSuccessModal(true);
    }, 400);
  };

  // Run automatically loop
  useEffect(() => {
    if (!isExecuting || executionMode !== 'auto') return;

    const interval = setInterval(() => {
      const keepGoing = evaluateNextAction();
      if (!keepGoing) {
        clearInterval(interval);
      }
    }, 550);

    return () => clearInterval(interval);
  }, [isExecuting, executionMode, compiledActions]);

  // Controls triggers
  const handleRun = () => {
    if (!activeLevel) return;
    setRobotState(activeLevel.startPos);
    setCollectedGems([]);
    setMascotText("Mission started! Commencing program operations!");
    
    const compiled = compileWorkspace(commands);
    setCompiledActions(compiled);
    setCurrentActionIndex(-1);
    setActiveCommandId(null);
    setExecutionMode('auto');
    setIsExecuting(true);
  };

  const handleStep = () => {
    if (!activeLevel) return;

    if (!isExecuting) {
      // First step trigger: Initialize execution state
      setRobotState(activeLevel.startPos);
      setCollectedGems([]);
      setMascotText("Stepping program! Press Step button again to advance.");
      
      const compiled = compileWorkspace(commands);
      setCompiledActions(compiled);
      setCurrentActionIndex(-1);
      setActiveCommandId(null);
      setExecutionMode('step');
      setIsExecuting(true);

      // Perform first action immediately
      // Needs small delay or direct trigger as compiled state needs to sync
      setTimeout(() => {
        evaluateNextAction();
      }, 50);
    } else {
      evaluateNextAction();
    }
  };

  const handleReset = () => {
    resetLevelState();
  };

  const handleClear = () => {
    sounds.playClick();
    setCommands([]);
    setSelectedBlockId(null);
  };

  // Navigation handlers
  const handleBackToDashboard = () => {
    sounds.playClick();
    setSelectedLevelId(null);
    setScreen('dashboard');
  };

  const handleNextLevel = () => {
    sounds.playClick();
    const nextId = (selectedLevelId || 0) + 1;
    if (nextId <= levels.length) {
      setSelectedLevelId(nextId);
      setCommands([]);
      setSelectedBlockId(null);
      setShowSuccessModal(false);
    }
  };

  // Compute total gems count in active level
  const getTotalGems = () => {
    if (!activeLevel) return 0;
    return activeLevel.grid.flat().filter(tile => tile === 'gem').length;
  };

  // Render Screens
  if (screen === 'dashboard') {
    return (
      <Dashboard
        levels={levels}
        completedLevels={completedLevels}
        onSelectLevel={(id) => {
          setSelectedLevelId(id);
          setScreen('game');
        }}
      />
    );
  }

  // Else, render Game Workspace
  return (
    <div style={styles.workspaceWrapper}>
      {/* Top Header Navigation bar */}
      <header style={styles.topbar}>
        <button id="back-map-btn" onClick={handleBackToDashboard} style={styles.backBtn}>
          ⬅️ Back to Map
        </button>
        
        {activeLevel && (
          <h2 style={styles.levelTitle}>{activeLevel.title}</h2>
        )}

        <div style={styles.topbarActions}>
          <button id="reset-level-btn" onClick={handleReset} style={styles.resetBtn}>
            🔄 Restart
          </button>
        </div>
      </header>

      {/* Main Workspace Body layout */}
      {activeLevel && (
        <main style={styles.workspaceBody}>
          
          {/* Left Column: Game World & Mascot */}
          <div style={styles.leftCol}>
            <GameWorld
              level={activeLevel}
              robotState={robotState}
              collectedGems={collectedGems}
              isExecuting={isExecuting}
            />

            {/* Mascot Help speech bubble */}
            <div style={styles.mascotArea} className="glass-panel">
              <div style={styles.mascotIcon} className="animate-float">
                <svg width="48" height="48" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="10" y="15" width="40" height="30" rx="8" fill="#ff8a65" stroke="#ffffff" strokeWidth="3" />
                  <circle cx="23" cy="30" r="4" fill="#ffffff" />
                  <circle cx="23" cy="30" r="1.5" fill="#2c3e50" />
                  <circle cx="37" cy="30" r="4" fill="#ffffff" />
                  <circle cx="37" cy="30" r="1.5" fill="#2c3e50" />
                  <path d="M24 38 C24 38, 30 42, 36 38" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>
              <div style={styles.speechBubble}>
                <p style={styles.speechText}>{mascotText || activeLevel.mascotIntro}</p>
                
                {/* Hint Button */}
                {!isExecuting && (
                  <button 
                    id="hint-toggle-btn"
                    onClick={() => { sounds.playClick(); setMascotText(`💡 Hint: ${activeLevel.hint}`); }}
                    style={styles.hintBtn}
                  >
                    Get a Hint 💡
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Toolbox & Code List */}
          <div style={styles.rightCol}>
            <div style={styles.codingGrid}>
              <CommandPanel
                level={activeLevel}
                onAddCommand={handleAddCommand}
                disabled={isExecuting}
              />
              <CodeQueue
                commands={commands}
                maxCommands={activeLevel.maxCommands}
                activeCommandId={activeCommandId}
                selectedBlockId={selectedBlockId}
                isExecuting={isExecuting}
                onRemoveCommand={handleRemoveCommand}
                onUpdateLoopIterations={handleUpdateLoopIterations}
                onSelectBlock={setSelectedBlockId}
                onRun={handleRun}
                onStep={handleStep}
                onReset={handleReset}
                onClear={handleClear}
              />
            </div>
          </div>

        </main>
      )}

      {/* Success Modal overlays */}
      {showSuccessModal && (
        <LevelCompleteModal
          stars={modalStars}
          blocksUsed={countWorkspaceBlocks(commands)}
          gemsCount={collectedGems.length}
          totalGems={getTotalGems()}
          isLastLevel={selectedLevelId === levels.length}
          onNextLevel={handleNextLevel}
          onRetry={handleReset}
          onBackToDashboard={handleBackToDashboard}
        />
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  workspaceWrapper: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    width: '100vw',
    backgroundColor: 'var(--bg-app)',
    overflow: 'hidden',
  },
  topbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px',
    backgroundColor: '#ffffff',
    boxShadow: 'var(--shadow-sm)',
    borderBottom: '1px solid var(--border)',
    flexShrink: 0,
  },
  backBtn: {
    backgroundColor: 'var(--bg-inner)',
    border: '1px solid var(--border)',
    padding: '8px 16px',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.95rem',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  levelTitle: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: 'var(--text-main)',
  },
  topbarActions: {
    display: 'flex',
    gap: '12px',
  },
  resetBtn: {
    backgroundColor: 'var(--warning-light)',
    border: '1px solid var(--warning)',
    color: 'var(--warning-hover)',
    padding: '8px 16px',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.95rem',
    fontWeight: '700',
  },
  workspaceBody: {
    display: 'flex',
    flexDirection: 'row',
    flexGrow: 1,
    padding: '24px',
    gap: '24px',
    overflow: 'hidden',
    alignItems: 'stretch',
    maxWidth: '1400px',
    width: '100%',
    margin: '0 auto',
    // Responsive flex wrapping fallback handled by standard media queries in CSS
  },
  leftCol: {
    flex: '1.1',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    overflowY: 'auto',
    paddingRight: '4px',
  },
  rightCol: {
    flex: '1.5',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  codingGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(220px, 1fr) 1.3fr',
    gap: '20px',
    height: '100%',
    alignItems: 'stretch',
  },
  mascotArea: {
    display: 'flex',
    gap: '16px',
    padding: '16px 20px',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-sm)',
    alignItems: 'center',
  },
  mascotIcon: {
    flexShrink: 0,
  },
  speechBubble: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    alignItems: 'flex-start',
    width: '100%',
  },
  speechText: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: 'var(--text-main)',
    lineHeight: '1.45',
  },
  hintBtn: {
    fontSize: '0.8rem',
    fontWeight: '700',
    color: 'var(--primary)',
    textDecoration: 'underline',
    padding: 0,
    marginTop: '2px',
  },
};
