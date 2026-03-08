import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Health check
export const checkHealth = () => api.get('/health');

// Get concepts
export const getConcepts = () => api.get('/concepts');

// Get content
export const getContent = () => api.get('/content');

// Video generation
export const generateVideo = (concept, apiKey) => 
  api.post('/generate-video', { concept, apiKey });

export const getVideoUrl = (filename) => 
  `${API_BASE_URL}/video/${filename}`;

// Ollama AI
export const generateOllamaQuestions = (prompt, model = 'llama3') => 
  api.post('/ollama/generate', { prompt, model }, { timeout: 120000 }); // 2 minutes for Ollama

// Gemini AI
export const generateGeminiContent = (apiKey, prompt) => 
  api.post('/gemini/generate', { apiKey, prompt });

// Progress tracking
export const saveProgress = (userId, progress) => 
  api.post('/progress/save', { userId, progress });

export const loadProgress = (userId) => 
  api.get('/progress/load', { params: { userId } });

// Error tracking
export const logError = (userId, error) => 
  api.post('/errors/log', { userId, error });

export const getErrors = (userId) => 
  api.get('/errors/get', { params: { userId } });

// Coin & Reward System
export const getCoinBalance = (userId) =>
  api.get('/coins/balance', { params: { userId } });

export const addCoins = (userId, amount, gameType) =>
  api.post('/coins/add', { userId, amount, gameType });

export const spendCoins = (userId, activityType, concept) =>
  api.post('/coins/spend', { userId, activityType, concept });

export const canSkipActivity = (userId, activityType) =>
  api.post('/coins/can-skip', { userId, activityType });

export const getSkipCosts = () =>
  api.get('/coins/skip-costs');

export const getGameRewards = () =>
  api.get('/coins/game-rewards');

// Analytics & Tracking
export const trackAnalytics = (userId, concept, activityType, mistakes, score, completed, timeSpent) =>
  api.post('/analytics/track', { userId, concept, activityType, mistakes, score, completed, timeSpent });

export const completeConceptAnalytics = (userId, concept) =>
  api.post('/analytics/complete-concept', { userId, concept });

export const getAnalytics = (userId) =>
  api.get('/analytics/get', { params: { userId } });

export const getAIFeedback = (userId, question) =>
  api.post('/analytics/ai-feedback', { userId, question });

export default api;
