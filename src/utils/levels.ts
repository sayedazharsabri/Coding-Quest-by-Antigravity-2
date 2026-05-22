import { Level } from '../types/game';

export const levels: Level[] = [
  {
    id: 1,
    title: "1. Robo's First Steps",
    description: "Move Robo forward in a straight line to reach the magic power crystal.",
    difficulty: "easy",
    grid: [
      ['wall', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'path', 'path', 'goal', 'wall'],
      ['wall', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'wall', 'wall', 'wall', 'wall'],
    ],
    startPos: { x: 1, y: 2, dir: 'right' },
    maxCommands: 4,
    starLimits: { three: 2, two: 3 },
    availableCommands: ['move'],
    mascotIntro: "Hi there! I'm Robo, your friendly space explorer! Can you write a program to help me walk forward to the shiny purple crystal?",
    hint: "Click the blue 'Move Forward' block twice to add it to your program, then press 'Run Code'!"
  },
  {
    id: 2,
    title: "2. The Big Corner",
    description: "Learn how to turn Robo left or right to follow the winding path.",
    difficulty: "easy",
    grid: [
      ['wall', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'wall', 'wall', 'goal', 'wall'],
      ['wall', 'wall', 'wall', 'path', 'wall'],
      ['wall', 'path', 'path', 'path', 'wall'],
      ['wall', 'wall', 'wall', 'wall', 'wall'],
    ],
    startPos: { x: 1, y: 3, dir: 'right' },
    maxCommands: 6,
    starLimits: { three: 4, two: 5 },
    availableCommands: ['move', 'left', 'right'],
    mascotIntro: "Oops! There is a big wall in front of me! I need to turn to stay on the path. Remember, turning doesn't move me forward, it just changes the way I face!",
    hint: "Move forward 2 spaces, turn left, then move forward 2 more spaces to reach the crystal!"
  },
  {
    id: 3,
    title: "3. Loop-de-Loop!",
    description: "Use loops to repeat movements and collect shiny space gems along the way.",
    difficulty: "medium",
    grid: [
      ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'path', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'gem', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'gem', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'gem', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'goal', 'wall', 'wall', 'wall', 'wall'],
    ],
    startPos: { x: 1, y: 1, dir: 'down' },
    maxCommands: 2, // Forces using a loop
    starLimits: { three: 1, two: 2 },
    availableCommands: ['move', 'loop'],
    mascotIntro: "Phew! This path is very long. I could walk step by step, but my memory is small! Can you use a 'Repeat Loop' to make me move down 4 times in just one block?",
    hint: "Add a 'Repeat Loop' to your program, set it to repeat 4 times, drag/place a 'Move Forward' block inside it, and hit Run!"
  },
  {
    id: 4,
    title: "4. Color Sensors",
    description: "Use color sensors to make decisions when Robo stands on colored tiles.",
    difficulty: "medium",
    grid: [
      ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'goal', 'path', 'path', 'wall', 'wall'],
      ['wall', 'wall', 'wall', 'red_tile', 'wall', 'wall'],
      ['wall', 'wall', 'wall', 'path', 'wall', 'wall'],
      ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
    ],
    startPos: { x: 3, y: 4, dir: 'up' },
    maxCommands: 5,
    starLimits: { three: 3, two: 4 },
    availableCommands: ['move', 'left', 'right', 'if_red'],
    mascotIntro: "Look, a red tile! I have a special color sensor. When I stand on a red tile, I can make a decision. Use the pink 'If standing on Red' block to make me turn!",
    hint: "Move forward 1 space to stand on the red tile. Then use 'If standing on Red' to turn left. Finally, move forward 2 spaces!"
  },
  {
    id: 5,
    title: "5. The Grand Maze",
    description: "Combine loops, turns, and color sensors to solve the ultimate spiral adventure.",
    difficulty: "hard",
    grid: [
      ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
      ['wall', 'path', 'path', 'path', 'path', 'wall'],
      ['wall', 'red_tile', 'wall', 'wall', 'path', 'wall'],
      ['wall', 'path', 'wall', 'goal', 'blue_tile', 'wall'],
      ['wall', 'path', 'blue_tile', 'path', 'path', 'wall'],
      ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
    ],
    startPos: { x: 1, y: 3, dir: 'up' },
    maxCommands: 8,
    starLimits: { three: 5, two: 7 },
    availableCommands: ['move', 'left', 'right', 'loop', 'if_red', 'if_blue'],
    mascotIntro: "Wow! This is a real puzzle! I need to go around the spiral. Can you write a program that uses my color sensors (Red to turn, Blue to turn) to find the crystal?",
    hint: "Create a loop that repeats several times. Inside it, move forward, and add checks: 'If on Red' turn right, 'If on Blue' turn right!"
  }
];
