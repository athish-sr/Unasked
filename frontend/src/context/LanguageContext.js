import React, { createContext, useState, useEffect } from 'react';

export const LanguageContext = createContext();

// Language code mapping for Google Translate
const GOOGLE_TRANSLATE_CODES = {
  'en': 'en',
  'es': 'es',
  'fr': 'fr',
  'de': 'de',
  'hi': 'hi',
  'ar': 'ar',
  'zh': 'zh-CN',
  'ja': 'ja',
  'pt': 'pt',
  'ru': 'ru',
  'it': 'it',
  'ko': 'ko',
  'tr': 'tr',
  'nl': 'nl',
  'pl': 'pl'
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('preferredLanguage') || 'en';
  });
  const [translating, setTranslating] = useState(false);

  // Change language using Google Translate
  useEffect(() => {
    // Save language preference
    localStorage.setItem('preferredLanguage', language);
    
    // Simple cookie-based approach - works immediately without waiting for Google Translate
    const setCookie = (name, value, days = 365) => {
      const expires = new Date();
      expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
      document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
    };
    
    const googleTranslateCode = GOOGLE_TRANSLATE_CODES[language] || language;
    
    // Get current cookie value
    const getCurrentLang = () => {
      const cookie = document.cookie.split(';').find(c => c.trim().startsWith('googtrans='));
      if (cookie) {
        const match = cookie.match(/googtrans=\/\w+\/(\w+(-\w+)?)/);
        return match ? match[1] : 'en';
      }
      return 'en';
    };
    
    const currentLang = getCurrentLang();
    
    // Only change if different from current language
    if (currentLang !== googleTranslateCode) {
      setTranslating(true);
      
      // Set Google Translate cookie directly
      setCookie('googtrans', `/en/${googleTranslateCode}`);
      
      console.log('Setting language cookie to:', googleTranslateCode);
      console.log('Reloading page to apply translation...');
      
      // Always reload to ensure translation is applied
      setTimeout(() => {
        window.location.reload();
      }, 300);
    }
  }, [language]);

const value = {
    language,
    setLanguage,
    translating
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
