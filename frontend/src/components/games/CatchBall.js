import React, { useState, useEffect, useRef } from 'react';
import './MiniGames.css';

function CatchBall({ onWin, onLose, onClose }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [ballPosition, setBallPosition] = useState({ x: 50, y: 0 });
  const [basketPosition, setBasketPosition] = useState(50);
  const [ballSpeed, setBallSpeed] = useState(1);
  const[gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const gameRef = useRef(null);
  const animationRef = useRef(null);

  const TARGET_SCORE = 10;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleGameEnd(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const animate = () => {
      setBallPosition(prev => {
        let newY = prev.y + ballSpeed;
        
        // Check if ball reached bottom
        if (newY >= 90) {
          // Check if basket caught it
          const ballX = prev.x;
          const basketLeft = basketPosition - 5;
          const basketRight = basketPosition + 5;
          
          if (ballX >= basketLeft && ballX <= basketRight) {
            // Caught!
            setScore(s => {
              const newScore = s + 1;
              if (newScore >= TARGET_SCORE) {
                handleGameEnd(true);
              }
              return newScore;
            });
          }
          
          // Reset ball
          return {
            x: Math.random() * 90 + 5,
            y: 0
          };
        }
        
        return { ...prev, y: newY };
      });
      
      if (!gameOver) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [ballSpeed, basketPosition, gameOver, score]);

  const handleGameEnd = (win) => {
    if (gameOver) return;
    setGameOver(true);
    setWon(win);
    if (win) {
      setTimeout(() => onWin(), 1000);
    } else {
      setTimeout(() => onLose(), 1000);
    }
  };

  const handleMouseMove = (e) => {
    if (gameOver || !gameRef.current) return;
    const rect = gameRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    setBasketPosition(Math.max(5, Math.min(95, x)));
  };

  return (
    <div className="mini-game-container">
      <div className="game-header">
        <h3>🎮 Catch the Ball</h3>
        <button onClick={onClose} className="game-close-btn">×</button>
      </div>
      
      <div className="game-stats">
        <div>⏱️ Time: {timeLeft}s</div>
        <div>🎯 Score: {score}/{TARGET_SCORE}</div>
      </div>
      
      <div 
        ref={gameRef}
        className="game-area catch-ball-area"
        onMouseMove={handleMouseMove}
      >
        <div 
          className="ball"
          style={{
            left: `${ballPosition.x}%`,
            top: `${ballPosition.y}%`
          }}
        >
          ⚽
        </div>
        
        <div 
          className="basket"
          style={{ left: `${basketPosition}%` }}
        >
          🧺
        </div>
      </div>
      
      {gameOver && (
        <div className="game-result">
          {won ? '🎉 You Won! +30 Coins!' : '😢 Time Up! Try Again!'}
        </div>
      )}
      
      <div className="game-instructions">
        Move your mouse to catch {TARGET_SCORE} balls before time runs out!
      </div>
    </div>
  );
}

export default CatchBall;
