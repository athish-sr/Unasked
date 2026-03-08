import React, { useState, useEffect, useContext } from 'react';
import { generateOllamaQuestions, completeConceptAnalytics } from '../services/api';
import { LanguageContext } from '../context/LanguageContext';
import './GamifiedLearning.css';
import LearningModal from './LearningModal';
import CoinDisplay from './games/CoinDisplay';
import GameSelector from './games/GameSelector';

const LEARNING_TREE_DATA = [
  {
    level: 1,
    label: '🌟 Level 1: Foundation',
    concepts: [
      { name: 'Biodiversity', icon: '🌍' }
    ]
  },
  {
    level: 2,
    label: '📝 Level 2: Naming & Identification',
    concepts: [
      { name: 'Nomenclature', icon: '📛' },
      { name: 'Identification', icon: '🔍' },
      { name: 'Binomial Nomenclature', icon: '✍️' }
    ]
  },
  {
    level: 3,
    label: '🗂️ Level 3: Classification',
    concepts: [
      { name: 'Classification', icon: '📊' },
      { name: 'Taxon/Taxa', icon: '🏷️' },
      { name: 'Taxonomy', icon: '📚' },
      { name: 'Systematics', icon: '🔬' }
    ]
  },
  {
    level: 4,
    label: '🌱 Level 4: Hierarchy - Part 1',
    concepts: [
      { name: 'Species', icon: '🦋' },
      { name: 'Genus', icon: '🌿' },
      { name: 'Family', icon: '👨‍👩‍👧‍👦' },
      { name: 'Order', icon: '📋' }
    ]
  },
  {
    level: 5,
    label: '🌳 Level 5: Hierarchy - Part 2',
    concepts: [
      { name: 'Class', icon: '🎓' },
      { name: 'Phylum', icon: '🧬' },
      { name: 'Division', icon: '🌲' },
      { name: 'Kingdom', icon: '👑' }
    ]
  },
  {
    level: 6,
    label: '🏆 Level 6: Expert',
    concepts: [
      { name: 'Herbarium', icon: '🗃️' }
    ]
  }
];

function GamifiedLearning() {
  const { language, translate, translateBatch } = useContext(LanguageContext);
  const [learningProgress, setLearningProgress] = useState({
    completed: [],
    currentConcept: 'Biodiversity'
  });
  const [conceptActivityProgress, setConceptActivityProgress] = useState({});
  const [selectedConcept, setSelectedConcept] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [coinRefresh, setCoinRefresh] = useState(0);
  const [showGame, setShowGame] = useState(false);
  const [completedConcept, setCompletedConcept] = useState(null);
  const [translatedConcepts, setTranslatedConcepts] = useState({});

  useEffect(() => {
    // Load progress from localStorage
    const savedProgress = localStorage.getItem('gamifiedProgress');
    const savedActivities = localStorage.getItem('conceptActivityProgress');
    
    if (savedProgress) {
      try {
        setLearningProgress(JSON.parse(savedProgress));
      } catch (e) {
        console.error('Failed to load progress:', e);
      }
    }
    
    if (savedActivities) {
      try {
        setConceptActivityProgress(JSON.parse(savedActivities));
      } catch (e) {
        console.error('Failed to load activities:', e);
      }
    }
  }, []);

  const saveProgress = () => {
    localStorage.setItem('gamifiedProgress', JSON.stringify(learningProgress));
    localStorage.setItem('conceptActivityProgress', JSON.stringify(conceptActivityProgress));
  };

  useEffect(() => {
    saveProgress();
  }, [learningProgress, conceptActivityProgress]);

  // Translate concept names when language changes
  useEffect(() => {
    const translateConceptNames = async () => {
      if (language === 'en') {
        setTranslatedConcepts({});
        return;
      }

      const allConcepts = LEARNING_TREE_DATA.flatMap(level => 
        level.concepts.map(c => c.name)
      );

      try {
        const translations = await translateBatch(allConcepts, language);
        const translationMap = {};
        allConcepts.forEach((concept, index) => {
          translationMap[concept] = translations[index] || concept;
        });
        setTranslatedConcepts(translationMap);
      } catch (error) {
        console.error('Failed to translate concepts:', error);
      }
    };

    translateConceptNames();
  }, [language, translateBatch]);

  const getTranslatedName = (conceptName) => {
    if (language === 'en') return conceptName;
    return translatedConcepts[conceptName] || conceptName;
  };

  const checkLevelUnlocked = (level) => {
    if (level === 1) return true;
    
    const prevLevel = LEARNING_TREE_DATA.find(l => l.level === level - 1);
    if (!prevLevel) return false;
    
    return prevLevel.concepts.every(c => 
      learningProgress.completed.includes(c.name)
    );
  };

  const getNodeStatus = (conceptName, level) => {
    if (learningProgress.completed.includes(conceptName)) {
      return 'completed';
    }
    
    const isUnlocked = checkLevelUnlocked(level);
    if (!isUnlocked) return 'locked';
    
    if (conceptName === learningProgress.currentConcept) {
      return 'active';
    }
    
    return 'available';
  };

  const handleNodeClick = (concept, level) => {
    const status = getNodeStatus(concept.name, level);
    
    if (status === 'locked') {
      alert('🔒 Complete previous concepts to unlock this one!');
      return;
    }
    
    setLearningProgress(prev => ({
      ...prev,
      currentConcept: concept.name
    }));
    
    setSelectedConcept(concept);
  };

  const getConceptProgress = (conceptName) => {
    if (!conceptActivityProgress[conceptName]) {
      return {
        completedActivities: [],
        quizScore: null
      };
    }
    return conceptActivityProgress[conceptName];
  };

  const markActivityCompleted = (conceptName, activity) => {
    setConceptActivityProgress(prev => {
      const current = prev[conceptName] || { completedActivities: [], quizScore: null };
      if (!current.completedActivities.includes(activity)) {
        return {
          ...prev,
          [conceptName]: {
            ...current,
            completedActivities: [...current.completedActivities, activity]
          }
        };
      }
      return prev;
    });
    // Refresh coins after completing activity (game reward added via API)
    setCoinRefresh(prev => prev + 1);
  };

  const markConceptComplete = async () => {
    if (!learningProgress.completed.includes(learningProgress.currentConcept)) {
      setLearningProgress(prev => ({
        ...prev,
        completed: [...prev.completed, prev.currentConcept]
      }));
      
      // Track concept completion in analytics
      try {
        await completeConceptAnalytics('default_user', learningProgress.currentConcept);
      } catch (error) {
        console.error('Error tracking concept completion:', error);
      }
      
      // Close modal and show game
      setShowModal(false);
      setCompletedConcept(learningProgress.currentConcept);
      setShowGame(true);
    } else {
      alert('✅ Already completed!');
    }
  };

  const handleGameComplete = (result) => {
    setShowGame(false);
    
    if (result.won) {
      setCoinRefresh(prev => prev + 1); // Refresh coin display
      alert(`🎉 Congratulations! You completed ${completedConcept}!\n\nYou won ${result.game} and earned ${result.coins} coins!`);
    } else {
      alert(`✅ Concept ${completedConcept} completed!\n\n${result.game}: Better luck next time!`);
    }
    
    setCompletedConcept(null);
  };

  const handleGameClose = () => {
    setShowGame(false);
    if (completedConcept) {
      alert(`✅ Concept ${completedConcept} completed!`);
      setCompletedConcept(null);
    }
  };

  return (
    <main className="container">
      <section className="card">
        <div className="gamified-header-row">
          <div>
            <h1>🎮 Gamified Learning Path</h1>
            <p className="sub">
              Complete the learning path by mastering each concept in Chapter 1: The Living World
            </p>
          </div>
          <CoinDisplay refresh={coinRefresh} />
        </div>
      </section>

      <section className="card">
        <div className="learning-tree">
          {LEARNING_TREE_DATA.map((levelData, idx) => (
            <React.Fragment key={levelData.level}>
              <div className="level-label">{levelData.label}</div>
              <div className="tree-level">
                {levelData.concepts.map(concept => {
                  const status = getNodeStatus(concept.name, levelData.level);
                  return (
                    <div
                      key={concept.name}
                      className={`tree-node ${status}`}
                      onClick={() => handleNodeClick(concept, levelData.level)}
                    >
                      <span className="node-icon">{concept.icon}</span>
                      <div className="node-title">{getTranslatedName(concept.name)}</div>
                      <div className="node-status">
                        {status === 'completed' && '✅ Completed'}
                        {status === 'active' && 'In Progress'}
                        {status === 'locked' && '🔒 Locked'}
                        {status === 'available' && 'Available'}
                      </div>
                    </div>
                  );
                })}
              </div>
              {idx < LEARNING_TREE_DATA.length - 1 && <div className="tree-connector"></div>}
            </React.Fragment>
          ))}
        </div>
      </section>

      {selectedConcept && (
        <section className="card">
          <h2 className="selected-concept-title">
            {getTranslatedName(selectedConcept.name)}
          </h2>
          <div>
            <p><strong>📖 About {getTranslatedName(selectedConcept.name)}:</strong></p>
            <p>This is a key concept in Chapter 1: The Living World. Click the buttons below to start learning!</p>
            
            {(() => {
              const progress = getConceptProgress(selectedConcept.name);
              const activitiesCompleted = progress.completedActivities.length;
              const quizTaken = progress.quizScore !== null;
              
              return (
                <>
                  <p><strong>Progress:</strong></p>
                  <ul className="progress-list">
                    <li>Activities: {activitiesCompleted}/4 completed</li>
                    <li>Quiz: {quizTaken ? `✅ Score: ${progress.quizScore}/10` : '🔒 Locked (complete all activities first)'}</li>
                    <li>Overall: {learningProgress.completed.includes(selectedConcept.name) ? '✅ Completed' : '📚 In Progress'}</li>
                  </ul>
                </>
              );
            })()}
          </div>
          
          <div className="gamified-btn-row">
            <button onClick={() => setShowModal(true)}>
              📚 Start Learning
            </button>
            <button className="btn-amber" onClick={markConceptComplete}>
              ✅ Mark Complete
            </button>
          </div>
        </section>
      )}

      {showModal && selectedConcept && (
        <LearningModal
          concept={selectedConcept.name}
          onClose={() => setShowModal(false)}
          onActivityComplete={(activity) => markActivityCompleted(selectedConcept.name, activity)}
          conceptProgress={getConceptProgress(selectedConcept.name)}
        />
      )}

      {showGame && (
        <GameSelector 
          onComplete={handleGameComplete}
          onClose={handleGameClose}
        />
      )}
    </main>
  );
}

export default GamifiedLearning;
