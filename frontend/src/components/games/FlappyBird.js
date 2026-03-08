import React, { useState, useEffect, useRef } from 'react';
import './MiniGames.css';

function FlappyBird({ onWin, onLose, onClose }) {
  const [birdY, setBirdY] = useState(50);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState([{ x: 100, gapY: 40 }]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const animationRef = useRef(null);
  const gameAreaRef = useRef(null);

  const TARGET_SCORE = 5;
  const GRAVITY = 0.3;
  const JUMP_STRENGTH = -6;
  const BIRD_X = 20;
  const PIPE_WIDTH = 15;
  const GAP_SIZE = 35;

  const handleJump = () => {
    if (!gameOver) {
      setBirdVelocity(JUMP_STRENGTH);
    }
  };

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleJump();
      }
    };

    const handleClick = () => handleJump();

    window.addEventListener('keydown', handleKeyPress);
    if (gameAreaRef.current) {
      gameAreaRef.current.addEventListener('click', handleClick);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      if (gameAreaRef.current) {
        gameAreaRef.current.removeEventListener('click', handleClick);
      }
    };
  }, [gameOver]);

  useEffect(() => {
    if (gameOver) return;

    const animate = () => {
      // Update bird position
      setBirdY(prevY => {
        const newVelocity = birdVelocity + GRAVITY;
        setBirdVelocity(newVelocity);
        const newY = prevY + newVelocity;

        // Check bounds
        if (newY <= 0 || newY >= 95) {
          setGameOver(true);
          setWon(false);
          setTimeout(() => onLose(), 1000);
          return prevY;
        }

        return newY;
      });

      // Update pipes
      setPipes(prevPipes => {
        const newPipes = prevPipes.map(pipe => ({
          ...pipe,
          x: pipe.x - 1
        })).filter(pipe => pipe.x > -PIPE_WIDTH);

        // Add new pipe
        if (newPipes.length === 0 || newPipes[newPipes.length - 1].x < 60) {
          newPipes.push({
            x: 100,
            gapY: Math.random() * 40 + 25
          });
        }

        // Check collision
        newPipes.forEach(pipe => {
          if (
            pipe.x < BIRD_X + 5 &&
            pipe.x + PIPE_WIDTH > BIRD_X &&
            (birdY < pipe.gapY - GAP_SIZE / 2 || birdY > pipe.gapY + GAP_SIZE / 2)
          ) {
            setGameOver(true);
            setWon(false);
            setTimeout(() => onLose(), 1000);
          }

          // Score when passing pipe
          if (pipe.x + PIPE_WIDTH < BIRD_X && !pipe.scored) {
            pipe.scored = true;
            setScore(s => {
              const newScore = s + 1;
              if (newScore >= TARGET_SCORE) {
                setGameOver(true);
                setWon(true);
                setTimeout(() => onWin(), 1000);
              }
              return newScore;
            });
          }
        });

        return newPipes;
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
  }, [birdVelocity, birdY, gameOver]);

  return (
    <div className="mini-game-container">
      <div className="game-header">
        <h3>🐦 Flappy Bird</h3>
        <button onClick={onClose} className="game-close-btn">×</button>
      </div>
      
      <div className="game-stats">
        <div>🎯 Score: {score}/{TARGET_SCORE}</div>
      </div>
      
      <div ref={gameAreaRef} className="game-area flappy-bird-area" style={{ position: 'relative', height: '400px', cursor: 'pointer' }}>
        {/* Bird */}
        <div
          className="bird"
          style={{
            position: 'absolute',
            left: `${BIRD_X}%`,
            top: `${birdY}%`,
            fontSize: '30px',
            transform: 'translate(-50%, -50%)'
          }}
        >
          🐦
        </div>

        {/* Pipes */}
        {pipes.map((pipe, index) => (
          <React.Fragment key={index}>
            {/* Top pipe */}
            <div
              style={{
                position: 'absolute',
                left: `${pipe.x}%`,
                top: 0,
                width: `${PIPE_WIDTH}%`,
                height: `${pipe.gapY - GAP_SIZE / 2}%`,
                background: 'linear-gradient(90deg, #2ecc71, #27ae60)',
                borderRadius: '0 0 8px 8px',
                border: '2px solid #229954'
              }}
            />
            {/* Bottom pipe */}
            <div
              style={{
                position: 'absolute',
                left: `${pipe.x}%`,
                bottom: 0,
                width: `${PIPE_WIDTH}%`,
                height: `${100 - (pipe.gapY + GAP_SIZE / 2)}%`,
                background: 'linear-gradient(90deg, #2ecc71, #27ae60)',
                borderRadius: '8px 8px 0 0',
                border: '2px solid #229954'
              }}
            />
          </React.Fragment>
        ))}
      </div>
      
      {gameOver && (
        <div className="game-result">
          {won ? '🎉 You Won! +50 Coins!' : '💥 Crashed! Try Again!'}
        </div>
      )}
      
      <div className="game-instructions">
        Click or press SPACE to flap. Pass {TARGET_SCORE} pipes to win!
      </div>
    </div>
  );
}

export default FlappyBird;
