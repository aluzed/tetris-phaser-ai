# Tetris with Phaser, TypeScript and Vite

A classic Tetris game built with Phaser 3, TypeScript and Vite.

## Features

- Classic Tetris gameplay with all 7 tetromino pieces
- Score system with level progression
- Controls: arrow keys for movement, rotation and hard drop
- Game grid visualization with colored pieces
- Next piece preview
- Pause/resume functionality (ESC key)

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

### Development

To run the development server:

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:3000`

### Build

To build for production:

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Controls

- **Left Arrow**: Move piece left
- **Right Arrow**: Move piece right
- **Down Arrow**: Soft drop (move down faster)
- **Up Arrow**: Rotate piece
- **Space**: Hard drop (instant drop)
- **ESC**: Pause/resume game

## Game Logic

- The game grid is 10x20 cells
- Pieces fall at a speed that increases with each level
- Clearing lines increases score and level
- The game ends when a new piece cannot be placed

## Project Structure

```
├── src/
│   ├── scenes/
│   │   ├── GameScene.ts    # Main game logic
│   │   └── UIScene.ts      # User interface
│   ├── main.ts             # Phaser game configuration
│   └── style.css           # Game styles
├── public/                 # Static assets
├── index.html              # Main HTML file
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript configuration
└── package.json
```

## Technologies Used

- [Phaser 3](https://phaser.io/) - Game framework
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- [Vite](https://vitejs.dev/) - Build tool and dev server

## License

ISC