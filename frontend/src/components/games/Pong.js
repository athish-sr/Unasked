import React, { useState, useEffect, useRef } from 'react';
import './MiniGames.css';

function Pong({ onWin, onLose, onClose }) {
  const [ballPos, setBallPos] = useState({ x: 50, y: 50 });
  const [ballVelocity, setBallVelocity] = useState({ x: 1.2, y: 1.2 });
  const [playerY, setPlayerY] = useState(50);
  const [computerY, setComputerY] = useState(50);
  const [score, setScore] = useState({ player: 0, computer: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const animationRef = useRef(null);
  const gameAreaRef = useRef(null);

  const WIN_SCORE = 5;
  const PADDLE_HEIGHT = 15;
  const PADDLE_WIDTH = 2;

  const handleMouseMove = (e) => {
    if (!gameAreaRef.current || gameOver) return;
    const rect = gameAreaRef.current.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPlayerY(Math.max(PADDLE_HEIGHT / 2, Math.min(100 - PADDLE_HEIGHT / 2, y)));
  };

  useEffect(() => {
    if (gameOver) return;

    const animate = () => {
      // Update ball position
      setBallPos(prev => {
        let newX = prev.x + ballVelocity.x;
        let newY = prev.y + ballVelocity.y;
        let newVelX = ballVelocity.x;
        let newVelY = ballVelocity.y;

        // Top and bottom collision
        if (newY <= 0 || newY >= 100) {
          newVelY = -newVelY;
          newY = newY <= 0 ? 0 : 100;
        }

        // Player paddle collision
        if (
          newX <= 5 + PADDLE_WIDTH &&
          newX >= 5 &&
          newY >= playerY - PADDLE_HEIGHT / 2 &&
          newY <= playerY + PADDLE_HEIGHT / 2
        ) {
          newVelX = Math.abs(newVelX) * 1.05; // Speed up slightly
          newX = 5 + PADDLE_WIDTH;
        }

        // Computer paddle collision
        if (
          newX >= 95 - PADDLE_WIDTH &&
          newX <= 95 &&
          newY >= computerY - PADDLE_HEIGHT / 2 &&
          newY <= computerY + PADDLE_HEIGHT / 2
        ) {
          newVelX = -Math.abs(newVelX) * 1.05; // Speed up slightly
          newX = 95 - PADDLE_WIDTH;
        }

        // Score points
        if (newX < 0) {
          setScore(s => {
            const newScore = { ...s, computer: s.computer + 1 };
            if (newScore.computer >= WIN_SCORE) {
              setGameOver(true);
              setWon(false);
              setTimeout(() => onLose(), 1000);
            }
            return newScore;
          });
          newX = 50;
          newY = 50;
          newVelX = -1.2;
          newVelY = 1.2;
        } else if (newX > 100) {
          setScore(s => {
            const newScore = { ...s, player: s.player + 1 };
            if (newScore.player >= WIN_SCORE) {
              setGameOver(true);
              setWon(true);
              setTimeout(() => onWin(), 1000);
            }
            return newScore;
          });
          newX = 50;
          newY = 50;
          newVelX = 1.2;
          newVelY = -1.2;
        }

        setBallVelocity({ x: newVelX, y: newVelY });
        return { x: newX, y: newY };
      });

      // Update computer paddle (AI)
      setComputerY(prev => {
        const diff = ballPos.y - prev;
        const speed = 1;
        if (Math.abs(diff) < speed) return ballPos.y;
        return prev + (diff > 0 ? speed : -speed);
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
  }, [ballPos, ballVelocity, playerY, computerY, gameOver]);

  return (
    <div className="mini-game-container">
      <div className="game-header">
        <h3>🏓 Pong</h3>
        <button onClick={onClose} className="game-close-btn">×</button>
      </div>
      
      <div className="game-stats">
        <div>🎯 You: {score.player}</div>
        <div>🤖 AI: {score.computer}</div>
        <div>Target: {WIN_SCORE}</div>
      </div>
      
      <div 
        ref={gameAreaRef}
        className="game-area pong-area"
        onMouseMove={handleMouseMove}
        style={{ position: 'relative', height: '400px' }}
      >
        {/* Player paddle */}
        <div
          style={{
            position: 'absolute',
            left: '5%',
            top: `${playerY}%`,
            width: `${PADDLE_WIDTH}%`,
            height: `${PADDLE_HEIGHT}%`,
            background: '#3498db',
            transform: 'translateY(-50%)',
            borderRadius: '4px'
          }}
        />

        {/* Computer paddle */}
        <div
          style={{
            position: 'absolute',
            right: '5%',
            top: `${computerY}%`,
            width: `${PADDLE_WIDTH}%`,
            height: `${PADDLE_HEIGHT}%`,
            background: '#e74c3c',
            transform: 'translateY(-50%)',
            borderRadius: '4px'
          }}
        />

        {/* Ball */}
        <div
          style={{
            position: 'absolute',
            left: `${ballPos.x}%`,
            top: `${ballPos.y}%`,
            width: '15px',
            height: '15px',
            background: '#f39c12',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)'
          }}
        />

        {/* Center line */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 0,
            bottom: 0,
            width: '2px',
            background: 'rgba(255,255,255,0.2)',
            borderLeft: '2px dashed rgba(255,255,255,0.3)'
          }}
        />
      </div>
      
      {gameOver && (
        <div className="game-result">
          {won ? '🎉 You Won! +45 Coins!' : '😢 AI Won! Try Again!'}
        </div>
      )}
      
      <div className="game-instructions">
        Move mouse to control paddle. First to {WIN_SCORE} wins!
      </div>
    </div>
  );
}

export default Pong;
