import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Import components
import VerticalNav from './components/VerticalNav';
import DyslexiaMode from './components/DyslexiaMode';
import UnflowLearning from './components/UnflowLearning';
import VisualAudioMode from './components/VisualAudioMode';
import GamifiedLearning from './components/GamifiedLearning';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import ContentPage from './components/ContentPage';

// Import Language Provider
import { LanguageProvider } from './context/LanguageContext';

function App() {
  const [currentMode, setCurrentMode] = useState('dyslexia');

  return (
    <LanguageProvider>
      <Router>
        <div className="app-container">
          <VerticalNav currentMode={currentMode} setCurrentMode={setCurrentMode} />
          
          <div className="main-wrapper">
            <Routes>
              <Route path="/" element={<Navigate to="/learn" replace />} />
              <Route path="/content" element={<ContentPage />} />
              <Route path="/learn" element={
                <>
                  {currentMode === 'dyslexia' && <DyslexiaMode />}
                  {currentMode === 'unflow' && <UnflowLearning />}
                  {currentMode === 'visualAudio' && <VisualAudioMode />}
                  {currentMode === 'gamified' && <GamifiedLearning />}
                  {currentMode === 'analytics' && <Analytics />}
                  {currentMode === 'settings' && <Settings />}
                </>
              } />
            </Routes>
          </div>
        </div>
      </Router>
    </LanguageProvider>
  );
}

export default App;
