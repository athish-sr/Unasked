import React, { useState, useEffect } from 'react';
import CatchBall from './CatchBall';
import SnakeGame from './SnakeGame';
import FlappyBird from './FlappyBird';
import Pong from './Pong';
import WhackMole from './WhackMole';
import MemoryMatch from './MemoryMatch';
import './GameSelector.css';

const GAMES = [
  { name: 'Catch the Ball', component: CatchBall, icon: '⚽', reward: 30, type: 'catch_ball' },
  { name: 'Snake Game', component: SnakeGame, icon: '🐍', reward: 40, type: 'snake' },
  { name: 'Flappy Bird', component: FlappyBird, icon: '🐦', reward: 50, type: 'flappy_bird' },
  { name: 'Pong', component: Pong, icon: '🏓', reward: 45, type: 'pong' },
  { name: 'Whack-A-Mole', component: WhackMole, icon: '🔨', reward: 35, type: 'whack_mole' },
  { name: 'Memory Match', component: MemoryMatch, icon: '🎴', reward: 40, type: 'memory_match' }
];

function GameSelector({ onComplete, onClose }) {
  const [selectedGame, setSelectedGame] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState(null);

  useEffect(() => {
    // Randomly select a game
    const randomIndex = Math.floor(Math.random() * GAMES.length);
    setSelectedGame(GAMES[randomIndex]);
  }, []);

  const handleStartGame = () => {
    setGameStarted(true);
  };

  const handleWin = async () => {
    setGameResult('win');
    setShowResult(true);
    
    // Award coins via API
    try {
      const response = await fetch('http://localhost:5001/api/coins/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'default_user',
          gameType: selectedGame.type,
          amount: selectedGame.reward
        })
      });
      const data = await response.json();
      console.log('Coins awarded:', data);
    } catch (error) {
      console.error('Error awarding coins:', error);
    }

    setTimeout(() => {
      onComplete({ won: true, coins: selectedGame.reward, game: selectedGame.name });
    }, 2000);
  };

  const handleLose = () => {
    setGameResult('lose');
    setShowResult(true);
    setTimeout(() => {
      onComplete({ won: false, coins: 0, game: selectedGame.name });
    }, 2000);
  };

  if (!selectedGame) {
    return (
      <div className="game-selector-overlay">
        <div className="game-selector-content">
          <div className="mini-game-container">
            <p className="game-loading">Loading game...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show start screen if game hasn't started
  if (!gameStarted) {
    return (
      <div className="game-selector-overlay">
        <div className="game-selector-content">
          <div className="mini-game-container">
            <div className="game-header">
              <h3>🎮 Bonus Mini-Game!</h3>
              <button onClick={onClose} className="game-close-btn">×</button>
            </div>
            
            <div className="game-start-screen">
              <div className="game-start-icon">
                {selectedGame.icon}
              </div>
              <h2 className="game-start-name">
                {selectedGame.name}
              </h2>
              <div className="game-reward-badge">
                🪙 Win {selectedGame.reward} Coins!
              </div>
              
              <p className="game-start-instructions">
                {getGameInstructions(selectedGame.type)}
              </p>
              
              <button 
                onClick={handleStartGame}
                className="game-start-btn"
              >
                🎮 Start Game!
              </button>
              
              <button 
                onClick={onClose}
                className="game-skip-btn"
              >
                Skip
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const GameComponent = selectedGame.component;

  return (
    <div className="game-selector-overlay">
      <div className="game-selector-content">
        <GameComponent 
          onWin={handleWin} 
          onLose={handleLose} 
          onClose={onClose}
        />
      </div>
    </div>
  );
}

function getGameInstructions(gameType) {
  const instructions = {
    catch_ball: 'Catch 10 balls with your basket before time runs out! Move your mouse to control the basket.',
    snake: 'Grow your snake to length 10 by eating food. Use arrow keys to move. Don\'t hit walls or yourself!',
    flappy_bird: 'Navigate through 5 pipes without crashing. Click or press SPACE to flap your wings.',
    pong: 'Score 5 points against the AI. Move your mouse to control the paddle.',
    whack_mole: 'Whack 15 moles before time runs out! Click on the moles as they pop up.',
    memory_match: 'Match all 8 pairs of cards within 25 moves and 60 seconds. Click cards to flip them.'
  };
  return instructions[gameType] || 'Complete the challenge to win coins!';
}

export default GameSelector;
