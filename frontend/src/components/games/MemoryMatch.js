import React, { useState, useEffect } from 'react';
import './MiniGames.css';

function MemoryMatch({ onWin, onLose, onClose }) {
  const symbols = ['🌸', '🌺', '🌻', '🌼', '🌷', '🌹', '💐', '🏵️'];
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  const MAX_MOVES = 25;

  useEffect(() => {
    // Initialize cards
    const shuffled = [...symbols, ...symbols]
      .sort(() => Math.random() - 0.5)
      .map((symbol, index) => ({
        id: index,
        symbol,
        isFlipped: false,
        isMatched: false
      }));
    setCards(shuffled);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!gameOver) {
            setGameOver(true);
            setWon(false);
            setTimeout(() => onLose(), 1000);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameOver, onLose]);

  useEffect(() => {
    if (flipped.length === 2) {
      const [first, second] = flipped;
      
      if (cards[first].symbol === cards[second].symbol) {
        // Match found
        setMatched(prev => [...prev, first, second]);
        setFlipped([]);
        
        // Check win condition
        if (matched.length + 2 === cards.length) {
          setGameOver(true);
          setWon(true);
          setTimeout(() => onWin(), 1000);
        }
      } else {
        // No match
        setTimeout(() => {
          setFlipped([]);
        }, 1000);
      }
    }
  }, [flipped, cards, matched, onWin]);

  const handleCardClick = (index) => {
    if (
      gameOver ||
      flipped.length === 2 ||
      flipped.includes(index) ||
      matched.includes(index) ||
      moves >= MAX_MOVES
    ) {
      return;
    }

    setFlipped(prev => {
      const newFlipped = [...prev, index];
      if (newFlipped.length === 2) {
        setMoves(m => {
          const newMoves = m + 1;
          if (newMoves >= MAX_MOVES && matched.length + 2 < cards.length) {
            setGameOver(true);
            setWon(false);
            setTimeout(() => onLose(), 1000);
          }
          return newMoves;
        });
      }
      return newFlipped;
    });
  };

  return (
    <div className="mini-game-container">
      <div className="game-header">
        <h3>🎴 Memory Match</h3>
        <button onClick={onClose} className="game-close-btn">×</button>
      </div>
      
      <div className="game-stats">
        <div>⏱️ Time: {timeLeft}s</div>
        <div>🔄 Moves: {moves}/{MAX_MOVES}</div>
        <div>✅ Matched: {matched.length / 2}/{symbols.length}</div>
      </div>
      
      <div className="game-area memory-match-area">
        <div className="card-grid">
          {cards.map((card, index) => (
            <div
              key={card.id}
              className={`memory-card ${
                flipped.includes(index) || matched.includes(index) ? 'flipped' : ''
              } ${matched.includes(index) ? 'matched' : ''}`}
              onClick={() => handleCardClick(index)}
            >
              <div className="card-front">❓</div>
              <div className="card-back">{card.symbol}</div>
            </div>
          ))}
        </div>
      </div>
      
      {gameOver && (
        <div className="game-result">
          {won ? '🎉 You Won! +40 Coins!' : '😢 Game Over! Try Again!'}
        </div>
      )}
      
      <div className="game-instructions">
        Match all pairs within {MAX_MOVES} moves and {timeLeft}s!
      </div>
    </div>
  );
}

export default MemoryMatch;
