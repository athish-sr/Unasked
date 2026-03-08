import React, { useState, useEffect, useCallback } from 'react';
import './MiniGames.css';

function WhackMole({ onWin, onLose, onClose }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [moles, setMoles] = useState(Array(9).fill(false));
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [hitAnimation, setHitAnimation] = useState(Array(9).fill(false));

  const TARGET_SCORE = 15;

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
    if (gameOver) return;

    const interval = setInterval(() => {
      const newMoles = Array(9).fill(false);
      const numMoles = Math.random() > 0.5 ? 2 : 1;
      
      for (let i = 0; i < numMoles; i++) {
        let randomIndex;
        do {
          randomIndex = Math.floor(Math.random() * 9);
        } while (newMoles[randomIndex]);
        newMoles[randomIndex] = true;
      }
      
      setMoles(newMoles);
    }, 1200);

    return () => clearInterval(interval);
  }, [gameOver]);

  const handleGameEnd = useCallback((win) => {
    if (gameOver) return;
    setGameOver(true);
    setWon(win);
    if (win) {
      setTimeout(() => onWin(), 1000);
    } else {
      setTimeout(() => onLose(), 1000);
    }
  }, [gameOver, onWin, onLose]);

  const whackMole = (index) => {
    if (gameOver || !moles[index]) return;
    
    // Show hit animation
    const newHitAnimation = [...hitAnimation];
    newHitAnimation[index] = true;
    setHitAnimation(newHitAnimation);
    setTimeout(() => {
      const resetAnimation = [...newHitAnimation];
      resetAnimation[index] = false;
      setHitAnimation(resetAnimation);
    }, 200);

    // Hide mole
    const newMoles = [...moles];
    newMoles[index] = false;
    setMoles(newMoles);

    // Increment score
    setScore(prevScore => {
      const newScore = prevScore + 1;
      if (newScore >= TARGET_SCORE) {
        handleGameEnd(true);
      }
      return newScore;
    });
  };

  return (
    <div className="mini-game-container">
      <div className="game-header">
        <h3>🔨 Whack-A-Mole</h3>
        <button onClick={onClose} className="game-close-btn">×</button>
      </div>
      
      <div className="game-stats">
        <div>⏱️ Time: {timeLeft}s</div>
        <div>🎯 Score: {score}/{TARGET_SCORE}</div>
      </div>
      
      <div className="game-area whack-mole-area">
        <div className="mole-grid">
          {moles.map((isActive, index) => (
            <div
              key={index}
              className={`mole-hole ${isActive ? 'active' : ''} ${hitAnimation[index] ? 'hit' : ''}`}
              onClick={() => whackMole(index)}
            >
              <div className="hole-bg">⚫</div>
              {isActive && (
                <div className="mole">
                  🦔
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {gameOver && (
        <div className="game-result">
          {won ? '🎉 You Won! +35 Coins!' : '⏰ Time Up! Try Again!'}
        </div>
      )}
      
      <div className="game-instructions">
        Click moles to whack them! Get {TARGET_SCORE} before time runs out!
      </div>
    </div>
  );
}

export default WhackMole;
