import React, { useState, useEffect } from 'react';
import { generateOllamaQuestions } from '../services/api';
import './DyslexiaMode.css';

const CONCEPTS = [
  "Biodiversity", "Nomenclature", "Identification", "Binomial Nomenclature",
  "Classification", "Taxon/Taxa", "Taxonomy", "Systematics", "Species",
  "Genus", "Family", "Order", "Class", "Phylum", "Division", "Kingdom",
  "Taxonomic Hierarchy"
];

function DyslexiaMode() {
  const [model, setModel] = useState('llama3');
  const [status, setStatus] = useState('');
  const [lessonStarted, setLessonStarted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [currentConcept, setCurrentConcept] = useState(null);
  const [storyText, setStoryText] = useState('');
  const [showQuestion, setShowQuestion] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [errorLog, setErrorLog] = useState([]);
  const [completedConcepts, setCompletedConcepts] = useState(new Set());
  const [activeTab, setActiveTab] = useState('story');
  const [learningHistory, setLearningHistory] = useState([]);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Multi-part story states
  const [currentStoryPart, setCurrentStoryPart] = useState(1);
  const [currentQuestionNumber, setCurrentQuestionNumber] = useState(0);
  const [allStoryParts, setAllStoryParts] = useState([]);
  const [fullStoryText, setFullStoryText] = useState('');

  useEffect(() => {
    // Load saved progress from localStorage
    const saved = localStorage.getItem('dyslexiaProgress');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setCompletedConcepts(new Set(data.completed || []));
        setErrorLog(data.errors || []);
        setLearningHistory(data.history || []);
      } catch (e) {
        console.error('Failed to load progress:', e);
      }
    }
  }, []);

  const saveProgress = () => {
    const data = {
      completed: Array.from(completedConcepts),
      errors: errorLog,
      history: learningHistory
    };
    localStorage.setItem('dyslexiaProgress', JSON.stringify(data));
  };

  useEffect(() => {
    saveProgress();
  }, [completedConcepts, errorLog, learningHistory]);

  const startLesson = async () => {
    setStatus('Starting Chapter 1 lesson with Ollama...');
    setLessonStarted(true);
    setCurrentStep(0);
    setLearningHistory([]);
    setShowQuestion(false);
    setShowAnswer(false);
    setCurrentStoryPart(1);
    setCurrentQuestionNumber(0);
    setAllStoryParts([]);
    setFullStoryText('');
    
    await generateStoryForConcept(0, 1);
  };

  const generateStoryForConcept = async (step, partNumber = 1) => {
    if (step >= CONCEPTS.length) {
      setStatus('🎉 Chapter completed! All concepts learned.');
      return;
    }

    const concept = CONCEPTS[step];
    setCurrentConcept(concept);
    setCurrentStep(step);
    setCurrentStoryPart(partNumber);
    setStatus(`📖 Generating story part ${partNumber}/3 for: ${concept}...`);
    setShowQuestion(false);
    setShowAnswer(false);
    setSelectedOption(null);

    try {
      const previousParts = allStoryParts.slice(0, partNumber - 1).join('\n\n');
      const contextPrompt = partNumber > 1 ? `\n\nPrevious parts:\n${previousParts}\n\nContinue from where the story left off.` : '';
      
      const prompt = `Explain "${concept}" from biology Chapter 1.

This is PART ${partNumber} of 3 parts. ${partNumber === 1 ? 'Start with basics and introduction.' : partNumber === 2 ? 'Add more details and examples.' : 'Conclude with key points and summary.'}${contextPrompt}

Write 50-70 words for this part only. Use simple language, short sentences. Return only the story.`;
      
      const response = await generateOllamaQuestions(prompt, model);
      
      console.log('Ollama response:', response);
      
      // Check multiple possible response structures
      if (response.data?.success && response.data?.data?.response) {
        const story = response.data.data.response;
        setStoryText(story);
        setAllStoryParts(prev => {
          const updated = [...prev];
          updated[partNumber - 1] = story;
          return updated;
        });
        setFullStoryText(prev => prev + (prev ? '\n\n' : '') + story);
        setStatus('');
      } else if (response.data?.response) {
        const story = response.data.response;
        setStoryText(story);
        setAllStoryParts(prev => {
          const updated = [...prev];
          updated[partNumber - 1] = story;
          return updated;
        });
        setFullStoryText(prev => prev + (prev ? '\n\n' : '') + story);
        setStatus('');
      } else {
        console.error('Unexpected response structure:', response.data);
        throw new Error('Failed to generate story - unexpected response format');
      }
    } catch (error) {
      console.error('Full error object:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Unknown error';
      setStatus('❌ Error: ' + errorMsg + '. Make sure Ollama is running with llama3 model.');
      console.error('Story generation error:', error);
    }
  };

  const generateQuestion = async () => {
    const questionNum = currentQuestionNumber + 1;
    const isStoryQuestion = currentQuestionNumber < 3;
    const questionType = isStoryQuestion ? `story-based (part ${currentStoryPart})` : 'test';
    
    setStatus(`❓ Generating question ${questionNum}/5 (${questionType}) for: ${currentConcept}...`);

    try {
      let prompt;
      
      if (isStoryQuestion) {
        // Questions 1-3: Based on the story part just read
        prompt = `Based on this story about "${currentConcept}":

"${storyText}"

Create 1 multiple-choice question testing understanding of this part.

Return valid JSON only (no markdown):
{
  "question": "test understanding of what was just explained",
  "options": ["A) option", "B) option", "C) option", "D) option"],
  "correct": 0,
  "explanation": "2-3 sentences explaining why and referencing the story"
}`;
      } else {
        // Questions 4-5: Test overall understanding without story
        prompt = `Create 1 challenging multiple-choice question about "${currentConcept}" from biology Chapter 1.

This is a test question (question ${questionNum}/5) to check overall understanding.

Return valid JSON only (no markdown):
{
  "question": "test deeper understanding or application",
  "options": ["A) option", "B) option", "C) option", "D) option"],
  "correct": 0,
  "explanation": "3-4 sentences explaining why"
}`;
      }
      
      const response = await generateOllamaQuestions(prompt, model);
      
      console.log('Question response:', response);
      
      if (response.data?.success && response.data?.data?.response) {
        const questionData = parseJSONFromOllama(response.data.data.response);

        if (questionData && questionData.question) {
          setCurrentQuestion({ 
            ...questionData, 
            concept: currentConcept,
            questionNumber: questionNum,
            type: questionType
          });
          setShowQuestion(true);
          setSelectedOption(null);
          setShowAnswer(false);
          setStatus('');
        } else {
          throw new Error('Invalid question format');
        }
      } else if (response.data?.response) {
        const questionData = parseJSONFromOllama(response.data.response);
        
        if (questionData && questionData.question) {
          setCurrentQuestion({ 
            ...questionData, 
            concept: currentConcept,
            questionNumber: questionNum,
            type: questionType
          });
          setShowQuestion(true);
          setSelectedOption(null);
          setShowAnswer(false);
          setStatus('');
        } else {
          throw new Error('Invalid question format');
        }
      } else {
        throw new Error('Failed to generate question');
      }
    } catch (error) {
      console.error('Question generation error:', error);
      // Fallback question
      setCurrentQuestion({
        concept: currentConcept,
        questionNumber: currentQuestionNumber + 1,
        type: currentQuestionNumber < 3 ? 'story-based' : 'test',
        question: `Based on what you just learned, what is important about ${currentConcept}?`,
        options: [
          `A) ${currentConcept} is a fundamental concept in biology that helps us understand living things`,
          'B) It is a type of laboratory equipment',
          'C) It is a mathematical calculation method',
          'D) It is a type of chemical reaction'
        ],
        correct: 0,
        explanation: `${currentConcept} is indeed a key biological concept in Chapter 1: The Living World. It helps us understand and organize information about living organisms.`
      });
      setShowQuestion(true);
      setSelectedOption(null);
      setShowAnswer(false);
      setStatus('');
    }
  };

  const parseJSONFromOllama = (text) => {
    try {
      // Remove markdown code blocks
      text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      
      // Try to parse directly
      try {
        return JSON.parse(text);
      } catch (e) {
        // Extract JSON object from text
        const match = text.match(/\{[\s\S]*\}/);
        if (match) {
          return JSON.parse(match[0]);
        }
      }
      
      return null;
    } catch (e) {
      console.error('JSON parse error:', e);
      return null;
    }
  };

  const submitAnswer = async () => {
    if (selectedOption === null) {
      setStatus('⚠️ Please select an answer');
      return;
    }

    setShowAnswer(true);
    const isCorrect = selectedOption === currentQuestion.correct;
    
    if (!isCorrect) {
      // Log error for flashcard generation
      const errorItem = {
        concept: currentQuestion.concept,
        question: currentQuestion.question,
        userAnswer: currentQuestion.options[selectedOption],
        correctAnswer: currentQuestion.options[currentQuestion.correct],
        explanation: currentQuestion.explanation,
        timestamp: new Date().toISOString()
      };
      setErrorLog(prev => [...prev, errorItem]);
      setStatus('❌ Incorrect! Read the explanation below to understand better.');
    } else {
      setStatus('✅ Correct! Great job!');
    }
  };

  const continueToNextPart = async () => {
    const nextQuestionNumber = currentQuestionNumber + 1;
    setCurrentQuestionNumber(nextQuestionNumber);
    setShowAnswer(false);
    setSelectedOption(null);
    setCurrentQuestion(null);
    
    // Determine next action based on question number
    if (nextQuestionNumber < 3) {
      // Questions 1-2 completed → Show next story part
      const nextPartNumber = nextQuestionNumber + 1;
      setStoryText('');
      await generateStoryForConcept(currentStep, nextPartNumber);
    } else if (nextQuestionNumber === 3 || nextQuestionNumber === 4) {
      // Questions 3-4 completed → Show test question (no story)
      setShowQuestion(false);
      setStoryText('');
      await generateQuestion();
    } else if (nextQuestionNumber >= 5) {
      // All 5 questions completed → Move to next concept
      setCompletedConcepts(prev => new Set([...prev, currentConcept]));
      setLearningHistory(prev => [...prev, { 
        concept: currentConcept, 
        story: fullStoryText,
        completed: true 
      }]);
      
      // Reset for next concept
      setCurrentStoryPart(1);
      setCurrentQuestionNumber(0);
      setAllStoryParts([]);
      setFullStoryText('');
      setShowQuestion(false);
      setShowAnswer(false);
      setSelectedOption(null);
      setCurrentQuestion(null);
      setStoryText('');
      
      // Move to next concept
      await generateStoryForConcept(currentStep + 1, 1);
    }
  };

  const nextConcept = () => {
    setShowQuestion(false);
    setShowAnswer(false);
    setSelectedOption(null);
    setCurrentQuestion(null);
    setStoryText('');
    generateStoryForConcept(currentStep + 1);
  };

  // Audio/Speech functions
  const speakText = (text, onComplete) => {
    if ('speechSynthesis' in window && audioEnabled) {
      // Stop any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85; // Slower for dyslexia-friendly listening
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.lang = 'en-US';
      
      utterance.onstart = () => {
        setIsSpeaking(true);
      };
      
      utterance.onend = () => {
        setIsSpeaking(false);
        if (onComplete) onComplete();
      };
      
      utterance.onerror = () => {
        setIsSpeaking(false);
      };
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const toggleAudio = () => {
    if (audioEnabled) {
      stopSpeaking();
    }
    setAudioEnabled(!audioEnabled);
  };

  const readStory = () => {
    if (storyText) {
      const textToRead = `Story about ${currentConcept}. ${storyText}`;
      speakText(textToRead);
    }
  };

  const readQuestion = () => {
    if (currentQuestion) {
      const textToRead = `Question: ${currentQuestion.question}. Options: ${currentQuestion.options.join('. ')}`;
      speakText(textToRead);
    }
  };

  const readExplanation = () => {
    if (currentQuestion && showAnswer) {
      const isCorrect = selectedOption === currentQuestion.correct;
      const textToRead = isCorrect 
        ? `Correct! ${currentQuestion.explanation}`
        : `Incorrect. Your answer was ${currentQuestion.options[selectedOption]}. The correct answer is ${currentQuestion.options[currentQuestion.correct]}. ${currentQuestion.explanation}`;
      speakText(textToRead);
    }
  };

  // Auto-read story when it's generated
  useEffect(() => {
    if (storyText && audioEnabled && !showQuestion) {
      const timer = setTimeout(() => {
        readStory();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [storyText]);

  // Auto-read question when it appears
  useEffect(() => {
    if (showQuestion && currentQuestion && audioEnabled && !showAnswer) {
      const timer = setTimeout(() => {
        readQuestion();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [showQuestion, currentQuestion]);

  // Auto-read explanation when answer is shown
  useEffect(() => {
    if (showAnswer && audioEnabled) {
      const timer = setTimeout(() => {
        readExplanation();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [showAnswer]);

  return (
    <main className="container">
      <section className="card">
        <h1>🧠 Unflow Learning Mode</h1>
        <p className="sub">Deep learning with 3-part stories + 5 questions per concept. Each concept broken into digestible parts with comprehensive testing.</p>
      </section>

      <section className="card">
        <div className="row">
          <div style={{ flex: 1 }}>
            <label htmlFor="model">Ollama Model</label>
            <input
              id="model"
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="llama3"
            />
          </div>
          <div className="btn-row" style={{ alignItems: 'flex-end' }}>
            <button 
              onClick={toggleAudio} 
              className={`audio-toggle-btn ${audioEnabled ? 'on' : 'off'}`}
              title={audioEnabled ? 'Audio ON - Click to disable' : 'Audio OFF - Click to enable'}
            >
              {isSpeaking ? '🔊 Speaking...' : audioEnabled ? '🔊 Audio ON' : '🔇 Audio OFF'}
            </button>
            <button onClick={startLesson} disabled={lessonStarted && currentStep < CONCEPTS.length}>
              {lessonStarted && currentStep < CONCEPTS.length ? '📚 Learning in Progress' : '▶️ Start Chapter 1 Lesson'}
            </button>
          </div>
        </div>
        {status && <p className="status">{status}</p>}
      </section>

      <nav className="nav-bar">
        <button className={`nav-tab ${activeTab === 'story' ? 'active' : ''}`} onClick={() => setActiveTab('story')}>
          📖 Learning
        </button>
        <button className={`nav-tab ${activeTab === 'errors' ? 'active' : ''}`} onClick={() => setActiveTab('errors')}>
          ❌ Mistakes <span className="badge">{errorLog.length}</span>
        </button>
        <button className={`nav-tab ${activeTab === 'flashcards' ? 'active' : ''}`} onClick={() => setActiveTab('flashcards')}>
          🃏 Flashcards <span className="badge">{errorLog.length}</span>
        </button>
      </nav>

      {activeTab === 'story' && (
        <>
          {/* Progress Tracker */}
          {lessonStarted && (
            <section className="card">
              <div className="tracker">
                <h3 className="tracker-title">📊 Chapter 1 Progress</h3>
                <div className="tracker-progress">
                  <div className="tracker-progress-head">
                    <span>Concepts Mastered</span>
                    <span>{completedConcepts.size} / {CONCEPTS.length} ({Math.round((completedConcepts.size / CONCEPTS.length) * 100)}%)</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${(completedConcepts.size / CONCEPTS.length) * 100}%` }}></div>
                  </div>
                </div>
                
                {/* Current Concept Progress */}
                {currentConcept && !completedConcepts.has(currentConcept) && (
                  <div className="current-concept-box">
                    <div className="concept-name">
                      Current: {currentConcept}
                    </div>
                    <div className="concept-stats">
                      <span>📖 Story: Part {currentStoryPart}/3</span>
                      <span>❓ Questions: {currentQuestionNumber}/5</span>
                    </div>
                  </div>
                )}
                
                <div className="tracker-grid">
                  {CONCEPTS.map((concept, idx) => (
                    <div key={concept} className={`tracker-item ${completedConcepts.has(concept) ? 'done' : idx === currentStep ? 'current' : ''}`}>
                      <span>{concept}</span>
                      <span className="tracker-status">
                        {completedConcepts.has(concept) ? '✅' : idx === currentStep ? '📍' : '⬜'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Current Concept Story/Explanation */}
          {storyText && (
            <section className="card">
              <div className="story-block">
                <div className="meta">
                  📖 Concept {currentStep + 1}/{CONCEPTS.length}: <strong>{currentConcept}</strong>
                  {currentQuestionNumber < 3 && (
                    <span className="part-counter">
                      (Part {currentStoryPart}/3)
                    </span>
                  )}
                </div>
                <p className="story-text">{storyText}</p>
                <div className="btn-row">
                  {audioEnabled && (
                    <button 
                      onClick={readStory} 
                      disabled={isSpeaking}
                      className="btn-shrink"
                    >
                      {isSpeaking ? '🔊 Reading...' : '🔊 Read Story Aloud'}
                    </button>
                  )}
                  {!showQuestion && (
                    <button onClick={generateQuestion} className="btn-flex">
                      ✅ I understand, Test my knowledge →
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Question Section */}
          {showQuestion && currentQuestion && (
            <section className="card">
              <div className="mcq">
                <h3>
                  ❓ Question {currentQuestion.questionNumber || currentQuestionNumber + 1}/5 - {currentQuestion.concept}
                  <span className="question-type-label">
                    ({currentQuestion.type || (currentQuestionNumber < 3 ? 'story-based' : 'test')})
                  </span>
                </h3>
                <p className="question">{currentQuestion.question}</p>
                <div className="options">
                  {currentQuestion.options.map((option, index) => {
                    const isSelected = selectedOption === index;
                    const isCorrect = currentQuestion.correct === index;
                    const showFeedback = showAnswer;
                    
                    return (
                      <div
                        key={index}
                        className={`option ${isSelected ? 'selected' : ''} ${
                          showFeedback ? (isCorrect ? 'correct' : isSelected ? 'incorrect' : '') : ''
                        }`}
                        onClick={() => !showAnswer && setSelectedOption(index)}
                        style={{ cursor: showAnswer ? 'default' : 'pointer' }}
                      >
                        {option}
                        {showFeedback && isCorrect && <span style={{ float: 'right' }}>✅</span>}
                        {showFeedback && !isCorrect && isSelected && <span style={{ float: 'right' }}>❌</span>}
                      </div>
                    );
                  })}
                </div>

                <div className="btn-row">
                  {audioEnabled && !showAnswer && (
                    <button 
                      onClick={readQuestion} 
                      disabled={isSpeaking}
                      className="btn-shrink"
                    >
                      {isSpeaking ? '🔊 Reading...' : '🔊 Read Question'}
                    </button>
                  )}
                  {!showAnswer && selectedOption !== null && (
                    <button onClick={submitAnswer} className="btn-flex">
                      Submit Answer
                    </button>
                  )}
                </div>

                {/* Answer Explanation */}
                {showAnswer && (
                  <div className={`feedback ${selectedOption === currentQuestion.correct ? 'ok' : 'bad'}`}>
                    <strong>
                      {selectedOption === currentQuestion.correct ? '✅ Correct! Well done!' : '❌ Incorrect'}
                    </strong>
                    {selectedOption !== currentQuestion.correct && (
                      <div className="explain">
                        <p><strong>Your answer:</strong> {currentQuestion.options[selectedOption]}</p>
                        <p><strong>Correct answer:</strong> {currentQuestion.options[currentQuestion.correct]}</p>
                      </div>
                    )}
                    <div className="explain explain-box">
                      <strong>💡 Explanation:</strong>
                      <p>{currentQuestion.explanation}</p>
                    </div>
                    <div className="btn-row">
                      {audioEnabled && (
                        <button 
                          onClick={readExplanation} 
                          disabled={isSpeaking}
                          className="btn-shrink"
                        >
                          {isSpeaking ? '🔊 Reading...' : '🔊 Read Explanation'}
                        </button>
                      )}
                      <button onClick={continueToNextPart} className="btn-flex">
                        {currentQuestionNumber < 2 
                          ? `➡️ Continue to Part ${currentQuestionNumber + 2}/3` 
                          : currentQuestionNumber < 4 
                            ? `➡️ Test Question ${currentQuestionNumber + 2}/5`
                            : currentStep < CONCEPTS.length - 1 
                              ? '➡️ Next Concept'
                              : '🎉 Complete Chapter'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Initial State */}
          {!lessonStarted && (
            <section className="card">
              <div className="empty">
                <p>👋 Welcome to comprehensive interactive learning!</p>
                <p><strong>How it works:</strong></p>
                <ul className="how-it-works">
                  <li>📖 Each concept has 3 story parts (introduction → details → summary)</li>
                  <li>❓ Answer 1 question after each story part (3 questions total)</li>
                  <li>🧪 Complete 2 additional test questions (no story)</li>
                  <li>✅ Master all 5 questions to move to the next concept</li>
                </ul>
                <p style={{ marginTop: '12px' }}>Click "Start Chapter 1 Lesson" to begin your journey.</p>
                <p className="ollama-hint">
                  ℹ️ Make sure Ollama is running: <code>ollama serve</code>
                </p>
              </div>
            </section>
          )}
        </>
      )}

      {/* Mistakes Tab */}
      {activeTab === 'errors' && (
        <section className="card">
          <h2 className="section-heading">❌ Recorded Mistakes</h2>
          <p className="sub">Review your errors to improve understanding</p>
          {errorLog.length === 0 ? (
            <div className="empty">✨ No mistakes recorded yet. Keep learning!</div>
          ) : (
            <>
              <div className="errors-summary-box">
                <span className="count">Total mistakes: {errorLog.length}</span>
                <p className="hint">These are saved as flashcards for revision</p>
              </div>
              {errorLog.map((error, index) => (
                <div key={index} className="error-item-card">
                  <h4>📌 {error.concept}</h4>
                  <p className="line"><strong>Question:</strong> {error.question}</p>
                  <p className="line your-answer"><strong>Your answer:</strong> {error.userAnswer}</p>
                  <p className="line correct-answer"><strong>Correct answer:</strong> {error.correctAnswer}</p>
                  {error.explanation && (
                    <div className="error-explanation">
                      <strong>💡 Explanation:</strong>
                      <p>{error.explanation}</p>
                    </div>
                  )}
                  <p className="error-timestamp">
                    {new Date(error.timestamp).toLocaleString()}
                  </p>
                </div>
              ))}
            </>
          )}
        </section>
      )}

      {/* Flashcards Tab */}
      {activeTab === 'flashcards' && (
        <section className="card">
          <h2 className="section-heading">🃏 Quick Revision Flashcards</h2>
          <p className="sub">Built from your mistakes. Click a card to flip and review.</p>
          {errorLog.length === 0 ? (
            <div className="empty">
              <p>✨ No flashcards yet.</p>
              <p className="info-text">
                Answer questions incorrectly to generate revision flashcards automatically!
              </p>
            </div>
          ) : (
            <div className="flashcards-grid">
              {errorLog.map((error, index) => (
                <Flashcard key={index} error={error} />
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

function Flashcard({ error }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <article className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
      <div className="flashcard-inner">
        <div className="flashcard-face flashcard-front">
          <div className="flashcard-label">{error.concept}</div>
          <p className="flashcard-text">{error.question}</p>
          <div className="flashcard-tip">👆 Click to reveal answer</div>
        </div>
        <div className="flashcard-face flashcard-back">
          <div className="flashcard-label">✅ Correct Answer</div>
          <p className="flashcard-text">{error.correctAnswer}</p>
          {error.explanation && (
            <p className="info-text" style={{ opacity: 0.8 }}>{error.explanation}</p>
          )}
          <div className="flashcard-tip">👆 Click to flip back</div>
        </div>
      </div>
    </article>
  );
}

export default DyslexiaMode;
