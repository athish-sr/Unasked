import React, { useState, useEffect } from 'react';
import { generateOllamaQuestions } from '../services/api';
import CoinDisplay from './games/CoinDisplay';
import SkipActivityButton from './games/SkipActivityButton';
import './LearningModal.css';

function LearningModal({ concept, onClose, onActivityComplete, conceptProgress }) {
  const [currentView, setCurrentView] = useState('selector');
  const [activityData, setActivityData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [coinRefresh, setCoinRefresh] = useState(0);

  const startActivity = async (activityType) => {
    setLoading(true);
    try {
      const response = await generateOllamaQuestions(getPrompt(activityType, concept));
      const data = parseJSONResponse(response.data.data.response);
      setActivityData({ type: activityType, data: data || getFallbackData(activityType, concept) });
      setCurrentView(activityType);
    } catch (error) {
      console.error('Activity generation error:', error);
      setActivityData({ type: activityType, data: getFallbackData(activityType, concept) });
      setCurrentView(activityType);
    } finally {
      setLoading(false);
    }
  };

  const getPrompt = (type, concept) => {
    const prompts = {
      flipcards: `Generate 5 educational flipcard pairs about "${concept}" from Chapter 1: The Living World. Return ONLY a JSON array of objects with 'front' (question) and 'back' (answer) fields. Keep each concise (under 50 words). Example: [{"front":"What is ${concept}?","back":"Definition here"}]`,
      fillblanks: `Generate 4 fill-in-the-blank questions about "${concept}" from Chapter 1: The Living World. Return ONLY a JSON array of objects with 'question' (use _____ for blanks) and 'answer' fields. Example: [{"question":"${concept} is defined as _____","answer":"the answer"}]`,
      matching: `Generate 6 matching pairs about "${concept}" from Chapter 1: The Living World. Return ONLY a JSON array of objects with 'term' and 'definition' fields. Keep each concise. Example: [{"term":"Term 1","definition":"Definition 1"}]`,
      crossword: `Generate 5 crossword clues about "${concept}" from Chapter 1: The Living World. Return ONLY a JSON array of objects with 'word' (single word answer, uppercase) and 'clue' fields. Example: [{"word":"BIODIVERSITY","clue":"Variety of life"}]`
    };
    return prompts[type];
  };

  const parseJSONResponse = (text) => {
    try {
      const jsonMatch = text.match(/\[.*\]/s);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return null;
    } catch (e) {
      return null;
    }
  };

  const getFallbackData = (type, concept) => {
    const fallbacks = {
      flipcards: [
        { front: `What is ${concept}?`, back: `${concept} is a key concept in biology` },
        { front: `Why is ${concept} important?`, back: 'It helps us understand living organisms' },
        { front: `Give an example of ${concept}`, back: 'Various examples exist in nature' }
      ],
      fillblanks: [
        { question: `${concept} is an important _____ in biology`, answer: 'concept' },
        { question: `Scientists study ${concept} to understand _____`, answer: 'life' }
      ],
      matching: [
        { term: concept, definition: 'Core biological concept' },
        { term: 'Biology', definition: 'Study of life' }
      ],
      crossword: [
        { word: 'BIOLOGY', clue: 'Study of life' },
        { word: 'LIFE', clue: 'What biologists study' }
      ]
    };
    return fallbacks[type] || [];
  };

  const handleComplete = () => {
    // Mark activity as completed
    onActivityComplete(currentView);
    setCurrentView('selector');
    setActivityData(null);
  };

  const handleSkipActivity = (activityType) => {
    // Mark activity as completed (skipped)
    onActivityComplete(activityType);
    setCoinRefresh(prev => prev + 1); // Refresh coin display
  };

  return (
    <div className="learning-modal active" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        
        {/* Coin Balance Display */}
        <div className="modal-coin-row">
          <CoinDisplay refresh={coinRefresh} />
        </div>
        
        {currentView === 'selector' && (
          <div>
            <h2 className="modal-title">
              🎮 Choose Your Learning Activity
            </h2>
            <p className="modal-subtitle">
              Select a fun way to learn about <strong>{concept}</strong>
            </p>
            
            <div className="activity-selector">
              {['flipcards', 'fillblanks', 'matching', 'crossword'].map((activity, idx) => {
                const titles = ['🏴 Flipcards', '✍️ Fill in the Blanks', '🔗 Match the Following', '🧩 Crossword Puzzle'];
                const isCompleted = conceptProgress.completedActivities.includes(activity);
                
                return (
                  <div key={activity} className="activity-card-wrapper">
                    <div
                      className={`activity-card ${isCompleted ? 'activity-completed' : ''}`}
                      onClick={() => !loading && !isCompleted && startActivity(activity)}
                      style={{ cursor: isCompleted ? 'default' : 'pointer' }}
                    >
                      <span className="activity-icon">{titles[idx][0]}</span>
                      <div className="activity-title">{titles[idx].substring(3)}</div>
                      {isCompleted && <div className="completion-badge">✓</div>}
                    </div>
                    {!isCompleted && (
                      <div className="skip-wrapper">
                        <SkipActivityButton 
                          activityType={activity}
                          concept={concept}
                          onSkip={handleSkipActivity}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {currentView === 'flipcards' && activityData && (
          <FlipcardActivity 
            data={activityData.data} 
            concept={concept} 
            onComplete={handleComplete}
            onBack={() => setCurrentView('selector')}
          />
        )}
        
        {currentView === 'fillblanks' && activityData && (
          <FillBlanksActivity 
            data={activityData.data} 
            concept={concept} 
            onComplete={handleComplete}
            onBack={() => setCurrentView('selector')}
          />
        )}
        
        {currentView === 'matching' && activityData && (
          <MatchingActivity 
            data={activityData.data} 
            concept={concept} 
            onComplete={handleComplete}
            onBack={() => setCurrentView('selector')}
          />
        )}
        
        {currentView === 'crossword' && activityData && (
          <CrosswordActivity 
            data={activityData.data} 
            concept={concept} 
            onComplete={handleComplete}
            onBack={() => setCurrentView('selector')}
          />
        )}
        
        {loading && (
          <div className="modal-loading">
            <div className="loading-spinner"></div>
            <p>Generating activity...</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Flipcard Activity Component
function FlipcardActivity({ data, concept, onComplete, onBack }) {
  const [flippedCards, setFlippedCards] = useState(new Set());

  const toggleFlip = (index) => {
    setFlippedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  return (
    <div>
      <h2 className="activity-heading">🃏 Flipcards - {concept}</h2>
      <div className="flipcard-container">
        {data.map((card, index) => (
          <div
            key={index}
            className={`flipcard ${flippedCards.has(index) ? 'flipped' : ''}`}
            onClick={() => toggleFlip(index)}
          >
            <div className="flipcard-inner">
              <div className="flipcard-front">
                <div>{card.front}</div>
              </div>
              <div className="flipcard-back">
                <div>{card.back}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="modal-btn-row">
        <button onClick={onComplete}>✓ Mark as Completed</button>
        <button onClick={onBack} className="btn-secondary">← Back</button>
      </div>
    </div>
  );
}

// Fill Blanks Activity
function FillBlanksActivity({ data, concept, onComplete, onBack }) {
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);

  const checkAnswers = () => {
    setChecked(true);
  };

  const isCorrect = (index) => {
    const userAnswer = (answers[index] || '').toLowerCase().trim();
    const correctAnswer = data[index].answer.toLowerCase().trim();
    return userAnswer === correctAnswer || correctAnswer.includes(userAnswer);
  };

  return (
    <div>
      <h2 className="activity-heading">✍️ Fill in the Blanks - {concept}</h2>
      {data.map((q, i) => {
        const parts = q.question.split('_____');
        return (
          <div key={i} className="fillblank-question">
            <strong>Q{i + 1}:</strong> {parts[0]}
            <input
              type="text"
              className={`blank-input ${checked ? (isCorrect(i) ? 'correct' : 'incorrect') : ''}`}
              value={answers[i] || ''}
              onChange={(e) => setAnswers({ ...answers, [i]: e.target.value })}
            />
            {parts[1]}
          </div>
        );
      })}
      <div className="modal-btn-row">
        <button onClick={checkAnswers}>✓ Check Answers</button>
        {checked && <button onClick={onComplete} className="btn-success">Complete</button>}
        <button onClick={onBack} className="btn-secondary">← Back</button>
      </div>
    </div>
  );
}

// Matching Activity
function MatchingActivity({ data, concept, onComplete, onBack }) {
  const [selected, setSelected] = useState([]);
  const [matched, setMatched] = useState(new Set());

  const shuffledDefs = [...data.map((p, i) => ({ def: p.definition, index: i }))].sort(() => Math.random() - 0.5);

  const handleSelect = (type, index) => {
    if (matched.has(index)) return;

    const newSelected = [...selected, { type, index }];
    
    if (newSelected.length === 2) {
      const [first, second] = newSelected;
      if (first.type !== second.type && first.index === second.index) {
        setMatched(new Set([...matched, first.index]));
      }
      setTimeout(() => setSelected([]), 500);
    } else {
      setSelected(newSelected);
    }
  };

  return (
    <div>
      <h2 className="activity-heading">🔗 Match the Following - {concept}</h2>
      <div className="matching-container">
        <div className="matching-column">
          <h3>Terms</h3>
          {data.map((p, i) => (
            <div
              key={i}
              className={`match-item ${matched.has(i) ? 'matched' : ''} ${selected.some(s => s.type === 'term' && s.index === i) ? 'selected' : ''}`}
              onClick={() => handleSelect('term', i)}
            >
              {p.term}
            </div>
          ))}
        </div>
        <div className="matching-column">
          <h3>Definitions</h3>
          {shuffledDefs.map((item, idx) => (
            <div
              key={idx}
              className={`match-item ${matched.has(item.index) ? 'matched' : ''} ${selected.some(s => s.type === 'def' && s.index === item.index) ? 'selected' : ''}`}
              onClick={() => handleSelect('def', item.index)}
            >
              {item.def}
            </div>
          ))}
        </div>
      </div>
      <div className="modal-btn-row">
        {matched.size === data.length && <button onClick={onComplete}>✓ Complete</button>}
        <button onClick={onBack} className="btn-secondary">← Back</button>
      </div>
    </div>
  );
}

// Crossword Activity
function CrosswordActivity({ data, concept, onComplete, onBack }) {
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);

  const maxLen = Math.max(...data.map(w => w.word.length));

  const checkAnswers = () => {
    setChecked(true);
  };

  return (
    <div>
      <h2 className="activity-heading">🧩 Crossword Puzzle - {concept}</h2>
      <div style={{ textAlign: 'center' }}>
        <div className="crossword-grid" style={{ gridTemplateColumns: `repeat(${maxLen}, 40px)`, gridTemplateRows: `repeat(${data.length}, 40px)` }}>
          {data.map((word, row) => 
            Array.from({ length: maxLen }).map((_, col) => {
              if (col < word.word.length) {
                const key = `${row}-${col}`;
                const isCorrect = checked && (answers[key] || '').toUpperCase() === word.word[col];
                return (
                  <div key={key} className={`crossword-cell ${isCorrect ? 'correct' : ''}`}>
                    <input
                      maxLength={1}
                      value={answers[key] || ''}
                      onChange={(e) => setAnswers({ ...answers, [key]: e.target.value })}
                      disabled={checked}
                    />
                  </div>
                );
              }
              return <div key={`${row}-${col}`} className="crossword-cell blocked" />;
            })
          )}
        </div>
      </div>
      <div className="crossword-clues">
        <div>
          <h3>Clues</h3>
          {data.map((w, i) => (
            <div key={i} className="clue-item">{i + 1}. {w.clue} ({w.word.length} letters)</div>
          ))}
        </div>
      </div>
      <div className="modal-btn-row">
        <button onClick={checkAnswers}>✓ Check Answers</button>
        {checked && <button onClick={onComplete} className="btn-success">Complete</button>}
        <button onClick={onBack} className="btn-secondary">← Back</button>
      </div>
    </div>
  );
}

export default LearningModal;
