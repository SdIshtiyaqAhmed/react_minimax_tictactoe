# Tic-Tac-Toe AI 🎮

A modern React-based Tic-Tac-Toe game featuring an unbeatable AI opponent powered by the Minimax algorithm, with a stunning neon visual aesthetic.

## ✨ Features

- **🤖 Smart AI**: Powered by the Minimax algorithm with alpha-beta pruning
- **🎨 Neon Aesthetic**: Dark theme with glowing CSS effects using box-shadow
- **⚛️ Modern React**: Built with React 18 hooks and functional components
- **🧪 Comprehensive Testing**: Property-based testing with 100+ test iterations
- **📱 Single File Implementation**: All logic contained in one React component
- **🚀 Fast Development**: Vite-powered development server

## 🎯 Game Rules

- Human player (X) always goes first
- AI opponent (O) responds with optimal moves
- First to get three marks in a row (horizontal, vertical, or diagonal) wins
- If the board fills without a winner, the game ends in a draw

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd tic-tac-toe-ai

# Install dependencies
npm install

# Start development server
npm run dev
```

The game will be available at `http://localhost:5173/`

## 📜 Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build

# Testing
npm test             # Run all tests
npm run test:watch   # Run tests in watch mode
```

## 🧠 AI Algorithm

The AI uses the **Minimax algorithm** with the following features:

- **Alpha-Beta Pruning**: Optimizes performance by eliminating unnecessary branches
- **Depth-Based Scoring**: Prefers faster wins and slower losses
- **Immediate Win Detection**: Prioritizes winning moves above all others
- **Draw Detection**: Considers a draw as a neutral outcome

### Scoring System

- **AI Win**: `10 - depth` (faster wins score higher)
- **Human Win**: `depth - 10` (slower losses score higher)
- **Draw**: `0` (neutral outcome)

## 🎨 Visual Design

The game features a distinctive neon aesthetic:

- **Dark Background**: Deep black (`#0a0a0a`) for contrast
- **Neon Colors**: Cyan (`#00ffff`) glowing effects
- **CSS Box-Shadow**: Multiple shadow layers for authentic glow
- **Smooth Transitions**: 0.3s ease transitions for interactions
- **Hover Effects**: Enhanced glow on interactive elements

## 🧪 Testing Strategy

The project uses a dual testing approach:

### Property-Based Testing
- **Fast-Check Library**: Generates random test cases
- **100 Iterations**: Each property tested across 100 random inputs
- **Universal Properties**: Tests behaviors that should hold for all valid inputs

### Unit Testing
- **Node.js Test Runner**: Built-in testing framework
- **Integration Tests**: End-to-end game flow validation
- **Edge Cases**: Specific scenarios and boundary conditions

### Test Coverage

- ✅ Game initialization and state management
- ✅ Move validation and placement
- ✅ Win detection across all patterns
- ✅ Draw condition detection
- ✅ AI decision making and Minimax algorithm
- ✅ Human-AI interaction flow
- ✅ Complete game scenarios

## 📁 Project Structure

```
tic-tac-toe-ai/
├── src/
│   ├── App.jsx          # Main game component
│   ├── App.test.js      # Comprehensive test suite
│   └── main.jsx         # React DOM entry point
├── .kiro/specs/         # Feature specifications
│   └── tic-tac-toe-ai/
│       ├── requirements.md  # EARS-compliant requirements
│       ├── design.md        # Technical design document
│       └── tasks.md         # Implementation task list
├── index.html           # HTML entry point
├── vite.config.js       # Vite configuration
├── package.json         # Dependencies and scripts
└── README.md           # This file
```

## 🔧 Technical Implementation

### State Management
```javascript
const [board, setBoard] = useState(Array(9).fill(''));
const [currentPlayer, setCurrentPlayer] = useState('X');
const [gameStatus, setGameStatus] = useState('playing');
const [winner, setWinner] = useState(null);
```

### Core Functions
- `makeMove()`: Validates and places moves
- `checkWinner()`: Detects win conditions and draws
- `minimax()`: AI decision-making algorithm
- `getBestMove()`: Selects optimal AI moves

### React Hooks Usage
- `useState`: Game state management
- `useEffect`: AI turn automation with cleanup

## 🎮 How to Play

1. **Start**: The game begins with an empty 3×3 grid
2. **Your Turn**: Click any empty cell to place your X
3. **AI Response**: The AI automatically responds with its O
4. **Win Condition**: Get three marks in a row to win
5. **Reset**: The game can be reset at any time

## 🏆 AI Behavior

The AI is designed to be unbeatable:

- **Perfect Play**: Uses optimal strategy from game theory
- **Defensive**: Blocks human winning moves
- **Offensive**: Takes winning opportunities immediately
- **Strategic**: Controls center and corners when possible

## 🤝 Contributing

This project follows spec-driven development:

1. Review requirements in `.kiro/specs/tic-tac-toe-ai/requirements.md`
2. Check design document for technical details
3. Run tests to ensure changes don't break functionality
4. Follow the existing code style and patterns

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- Built using modern React patterns and hooks
- Minimax algorithm implementation with alpha-beta pruning
- Property-based testing with Fast-Check library
- Neon aesthetic inspired by retro gaming

---