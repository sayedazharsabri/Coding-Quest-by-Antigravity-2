export type CommandType = 'move' | 'left' | 'right' | 'loop' | 'if_red' | 'if_blue';

export interface Command {
  id: string;
  type: CommandType;
  // For loops
  iterations?: number;
  nestedCommands?: Command[];
  // For conditionals (though type includes details, we can keep it clean)
}

export type CellType = 'path' | 'wall' | 'gem' | 'goal' | 'red_tile' | 'blue_tile';

export type Direction = 'up' | 'right' | 'down' | 'left';

export interface Position {
  x: number;
  y: number;
}

export interface RobotState extends Position {
  dir: Direction;
}

export interface Level {
  id: number;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  grid: CellType[][]; // [y][x] coordinates
  startPos: RobotState;
  maxCommands: number;
  starLimits: {
    three: number; // Max commands used to get 3 stars
    two: number;   // Max commands used to get 2 stars
  };
  availableCommands: CommandType[];
  mascotIntro: string;
  hint: string;
}
