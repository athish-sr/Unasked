import React from 'react';
import './VerticalNav.css';

function VerticalNav({ currentMode, setCurrentMode }) {
  const modes = [
    { id: 'dyslexia', label: '🧠 Unflow Learning', title: 'Unflow Learning Mode' },
    { id: 'unflow', label: '🎬 Dyslexia Mode', title: 'Dyslexia-Friendly Learning' },
    { id: 'visualAudio', label: '🤲 Gesture Mode', title: 'Hand Gesture Learning' },
    { id: 'gamified', label: '🎮 Gamified Path', title: 'Gamified Learning Path' },
    { id: 'analytics', label: '📊 Analytics', title: 'Learning Analytics & AI Insights' },
    { id: 'settings', label: '⚙️ Settings', title: 'Settings & Preferences' }
  ];

  return (
    <aside className="vertical-nav">
      {modes.map(mode => (
        <button
          key={mode.id}
          className={`vertical-nav-btn ${currentMode === mode.id ? 'active' : ''}`}
          onClick={() => setCurrentMode(mode.id)}
          title={mode.title}
        >
          {mode.label}
        </button>
      ))}
    </aside>
  );
}

export default VerticalNav;
