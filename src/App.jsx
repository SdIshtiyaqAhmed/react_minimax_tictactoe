import { useState, useEffect } from 'react';

function App() {
  // Game board initialization function
  const initializeBoard = () => {
    return Array(9).fill('');
  };

  // State management using React hooks
  const [board, setBoard] = useState(initializeBoard());
  const [currentPlayer, setCurrentPlayer] = useState('X');
  const [gameStatus, setGameStatus] = useState('playing');
  const [winner, setWinner] = useState(null);

  // AI turn automation with useEffect
  useEffect(() => {
    // Trigger AI move when it's AI's turn and game is still playing
    if (currentPlayer === 'O' && gameStatus === 'playing') {
      // Add small delay for better user experience
      const aiMoveTimer = setTimeout(() => {
        const bestMove = getBestMove(board);
        if (bestMove !== null) {
          // Make AI move
          const newBoard = makeMove(board, bestMove, 'O');
          if (newBoard) {
            setBoard(newBoard);
            
            // Check for win or draw after AI move
            const gameResult = checkWinner(newBoard);
            
            if (gameResult) {
              // Game has ended
              if (gameResult === 'draw') {
                setGameStatus('draw');
                setWinner('draw');
              } else {
                setGameStatus('won');
                setWinner(gameResult);
              }
            } else {
              // Game continues, switch back to human player
              setCurrentPlayer('X');
            }
          }
        }
      }, 500); // 500ms delay for better UX

      // Cleanup function to clear timeout if component unmounts or dependencies change
      return () => clearTimeout(aiMoveTimer);
    }
  }, [currentPlayer, gameStatus, board]); // Dependencies: trigger when these change

  // Reset game function
  const resetGame = () => {
    setBoard(initializeBoard());
    setCurrentPlayer('X');
    setGameStatus('playing');
    setWinner(null);
  };

  // Move validation and placement logic
  const makeMove = (board, position, player) => {
    // Validate position is within bounds
    if (position < 0 || position > 8) {
      return null;
    }
    
    // Validate position is empty
    if (board[position] !== '') {
      return null;
    }
    
    // Create new board with move
    const newBoard = [...board];
    newBoard[position] = player;
    return newBoard;
  };

  // Get available moves (empty cells)
  const getAvailableMoves = (board) => {
    const availableMoves = [];
    for (let i = 0; i < board.length; i++) {
      if (board[i] === '') {
        availableMoves.push(i);
      }
    }
    return availableMoves;
  };

  // Minimax algorithm implementation with alpha-beta pruning
  const minimax = (board, depth, isMaximizing, alpha = -Infinity, beta = Infinity) => {
    const winner = checkWinner(board);
    
    // Terminal state evaluation (win/lose/draw scoring)
    if (winner === 'O') return 10 - depth; // AI wins (higher score for faster wins)
    if (winner === 'X') return depth - 10; // Human wins (lower score for faster losses)
    if (winner === 'draw') return 0;       // Draw
    
    const availableMoves = getAvailableMoves(board);
    
    if (isMaximizing) {
      // AI's turn - maximize score
      let maxScore = -Infinity;
      for (let move of availableMoves) {
        const newBoard = makeMove([...board], move, 'O');
        if (newBoard) {
          const score = minimax(newBoard, depth + 1, false, alpha, beta);
          maxScore = Math.max(maxScore, score);
          alpha = Math.max(alpha, score);
          if (beta <= alpha) break; // Alpha-beta pruning
        }
      }
      return maxScore;
    } else {
      // Human's turn - minimize score
      let minScore = Infinity;
      for (let move of availableMoves) {
        const newBoard = makeMove([...board], move, 'X');
        if (newBoard) {
          const score = minimax(newBoard, depth + 1, true, alpha, beta);
          minScore = Math.min(minScore, score);
          beta = Math.min(beta, score);
          if (beta <= alpha) break; // Alpha-beta pruning
        }
      }
      return minScore;
    }
  };

  // AI move selection logic using Minimax algorithm
  const getBestMove = (board) => {
    const availableMoves = getAvailableMoves(board);
    
    if (availableMoves.length === 0) {
      return null; // No moves available
    }
    
    let bestMove = availableMoves[0];
    let bestScore = -Infinity;
    const optimalMoves = [];
    
    // Evaluate each available move
    for (let move of availableMoves) {
      const newBoard = makeMove([...board], move, 'O');
      if (newBoard) {
        // Check for immediate win - prioritize winning moves
        const immediateResult = checkWinner(newBoard);
        if (immediateResult === 'O') {
          return move; // Immediate win - return this move immediately
        }
        
        // Use Minimax to evaluate the move
        const score = minimax(newBoard, 0, false);
        
        if (score > bestScore) {
          bestScore = score;
          bestMove = move;
          optimalMoves.length = 0; // Clear previous optimal moves
          optimalMoves.push(move);
        } else if (score === bestScore) {
          optimalMoves.push(move); // Add to list of equally good moves
        }
      }
    }
    
    // Select from optimal moves (if multiple moves have equal scores)
    if (optimalMoves.length > 1) {
      const randomIndex = Math.floor(Math.random() * optimalMoves.length);
      return optimalMoves[randomIndex];
    }
    
    return bestMove;
  };

  // Win condition detection logic
  const checkWinner = (board) => {
    // Define all possible winning patterns (indices for 3x3 grid)
    const winPatterns = [
      // Horizontal wins
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      // Vertical wins
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      // Diagonal wins
      [0, 4, 8], [2, 4, 6]
    ];

    // Check each winning pattern
    for (let pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a]; // Return the winner ('X' or 'O')
      }
    }

    // Check for draw (board is full with no winner)
    if (board.every(cell => cell !== '')) {
      return 'draw';
    }

    // Game is still ongoing
    return null;
  };

  // Handle cell click with move validation (human player only)
  const handleCellClick = (index) => {
    // Prevent moves if game is over or it's not human player's turn
    if (gameStatus !== 'playing' || currentPlayer !== 'X') {
      return;
    }
    
    // Validate and make human move
    const newBoard = makeMove(board, index, 'X');
    if (newBoard) {
      setBoard(newBoard);
      
      // Check for win or draw after human move
      const gameResult = checkWinner(newBoard);
      
      if (gameResult) {
        // Game has ended
        if (gameResult === 'draw') {
          setGameStatus('draw');
          setWinner('draw');
        } else {
          setGameStatus('won');
          setWinner(gameResult);
        }
      } else {
        // Game continues, switch to AI player (useEffect will handle AI move)
        setCurrentPlayer('O');
      }
    }
  };

  // Handle cell hover effects
  const handleCellMouseEnter = (e) => {
    if (gameStatus === 'playing' && currentPlayer === 'X') {
      e.target.style.boxShadow = '0 0 20px #00ffff, inset 0 0 10px rgba(0, 255, 255, 0.2)';
      e.target.style.backgroundColor = '#2a2a2a';
    }
  };

  const handleCellMouseLeave = (e) => {
    e.target.style.boxShadow = '0 0 10px rgba(0, 255, 255, 0.3)';
    e.target.style.backgroundColor = '#1a1a1a';
  };

  // Handle button hover effects
  const handleButtonMouseEnter = (e) => {
    e.target.style.boxShadow = '0 0 20px #00ffff, inset 0 0 10px rgba(0, 255, 255, 0.2)';
    e.target.style.backgroundColor = 'rgba(0, 255, 255, 0.1)';
  };

  const handleButtonMouseLeave = (e) => {
    e.target.style.boxShadow = '0 0 10px rgba(0, 255, 255, 0.3)';
    e.target.style.backgroundColor = 'transparent';
  };

  // Neon styling using CSS-in-JS
  const neonStyles = {
    container: {
      backgroundColor: '#0a0a0a',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      fontFamily: 'monospace',
      color: '#00ffff'
    },
    title: {
      fontSize: '2.5rem',
      fontWeight: 'bold',
      marginBottom: '2rem',
      textShadow: '0 0 20px #00ffff, 0 0 30px #00ffff',
      color: '#00ffff'
    },
    board: {
      display: 'grid',
      gridTemplate: 'repeat(3, 1fr) / repeat(3, 1fr)',
      gap: '4px',
      padding: '20px',
      border: '2px solid #00ffff',
      borderRadius: '10px',
      boxShadow: '0 0 20px #00ffff, inset 0 0 20px rgba(0, 255, 255, 0.1)',
      backgroundColor: '#1a1a1a'
    },
    cell: {
      width: '80px',
      height: '80px',
      backgroundColor: '#1a1a1a',
      border: '1px solid #00ffff',
      borderRadius: '5px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '2rem',
      fontWeight: 'bold',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    cellX: {
      color: '#00ffff',
      textShadow: '0 0 10px #00ffff, 0 0 20px #00ffff'
    },
    cellO: {
      color: '#ff00ff',
      textShadow: '0 0 10px #ff00ff, 0 0 20px #ff00ff'
    },
    cellEmpty: {
      color: '#00ffff',
      textShadow: '0 0 10px currentColor',
      boxShadow: '0 0 10px rgba(0, 255, 255, 0.3)'
    },
    gameInfo: {
      marginTop: '2rem',
      fontSize: '1.2rem',
      textAlign: 'center',
      textShadow: '0 0 10px #00ffff, 0 0 15px #00ffff'
    },
    resetButton: {
      marginTop: '1rem',
      padding: '10px 20px',
      backgroundColor: 'transparent',
      border: '2px solid #00ffff',
      borderRadius: '5px',
      color: '#00ffff',
      fontSize: '1rem',
      cursor: 'pointer',
      textShadow: '0 0 10px #00ffff',
      boxShadow: '0 0 10px rgba(0, 255, 255, 0.3)',
      transition: 'all 0.3s ease'
    }
  };

  // Get cell style based on content
  const getCellStyle = (cell) => {
    const baseStyle = { ...neonStyles.cell };
    
    if (cell === 'X') {
      return { ...baseStyle, ...neonStyles.cellX };
    } else if (cell === 'O') {
      return { ...baseStyle, ...neonStyles.cellO };
    } else {
      return { ...baseStyle, ...neonStyles.cellEmpty };
    }
  };

  // Basic game interface JSX structure
  return (
    <div style={neonStyles.container}>
      <h1 style={neonStyles.title}>Tic-Tac-Toe</h1>
      
      <div style={neonStyles.board}>
        {board.map((cell, index) => (
          <div
            key={index}
            style={getCellStyle(cell)}
            onClick={() => handleCellClick(index)}
            onMouseEnter={handleCellMouseEnter}
            onMouseLeave={handleCellMouseLeave}
          >
            {cell}
          </div>
        ))}
      </div>

      <div style={neonStyles.gameInfo}>
        {gameStatus === 'playing' && <div>Current Player: {currentPlayer}</div>}
        {gameStatus === 'won' && <div>🎉 Winner: {winner}! 🎉</div>}
        {gameStatus === 'draw' && <div>🤝 It's a Draw! 🤝</div>}
        
        <button 
          style={neonStyles.resetButton}
          onClick={resetGame}
          onMouseEnter={handleButtonMouseEnter}
          onMouseLeave={handleButtonMouseLeave}
        >
          Reset Game
        </button>
      </div>
    </div>
  );
}

export default App;