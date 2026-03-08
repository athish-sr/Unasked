import React, { useState, useEffect, useCallback } from 'react';
import './MiniGames.css';

function SnakeGame({ onWin, onLose, onClose }) {
  const GRID_SIZE = 15;
  const CELL_SIZE = 20;
  const INITIAL_SNAKE = [{ x: 7, y: 7 }];
  const TARGET_LENGTH = 10;
  
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState({ x: 1, y: 0 });
  const [food, setFood] = useState({ x: 10, y: 10 });
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const generateFood = useCallback((currentSnake) => {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, []);

  const checkCollision = (head, snakeBody) => {
    // Wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true;
    }
    // Self collision
    return snakeBody.some(segment => segment.x === head.x && segment.y === head.y);
  };

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameOver) return;
      
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          e.preventDefault();
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          e.preventDefault();
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          e.preventDefault();
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          e.preventDefault();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction, gameOver]);

  useEffect(() => {
    if (gameOver) return;

    const gameLoop = setInterval(() => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + direction.x,
          y: head.y + direction.y
        };

        // Check collision
        if (checkCollision(newHead, prevSnake)) {
          setGameOver(true);
          setWon(false);
          setTimeout(() => onLose(), 1000);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check if ate food
        if (newHead.x === food.x && newHead.y === food.y) {
          const updatedSnake = newSnake;
          setFood(generateFood(updatedSnake));
          
          // Check win condition
          if (updatedSnake.length >= TARGET_LENGTH) {
            setGameOver(true);
            setWon(true);
            setTimeout(() => onWin(), 1000);
          }
          
          return updatedSnake;
        } else {
          newSnake.pop(); // Remove tail
          return newSnake;
        }
      });
    }, 250);

    return () => clearInterval(gameLoop);
  }, [direction, food, gameOver, generateFood, onWin, onLose]);

  return (
    <div className="mini-game-container">
      <div className="game-header">
        <h3>🐍 Snake Game</h3>
        <button onClick={onClose} className="game-close-btn">×</button>
      </div>
      
      <div className="game-stats">
        <div>📏 Length: {snake.length}/{TARGET_LENGTH}</div>
      </div>
      
      <div className="game-area" style={{ width: GRID_SIZE * CELL_SIZE, height: GRID_SIZE * CELL_SIZE }}>
        <svg width={GRID_SIZE * CELL_SIZE} height={GRID_SIZE * CELL_SIZE}>
          {/* Grid background */}
          <rect width="100%" height="100%" fill="#1a1a2e" />
          
          {/* Food */}
          <circle
            cx={food.x * CELL_SIZE + CELL_SIZE / 2}
            cy={food.y * CELL_SIZE + CELL_SIZE / 2}
            r={CELL_SIZE / 2 - 2}
            fill="#ff6b6b"
          />
          
          {/* Snake */}
          {snake.map((segment, index) => (
            <rect
              key={index}
              x={segment.x * CELL_SIZE + 1}
              y={segment.y * CELL_SIZE + 1}
              width={CELL_SIZE - 2}
              height={CELL_SIZE - 2}
              fill={index === 0 ? '#4ecdc4' : '#45b7af'}
              rx={3}
            />
          ))}
        </svg>
      </div>
      
      {gameOver && (
        <div className="game-result">
          {won ? '🎉 You Won! +40 Coins!' : '💥 Game Over! Try Again!'}
        </div>
      )}
      
      <div className="game-instructions">
        Use arrow keys to grow to length {TARGET_LENGTH}!
      </div>
    </div>
  );
}

export default SnakeGame;
