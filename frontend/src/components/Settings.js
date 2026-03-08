import React, { useContext } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import './Settings.css';

function Settings() {
  const { language, setLanguage, translating } = useContext(LanguageContext);

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'es', name: 'Spanish (Español)', flag: '🇪🇸' },
    { code: 'fr', name: 'French (Français)', flag: '🇫🇷' },
    { code: 'de', name: 'German (Deutsch)', flag: '🇩🇪' },
    { code: 'hi', name: 'Hindi (हिंदी)', flag: '🇮🇳' },
    { code: 'ar', name: 'Arabic (العربية)', flag: '🇸🇦' },
    { code: 'zh', name: 'Chinese (中文)', flag: '🇨🇳' },
    { code: 'ja', name: 'Japanese (日本語)', flag: '🇯🇵' },
    { code: 'pt', name: 'Portuguese (Português)', flag: '🇵🇹' },
    { code: 'ru', name: 'Russian (Русский)', flag: '🇷🇺' }
  ];

  const handleLanguageChange = (langCode) => {
    setLanguage(langCode);
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1>⚙️ Settings</h1>
        <p className="settings-subtitle">Configure your learning experience</p>
      </div>

      <section className="settings-section">
        <div className="section-header">
          <h2>🌐 Language & Translation</h2>
          <p className="section-description">
            Select your preferred language. The entire website will be translated automatically using Google Translate.
          </p>
        </div>

        {translating && (
          <div className="translation-notice">
            <div className="loading-spinner"></div>
            <span>Translating content to {languages.find(l => l.code === language)?.name}...</span>
          </div>
        )}

        <div className="language-grid">
          {languages.map((lang) => (
            <button
              key={lang.code}
              className={`language-card ${language === lang.code ? 'active' : ''}`}
              onClick={() => handleLanguageChange(lang.code)}
              disabled={translating}
            >
              <span className="language-flag">{lang.flag}</span>
              <span className="language-name">{lang.name}</span>
              {language === lang.code && (
                <span className="check-mark">✓</span>
              )}
            </button>
          ))}
        </div>

        <div className="settings-info">
          <h3>ℹ️ About Translation</h3>
          <ul>
            <li>Powered by <strong>Google Translate</strong> - Automatic website translation</li>
            <li>Translations happen automatically when you select a language</li>
            <li>The entire website is translated in real-time</li>
            <li>No backend required - translations work client-side</li>
            <li>Supports 15+ languages including Spanish, French, German, Hindi, Arabic, Chinese, Japanese, and more</li>
          </ul>
        </div>

        <div className="settings-note">
          <strong>Note:</strong> First-time translation may take a moment to load. Your language preference is saved automatically.
        </div>
      </section>

    </div>
  );
}

export default Settings;
