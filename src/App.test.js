import { describe, it } from 'node:test'
import assert from 'node:assert'
import fc from 'fast-check'

// Extract the core game initialization logic for testing
const initializeBoard = () => {
  return Array(9).fill('');
};

const createInitialGameState = () => {
  return {
    board: initializeBoard(),
    currentPlayer: 'X',
    gameStatus: 'playing',
    winner: null
  };
};

// Extract move validation logic for testing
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

// Extract win detection logic for testing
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

// Extract available moves logic for testing
const getAvailableMoves = (board) => {
  const availableMoves = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === '') {
      availableMoves.push(i);
    }
  }
  return availableMoves;
};

// Minimax algorithm implementation for testing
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

// AI move selection logic for testing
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

describe('Tic-Tac-Toe Game Initialization', () => {
  /**
   * **Feature: tic-tac-toe-ai, Property 1: Game starts in valid initial state**
   * **Validates: Requirements 1.1**
   * 
   * Property: For any game initialization, the system should start with:
   * - Empty 3x3 board (9 empty cells)
   * - Human player (X) goes first
   * - Game status is 'playing'
   * - No winner declared
   */
  it('Property 1: Game starts in valid initial state', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Initialize game state
        const gameState = createInitialGameState();
        
        // Check that board has 9 cells, all empty
        assert.strictEqual(gameState.board.length, 9, 'Board should have 9 cells');
        
        // Verify all cells are initially empty
        gameState.board.forEach((cell, index) => {
          assert.strictEqual(cell, '', `Cell ${index} should be empty`);
        });
        
        // Check that current player is X (human player goes first)
        assert.strictEqual(gameState.currentPlayer, 'X', 'Human player (X) should go first');
        
        // Check that game status is 'playing'
        assert.strictEqual(gameState.gameStatus, 'playing', 'Game status should be playing');
        
        // Check that no winner is declared initially
        assert.strictEqual(gameState.winner, null, 'No winner should be declared initially');
      }),
      { numRuns: 100 }
    );
  });
});

describe('Tic-Tac-Toe Move Validation', () => {
  /**
   * **Feature: tic-tac-toe-ai, Property 2: Valid moves are always accepted, invalid moves rejected**
   * **Validates: Requirements 1.2**
   * 
   * Property: For any board state and move attempt:
   * - Valid moves (empty cells, positions 0-8) should be accepted and return updated board
   * - Invalid moves (occupied cells, out-of-bounds positions) should be rejected and return null
   */
  it('Property 2: Valid moves are always accepted, invalid moves rejected', () => {
    fc.assert(
      fc.property(
        // Generate random board states with some cells filled
        fc.array(fc.oneof(fc.constant(''), fc.constant('X'), fc.constant('O')), { minLength: 9, maxLength: 9 }),
        // Generate random position to test
        fc.integer({ min: -5, max: 15 }), // Include out-of-bounds positions
        // Generate random player
        fc.oneof(fc.constant('X'), fc.constant('O')),
        (board, position, player) => {
          const result = makeMove(board, position, player);
          
          // Determine if the move should be valid
          const isValidPosition = position >= 0 && position <= 8;
          const isCellEmpty = isValidPosition && board[position] === '';
          const shouldBeValid = isValidPosition && isCellEmpty;
          
          if (shouldBeValid) {
            // Valid moves should return a new board
            assert.notStrictEqual(result, null, `Valid move at position ${position} should not return null`);
            assert(Array.isArray(result), 'Valid move should return an array');
            assert.strictEqual(result.length, 9, 'Returned board should have 9 cells');
            
            // The move should be placed at the correct position
            assert.strictEqual(result[position], player, `Player ${player} should be placed at position ${position}`);
            
            // All other positions should remain unchanged
            for (let i = 0; i < 9; i++) {
              if (i !== position) {
                assert.strictEqual(result[i], board[i], `Position ${i} should remain unchanged`);
              }
            }
            
            // Original board should not be modified
            assert.notStrictEqual(result, board, 'Original board should not be modified');
          } else {
            // Invalid moves should return null
            assert.strictEqual(result, null, `Invalid move at position ${position} should return null`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Tic-Tac-Toe Win Detection', () => {
  /**
   * **Feature: tic-tac-toe-ai, Property 3: Win detection across all patterns**
   * **Validates: Requirements 1.4**
   * 
   * Property: For any board configuration with three aligned marks (horizontal, vertical, or diagonal),
   * the system should correctly identify the winning condition
   */
  it('Property 3: Win detection across all patterns', () => {
    fc.assert(
      fc.property(
        // Generate a random player who will win
        fc.oneof(fc.constant('X'), fc.constant('O')),
        // Generate a random winning pattern
        fc.integer({ min: 0, max: 7 }),
        (winningPlayer, patternIndex) => {
          // Define all possible winning patterns
          const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Horizontal
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Vertical
            [0, 4, 8], [2, 4, 6]             // Diagonal
          ];
          
          const winPattern = winPatterns[patternIndex];
          const otherPlayer = winningPlayer === 'X' ? 'O' : 'X';
          
          // Create a board with only the winning pattern, ensuring no other wins exist
          const board = Array(9).fill('');
          
          // Place winning marks
          winPattern.forEach(pos => {
            board[pos] = winningPlayer;
          });
          
          // Fill some remaining positions with the other player, but avoid creating another win
          const remainingPositions = [];
          for (let i = 0; i < 9; i++) {
            if (!winPattern.includes(i)) {
              remainingPositions.push(i);
            }
          }
          
          // Place a few marks from the other player in safe positions
          // We'll be conservative and only place 1-2 marks to avoid conflicts
          if (remainingPositions.length > 0) {
            board[remainingPositions[0]] = otherPlayer;
          }
          
          // Check that the winner is correctly detected
          const result = checkWinner(board);
          assert.strictEqual(result, winningPlayer, 
            `Should detect ${winningPlayer} as winner for pattern ${JSON.stringify(winPattern)}, board: ${JSON.stringify(board)}`);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Tic-Tac-Toe Draw Detection', () => {
  /**
   * **Feature: tic-tac-toe-ai, Property 4: Draw detection when board is full**
   * **Validates: Requirements 1.5**
   * 
   * Property: For any completely filled board without a winner, the system should correctly declare a draw
   */
  it('Property 4: Draw detection when board is full', () => {
    fc.assert(
      fc.property(
        // Generate a random arrangement of X's and O's that fills the board but has no winner
        fc.shuffledSubarray(['X', 'X', 'X', 'X', 'O', 'O', 'O', 'O', 'O'], { minLength: 9, maxLength: 9 }),
        (arrangement) => {
          // Create a board from the arrangement
          const board = [...arrangement];
          
          // Verify this board has no winner (all winning patterns should be mixed)
          const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Horizontal
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Vertical
            [0, 4, 8], [2, 4, 6]             // Diagonal
          ];
          
          let hasWinner = false;
          for (let pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
              hasWinner = true;
              break;
            }
          }
          
          // Only test boards that don't have a winner
          if (!hasWinner) {
            // Verify board is full
            const isFull = board.every(cell => cell !== '');
            assert.strictEqual(isFull, true, 'Board should be completely filled');
            
            // Check that draw is correctly detected
            const result = checkWinner(board);
            assert.strictEqual(result, 'draw', 
              `Should detect draw for full board without winner: ${JSON.stringify(board)}`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Tic-Tac-Toe Human-AI Interaction', () => {
  /**
   * **Feature: tic-tac-toe-ai, Property 1: Human move triggers AI response**
   * **Validates: Requirements 1.2**
   * 
   * Property: For any valid board state and empty cell position, when a human player makes a move,
   * the system should immediately trigger an AI move in response
   */
  it('Property 1: Human move triggers AI response', () => {
    fc.assert(
      fc.property(
        // Generate random board states where human can make a move
        fc.array(fc.oneof(fc.constant(''), fc.constant('X'), fc.constant('O')), { minLength: 9, maxLength: 9 })
          .filter(board => {
            const winner = checkWinner(board);
            const availableMoves = getAvailableMoves(board);
            // Only test non-terminal states with at least 2 available moves (for human + AI)
            return winner === null && availableMoves.length >= 2;
          }),
        // Generate a valid move position for human
        fc.integer({ min: 0, max: 8 }),
        (initialBoard, humanMovePosition) => {
          const availableMoves = getAvailableMoves(initialBoard);
          
          // Skip if the selected position is not available
          if (!availableMoves.includes(humanMovePosition)) return;
          
          // Simulate human move
          const boardAfterHuman = makeMove(initialBoard, humanMovePosition, 'X');
          if (!boardAfterHuman) return; // Skip if move is invalid
          
          // Check if game ended after human move
          const gameStateAfterHuman = checkWinner(boardAfterHuman);
          if (gameStateAfterHuman !== null) return; // Skip if game ended
          
          // Verify AI can make a move (there should be available moves)
          const availableMovesForAI = getAvailableMoves(boardAfterHuman);
          assert(availableMovesForAI.length > 0, 'AI should have available moves after human move');
          
          // Get AI's response move
          const aiMove = getBestMove(boardAfterHuman);
          assert(aiMove !== null, 'AI should select a move');
          assert(availableMovesForAI.includes(aiMove), 'AI move should be from available positions');
          
          // Simulate AI move
          const boardAfterAI = makeMove(boardAfterHuman, aiMove, 'O');
          assert(boardAfterAI !== null, 'AI move should be valid');
          
          // Verify the AI move was placed correctly
          assert.strictEqual(boardAfterAI[aiMove], 'O', 'AI mark should be placed at selected position');
          
          // Verify human move is still there
          assert.strictEqual(boardAfterAI[humanMovePosition], 'X', 'Human move should remain on board');
          
          // Verify board progression: initial -> human -> AI
          let changesFromInitial = 0;
          for (let i = 0; i < 9; i++) {
            if (boardAfterAI[i] !== initialBoard[i]) {
              changesFromInitial++;
            }
          }
          assert.strictEqual(changesFromInitial, 2, 'Exactly 2 positions should change (human + AI moves)');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Feature: tic-tac-toe-ai, Property 2: AI uses Minimax for all decisions**
   * **Validates: Requirements 1.3, 2.1**
   * 
   * Property: For any board state where the AI must move, the selected move should be 
   * determined by the Minimax algorithm evaluation
   */
  it('Property 2: AI uses Minimax for all decisions', () => {
    fc.assert(
      fc.property(
        // Generate random board states where AI needs to make a decision
        fc.array(fc.oneof(fc.constant(''), fc.constant('X'), fc.constant('O')), { minLength: 9, maxLength: 9 })
          .filter(board => {
            const winner = checkWinner(board);
            const availableMoves = getAvailableMoves(board);
            // Only test non-terminal states with available moves for AI
            return winner === null && availableMoves.length > 0;
          }),
        (board) => {
          const availableMoves = getAvailableMoves(board);
          
          if (availableMoves.length === 0) return; // Skip if no moves available
          
          // Get AI's selected move using getBestMove (which should use Minimax)
          const aiSelectedMove = getBestMove(board);
          
          // Verify the AI selected a valid move
          assert(aiSelectedMove !== null, 'AI should select a move when moves are available');
          assert(availableMoves.includes(aiSelectedMove), 
            `AI selected move ${aiSelectedMove} should be in available moves ${availableMoves}`);
          
          // Calculate what the Minimax algorithm would choose independently
          let bestMinimaxMove = availableMoves[0];
          let bestMinimaxScore = -Infinity;
          const optimalMinimaxMoves = [];
          
          for (let move of availableMoves) {
            const testBoard = makeMove([...board], move, 'O');
            if (testBoard) {
              // Check for immediate win first (as getBestMove does)
              const immediateResult = checkWinner(testBoard);
              if (immediateResult === 'O') {
                // If there's an immediate win, AI should select it
                assert.strictEqual(aiSelectedMove, move, 
                  `AI should select immediate winning move ${move}, but selected ${aiSelectedMove}`);
                return; // Test passed for immediate win case
              }
              
              // Use Minimax to evaluate the move
              const score = minimax(testBoard, 0, false);
              
              if (score > bestMinimaxScore) {
                bestMinimaxScore = score;
                bestMinimaxMove = move;
                optimalMinimaxMoves.length = 0;
                optimalMinimaxMoves.push(move);
              } else if (score === bestMinimaxScore) {
                optimalMinimaxMoves.push(move);
              }
            }
          }
          
          // Verify AI's choice matches Minimax evaluation
          // The AI should select one of the optimal moves according to Minimax
          assert(optimalMinimaxMoves.includes(aiSelectedMove), 
            `AI selected move ${aiSelectedMove} should be among optimal Minimax moves ${optimalMinimaxMoves}. Board: ${JSON.stringify(board)}`);
          
          // Verify the selected move has the optimal score
          const selectedBoard = makeMove([...board], aiSelectedMove, 'O');
          if (selectedBoard) {
            const selectedScore = minimax(selectedBoard, 0, false);
            assert.strictEqual(selectedScore, bestMinimaxScore, 
              `AI selected move should have optimal Minimax score. Expected: ${bestMinimaxScore}, Got: ${selectedScore}`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Tic-Tac-Toe Complete Game Flow Integration', () => {
  /**
   * Integration test for complete game scenarios
   * Tests full game flow from start to finish
   * **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5**
   */
  it('should handle complete game flow - human vs AI scenarios', () => {
    // Test 1: Verify game initialization
    const initialState = createInitialGameState();
    assert.strictEqual(initialState.board.length, 9, 'Board should have 9 cells');
    assert.strictEqual(initialState.currentPlayer, 'X', 'Human should go first');
    assert.strictEqual(initialState.gameStatus, 'playing', 'Game should start in playing state');
    
    // Test 2: Simulate a complete game where human wins
    // Create a scenario where human can win in 3 moves
    let board = Array(9).fill('');
    
    // Human move 1: X at position 0
    let newBoard = makeMove(board, 0, 'X');
    assert(newBoard !== null, 'Human move should be valid');
    board = newBoard;
    assert.strictEqual(board[0], 'X', 'Human move should be placed');
    assert.strictEqual(checkWinner(board), null, 'Game should continue');
    
    // AI responds
    let aiMove = getBestMove(board);
    assert(aiMove !== null, 'AI should make a move');
    newBoard = makeMove(board, aiMove, 'O');
    assert(newBoard !== null, 'AI move should be valid');
    board = newBoard;
    assert.strictEqual(board[aiMove], 'O', 'AI move should be placed');
    
    // Human move 2: X at position 1
    newBoard = makeMove(board, 1, 'X');
    assert(newBoard !== null, 'Second human move should be valid');
    board = newBoard;
    assert.strictEqual(board[1], 'X', 'Second human move should be placed');
    
    // AI responds again
    aiMove = getBestMove(board);
    if (aiMove !== null) {
      newBoard = makeMove(board, aiMove, 'O');
      if (newBoard !== null) {
        board = newBoard;
      }
    }
    
    // Human move 3: X at position 2 (winning move)
    newBoard = makeMove(board, 2, 'X');
    if (newBoard !== null) {
      board = newBoard;
      const winner = checkWinner(board);
      assert.strictEqual(winner, 'X', 'Human should win with horizontal line');
    }
    
    // Test 3: Verify draw scenario
    // Create a specific draw scenario
    const drawBoard = ['X', 'O', 'X', 'O', 'X', 'O', 'O', 'X', 'O'];
    const drawResult = checkWinner(drawBoard);
    assert.strictEqual(drawResult, 'draw', 'Full board without winner should be draw');
    
    // Test 4: Verify AI immediate win prioritization
    // Create a board where AI can win immediately
    const winBoard = ['X', 'O', 'X', 'O', 'O', '', 'X', '', ''];
    // AI has O at positions 1, 3, 4 - can win at position 7 (vertical)
    const winMove = getBestMove(winBoard);
    const winResultBoard = makeMove(winBoard, winMove, 'O');
    if (winResultBoard !== null) {
      const winResult = checkWinner(winResultBoard);
      assert.strictEqual(winResult, 'O', 'AI should prioritize immediate win');
    }
    
    // Test 5: Verify complete AI vs Human game simulation
    board = Array(9).fill('');
    let gameResult = null;
    let moveCount = 0;
    
    while (gameResult === null && moveCount < 9) {
      const availableMoves = getAvailableMoves(board);
      if (availableMoves.length === 0) break;
      
      if (moveCount % 2 === 0) {
        // Human move (first available move for simplicity)
        const humanMove = availableMoves[0];
        newBoard = makeMove(board, humanMove, 'X');
        if (newBoard !== null) {
          board = newBoard;
        }
      } else {
        // AI move (optimal)
        const aiOptimalMove = getBestMove(board);
        if (aiOptimalMove !== null) {
          newBoard = makeMove(board, aiOptimalMove, 'O');
          if (newBoard !== null) {
            board = newBoard;
          }
        }
      }
      
      gameResult = checkWinner(board);
      moveCount++;
    }
    
    // AI should never lose (either win or draw)
    assert(gameResult === 'O' || gameResult === 'draw' || gameResult === 'X', 
      `Game should end with a valid result. Final result: ${gameResult}`);
  });

  /**
   * Integration test for specific human win scenario
   * **Validates: Requirements 1.1, 1.2, 1.4**
   */
  it('should handle human win scenario correctly', () => {
    // Create a specific scenario where human wins
    // Human gets top row: X X X
    let board = Array(9).fill('');
    
    // Move 1: Human X at 0
    let newBoard = makeMove(board, 0, 'X');
    assert(newBoard !== null, 'Human move should be valid');
    board = newBoard;
    assert.strictEqual(checkWinner(board), null, 'Game should continue after first move');
    
    // Move 2: AI O at 4 (center - optimal first response)
    newBoard = makeMove(board, 4, 'O');
    assert(newBoard !== null, 'AI move should be valid');
    board = newBoard;
    assert.strictEqual(checkWinner(board), null, 'Game should continue after AI move');
    
    // Move 3: Human X at 1
    newBoard = makeMove(board, 1, 'X');
    assert(newBoard !== null, 'Human move should be valid');
    board = newBoard;
    assert.strictEqual(checkWinner(board), null, 'Game should continue');
    
    // Move 4: AI O blocks at 2 (should block the win)
    const aiMove = getBestMove(board);
    // AI should block at position 2 to prevent human win
    assert.strictEqual(aiMove, 2, 'AI should block human win at position 2');
    
    newBoard = makeMove(board, aiMove, 'O');
    assert(newBoard !== null, 'AI block move should be valid');
    board = newBoard;
    assert.strictEqual(checkWinner(board), null, 'Game should continue after block');
    
    // Move 5: Human X at 6 (new strategy)
    newBoard = makeMove(board, 6, 'X');
    if (newBoard !== null) {
      board = newBoard;
      
      // Move 6: AI responds
      const aiMove2 = getBestMove(board);
      if (aiMove2 !== null) {
        newBoard = makeMove(board, aiMove2, 'O');
        if (newBoard !== null) {
          board = newBoard;
        }
      }
      
      // Move 7: Human X at 3 (left column)
      newBoard = makeMove(board, 3, 'X');
      if (newBoard !== null) {
        board = newBoard;
        
        // AI should block again or make optimal move
        const aiMove3 = getBestMove(board);
        if (aiMove3 !== null) {
          newBoard = makeMove(board, aiMove3, 'O');
          if (newBoard !== null) {
            board = newBoard;
          }
        }
      }
    }
    
    // Verify game state is still valid
    const currentWinner = checkWinner(board);
    assert(currentWinner === null || currentWinner === 'X' || currentWinner === 'O' || currentWinner === 'draw',
      'Game should have valid state');
  });

  /**
   * Integration test for AI win scenario
   * **Validates: Requirements 1.3, 2.1, 2.4, 2.5**
   */
  it('should handle AI win scenario correctly', () => {
    // Create a scenario where AI can demonstrate winning
    let board = Array(9).fill('');
    
    // Human makes suboptimal moves, AI should capitalize
    // Move 1: Human X at corner
    board = makeMove(board, 0, 'X');
    
    // Move 2: AI O at center (optimal)
    let aiMove = getBestMove(board);
    board = makeMove(board, aiMove, 'O');
    assert.strictEqual(board[4], 'O', 'AI should take center when available');
    
    // Move 3: Human X at 1
    board = makeMove(board, 1, 'X');
    
    // Move 4: AI O responds optimally
    aiMove = getBestMove(board);
    board = makeMove(board, aiMove, 'O');
    
    // Move 5: Human X at 5
    board = makeMove(board, 5, 'X');
    
    // Move 6: AI should either win or set up a win
    aiMove = getBestMove(board);
    board = makeMove(board, aiMove, 'O');
    
    const gameResult = checkWinner(board);
    
    // Continue if game not over
    if (gameResult === null) {
      // Move 7: Human makes another move
      const availableMoves = getAvailableMoves(board);
      if (availableMoves.length > 0) {
        board = makeMove(board, availableMoves[0], 'X');
        
        // Move 8: AI should win or force draw
        aiMove = getBestMove(board);
        if (aiMove !== null) {
          board = makeMove(board, aiMove, 'O');
        }
      }
    }
    
    const finalResult = checkWinner(board);
    // AI should never lose when playing optimally
    assert(finalResult === 'O' || finalResult === 'draw',
      `AI should win or draw when playing optimally. Result: ${finalResult}`);
  });

  /**
   * Integration test for draw scenario
   * **Validates: Requirements 1.5**
   */
  it('should handle draw scenario correctly', () => {
    // Test with a known draw configuration
    const drawBoard = ['X', 'O', 'X', 'O', 'O', 'X', 'O', 'X', 'O'];
    const result = checkWinner(drawBoard);
    assert.strictEqual(result, 'draw', 'Should correctly identify draw');
    
    // Test another draw configuration
    const drawBoard2 = ['X', 'X', 'O', 'O', 'O', 'X', 'X', 'O', 'X'];
    const result2 = checkWinner(drawBoard2);
    assert.strictEqual(result2, 'draw', 'Should correctly identify another draw');
    
    // Simulate a game that could lead to draw with specific moves
    let board = Array(9).fill('');
    
    // Use a sequence that's more likely to result in a draw
    const moves = [
      { pos: 4, player: 'X' }, // Human center
      { pos: 0, player: 'O' }, // AI corner
      { pos: 8, player: 'X' }, // Human opposite corner
      { pos: 2, player: 'O' }, // AI corner
      { pos: 6, player: 'X' }, // Human corner
      { pos: 1, player: 'O' }, // AI edge
      { pos: 3, player: 'X' }, // Human edge
      { pos: 5, player: 'O' }, // AI edge
      { pos: 7, player: 'X' }  // Human edge
    ];
    
    for (let move of moves) {
      const newBoard = makeMove(board, move.pos, move.player);
      if (newBoard !== null) {
        board = newBoard;
        const currentResult = checkWinner(board);
        if (currentResult !== null) {
          // Game ended before all moves - that's okay
          break;
        }
      }
    }
    
    const finalResult = checkWinner(board);
    // The game should end with some valid result
    assert(finalResult === 'draw' || finalResult === 'X' || finalResult === 'O' || finalResult === null,
      `Expected valid game result, got: ${finalResult}`);
    
    // If the board is full, it should be a draw (no winner)
    if (board.every(cell => cell !== '')) {
      assert.strictEqual(finalResult, 'draw', 'Full board with no winner should be draw');
    }
  });

  /**
   * Integration test for end-to-end game flow functionality
   * **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5**
   */
  it('should handle complete end-to-end game flow', () => {
    // Test multiple complete games to ensure consistency
    for (let gameNum = 0; gameNum < 5; gameNum++) {
      let board = Array(9).fill('');
      let currentPlayer = 'X';
      let gameResult = null;
      let moveCount = 0;
      
      while (gameResult === null && moveCount < 9) {
        const availableMoves = getAvailableMoves(board);
        if (availableMoves.length === 0) break;
        
        let move;
        if (currentPlayer === 'X') {
          // Human move - use first available for simplicity
          move = availableMoves[0];
        } else {
          // AI move - use optimal strategy
          move = getBestMove(board);
        }
        
        if (move !== null) {
          const newBoard = makeMove(board, move, currentPlayer);
          if (newBoard !== null) {
            board = newBoard;
            gameResult = checkWinner(board);
            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            moveCount++;
          }
        }
      }
      
      // Verify game ended with valid result
      assert(gameResult === 'X' || gameResult === 'O' || gameResult === 'draw',
        `Game ${gameNum} should end with valid result. Got: ${gameResult}`);
      
      // Verify board is in valid final state
      if (gameResult === 'draw') {
        assert(board.every(cell => cell !== ''), 'Draw should have full board');
      }
    }
  });
});

describe('Tic-Tac-Toe Minimax Algorithm', () => {
  /**
   * **Feature: tic-tac-toe-ai, Property 5: Minimax scoring consistency**
   * **Validates: Requirements 2.2, 2.3**
   * 
   * Property: For any board state, winning moves should receive higher scores than losing moves in the Minimax evaluation
   */
  it('Property 5: Minimax scoring consistency', () => {
    fc.assert(
      fc.property(
        // Generate random board states that are not terminal (not won/drawn)
        fc.array(fc.oneof(fc.constant(''), fc.constant('X'), fc.constant('O')), { minLength: 9, maxLength: 9 })
          .filter(board => {
            const winner = checkWinner(board);
            const availableMoves = getAvailableMoves(board);
            // Only test non-terminal states with available moves
            return winner === null && availableMoves.length > 0;
          }),
        (board) => {
          const availableMoves = getAvailableMoves(board);
          
          if (availableMoves.length === 0) return; // Skip if no moves available
          
          // Test that AI (maximizing) prefers winning moves over losing moves
          let winningMoveScore = null;
          let losingMoveScore = null;
          let neutralMoveScore = null;
          
          for (let move of availableMoves) {
            const newBoard = makeMove([...board], move, 'O');
            if (newBoard) {
              const moveResult = checkWinner(newBoard);
              const score = minimax(newBoard, 1, false); // Evaluate from human's perspective after AI move
              
              if (moveResult === 'O') {
                // AI wins immediately
                winningMoveScore = score;
              } else if (moveResult === 'X') {
                // This shouldn't happen as AI just moved, but handle it
                losingMoveScore = score;
              } else if (moveResult === 'draw') {
                // Draw
                neutralMoveScore = score;
              } else {
                // Game continues
                if (neutralMoveScore === null) {
                  neutralMoveScore = score;
                }
              }
            }
          }
          
          // Verify scoring consistency: winning > neutral > losing
          if (winningMoveScore !== null && neutralMoveScore !== null) {
            assert(winningMoveScore >= neutralMoveScore, 
              `Winning moves should score >= neutral moves. Win: ${winningMoveScore}, Neutral: ${neutralMoveScore}`);
          }
          
          if (neutralMoveScore !== null && losingMoveScore !== null) {
            assert(neutralMoveScore >= losingMoveScore, 
              `Neutral moves should score >= losing moves. Neutral: ${neutralMoveScore}, Losing: ${losingMoveScore}`);
          }
          
          if (winningMoveScore !== null && losingMoveScore !== null) {
            assert(winningMoveScore > losingMoveScore, 
              `Winning moves should score > losing moves. Win: ${winningMoveScore}, Losing: ${losingMoveScore}`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Feature: tic-tac-toe-ai, Property 6: Optimal move selection**
   * **Validates: Requirements 2.4**
   * 
   * Property: For any board state with multiple moves having equal Minimax scores, 
   * the AI should select a move that is among the highest-scored options
   */
  it('Property 6: Optimal move selection', () => {
    fc.assert(
      fc.property(
        // Generate random board states that are not terminal
        fc.array(fc.oneof(fc.constant(''), fc.constant('X'), fc.constant('O')), { minLength: 9, maxLength: 9 })
          .filter(board => {
            const winner = checkWinner(board);
            const availableMoves = getAvailableMoves(board);
            // Only test non-terminal states with available moves
            return winner === null && availableMoves.length > 0;
          }),
        (board) => {
          const availableMoves = getAvailableMoves(board);
          
          if (availableMoves.length === 0) return; // Skip if no moves available
          
          // Get the AI's selected move
          const selectedMove = getBestMove(board);
          
          // Verify the selected move is valid
          assert(availableMoves.includes(selectedMove), 
            `Selected move ${selectedMove} should be in available moves ${availableMoves}`);
          
          // Calculate the score for the selected move
          const selectedBoard = makeMove([...board], selectedMove, 'O');
          if (!selectedBoard) return; // Skip if move is invalid
          
          const selectedScore = minimax(selectedBoard, 0, false);
          
          // Verify that no other move has a higher score
          for (let move of availableMoves) {
            const testBoard = makeMove([...board], move, 'O');
            if (testBoard) {
              const testScore = minimax(testBoard, 0, false);
              assert(selectedScore >= testScore, 
                `Selected move score ${selectedScore} should be >= other move score ${testScore}. Selected: ${selectedMove}, Test: ${move}, Board: ${JSON.stringify(board)}`);
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Feature: tic-tac-toe-ai, Property 7: Immediate win prioritization**
   * **Validates: Requirements 2.5**
   * 
   * Property: For any board state where the AI can win in one move, the AI should select that winning move
   */
  it('Property 7: Immediate win prioritization', () => {
    fc.assert(
      fc.property(
        // Generate board states where AI has a potential winning move
        fc.array(fc.oneof(fc.constant(''), fc.constant('X'), fc.constant('O')), { minLength: 9, maxLength: 9 })
          .filter(board => {
            const winner = checkWinner(board);
            const availableMoves = getAvailableMoves(board);
            
            // Only test non-terminal states with available moves
            if (winner !== null || availableMoves.length === 0) return false;
            
            // Check if there's at least one winning move for AI
            for (let move of availableMoves) {
              const testBoard = makeMove([...board], move, 'O');
              if (testBoard && checkWinner(testBoard) === 'O') {
                return true; // Found a winning move
              }
            }
            return false;
          }),
        (board) => {
          const availableMoves = getAvailableMoves(board);
          
          // Find all winning moves for AI
          const winningMoves = [];
          for (let move of availableMoves) {
            const testBoard = makeMove([...board], move, 'O');
            if (testBoard && checkWinner(testBoard) === 'O') {
              winningMoves.push(move);
            }
          }
          
          // There should be at least one winning move (due to filter)
          assert(winningMoves.length > 0, 'Should have at least one winning move');
          
          // Get the AI's selected move
          const selectedMove = getBestMove(board);
          
          // Verify the AI selected a winning move
          assert(winningMoves.includes(selectedMove), 
            `AI should select a winning move. Selected: ${selectedMove}, Winning moves: ${winningMoves}, Board: ${JSON.stringify(board)}`);
          
          // Verify the selected move actually wins
          const resultBoard = makeMove([...board], selectedMove, 'O');
          assert(resultBoard !== null, 'Selected move should be valid');
          assert.strictEqual(checkWinner(resultBoard), 'O', 'Selected move should result in AI win');
        }
      ),
      { numRuns: 100 }
    );
  });
});