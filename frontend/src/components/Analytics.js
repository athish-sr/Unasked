import React, { useState, useEffect, useRef, useContext } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './Analytics.css';

const COLORS = ['#4ecdc4', '#f7b731', '#5f27cd', '#ff6b6b', '#1dd1a1', '#feca57', '#48dbfb', '#ff9ff3'];

function Analytics() {
  const { language } = useContext(LanguageContext);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchAnalytics();
    // Add welcome message
    setChatMessages([{
      type: 'ai',
      text: 'Hello! I\'m your learning assistant. Ask me about your performance, or I can suggest areas to improve!',
      timestamp: new Date()
    }]);
  }, []);

  useEffect(() => {
    // Auto-scroll chat to bottom
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/analytics/get?userId=default_user');
      const data = await response.json();
      if (data.success) {
        setAnalytics(data.analytics);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!userInput.trim()) return;

    const userMessage = {
      type: 'user',
      text: userInput,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setUserInput('');
    setAiLoading(true);

    try {
      const response = await fetch('http://localhost:5001/api/analytics/ai-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'default_user',
          question: userInput
        })
      });

      const data = await response.json();
      
      const aiMessage = {
        type: 'ai',
        text: data.success ? data.feedback : data.error || 'Sorry, I couldn\'t process that request.',
        timestamp: new Date(),
        recommendations: data.recommendations || []
      };

      setChatMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      setChatMessages(prev => [...prev, {
        type: 'ai',
        text: 'Sorry, I\'m having trouble connecting. Please make sure Ollama is running.',
        timestamp: new Date()
      }]);
    } finally {
      setAiLoading(false);
    }
  };

  const getInsights = () => {
    if (!analytics || !analytics.conceptsData || analytics.conceptsData.length === 0) {
      return {
        weakestConcept: 'None yet',
        strongestConcept: 'None yet',
        avgMistakes: 0,
        needsReview: []
      };
    }

    const sortedByMistakes = [...analytics.conceptsData].sort((a, b) => 
      b.totalMistakes - a.totalMistakes
    );

    const needsReview = analytics.conceptsData
      .filter(c => c.totalMistakes > 3 && !c.isCompleted)
      .slice(0, 3)
      .map(c => c.concept);

    return {
      weakestConcept: sortedByMistakes[0]?.concept || 'None yet',
      strongestConcept: sortedByMistakes[sortedByMistakes.length - 1]?.concept || 'None yet',
      avgMistakes: analytics.totalMistakes / analytics.totalActivities || 0,
      needsReview
    };
  };

  const prepareChartData = () => {
    if (!analytics || !analytics.conceptsData) return [];
    
    return analytics.conceptsData
      .slice(0, 10)  // Top 10 concepts
      .map(concept => ({
        name: concept.concept.length > 12 ? concept.concept.substring(0, 12) + '...' : concept.concept,
        mistakes: concept.totalMistakes,
        attempts: concept.totalAttempts,
        completion: concept.completionRate
      }));
  };

  const prepareActivityTypeData = () => {
    if (!analytics || !analytics.conceptsData) return [];
    
    const activityTypes = {};
    
    analytics.conceptsData.forEach(concept => {
      concept.activities.forEach(activity => {
        if (!activityTypes[activity.type]) {
          activityTypes[activity.type] = {
            name: activity.type,
            mistakes: 0,
            attempts: 0
          };
        }
        activityTypes[activity.type].mistakes += activity.mistakes;
        activityTypes[activity.type].attempts += activity.attempts;
      });
    });

    return Object.values(activityTypes);
  };

  const prepareCompletionData = () => {
    if (!analytics) return [];
    
    const totalConcepts = analytics.conceptsData?.length || 0;
    const completed = analytics.conceptsCompleted?.length || 0;
    const inProgress = totalConcepts - completed;

    return [
      { name: 'Completed', value: completed },
      { name: 'In Progress', value: inProgress }
    ];
  };

  if (loading) {
    return (
      <div className="analytics-container">
        <div className="analytics-loading">
          <div className="spinner"></div>
          <p>Loading your analytics...</p>
        </div>
      </div>
    );
  }

  const insights = getInsights();
  const chartData = prepareChartData();
  const activityTypeData = prepareActivityTypeData();
  const completionData = prepareCompletionData();

  return (
    <div className="analytics-container">
      <header className="analytics-header">
        <h1>📊 Learning Analytics</h1>
        <p>Track your progress and identify areas for improvement</p>
      </header>

      {/* Overview Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{analytics?.conceptsCompleted?.length || 0}</h3>
            <p>Concepts Completed</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-info">
            <h3>{analytics?.totalActivities || 0}</h3>
            <p>Total Activities</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-info">
            <h3>{analytics?.totalMistakes || 0}</h3>
            <p>Total Mistakes</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">⏱️</div>
          <div className="stat-info">
            <h3>{Math.round((analytics?.totalTimeSpent || 0) / 60)}</h3>
            <p>Minutes Studied</p>
          </div>
        </div>
      </div>

      {/* Insights Section */}
      <div className="insights-section">
        <h2>🎯 Key Insights</h2>
        <div className="insights-grid">
          <div className="insight-card">
            <h4>📉 Most Challenging</h4>
            <p className="insight-value">{insights.weakestConcept}</p>
          </div>
          <div className="insight-card">
            <h4>📈 Strongest Area</h4>
            <p className="insight-value">{insights.strongestConcept}</p>
          </div>
          <div className="insight-card">
            <h4>📊 Avg Mistakes per Activity</h4>
            <p className="insight-value">{insights.avgMistakes.toFixed(1)}</p>
          </div>
        </div>

        {insights.needsReview.length > 0 && (
          <div className="needs-review">
            <h4>⚠️ Concepts Needing Review:</h4>
            <div className="review-list">
              {insights.needsReview.map((concept, idx) => (
                <span key={idx} className="review-badge">{concept}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        {/* Mistakes by Concept */}
        {chartData.length > 0 && (
          <div className="chart-card">
            <h3>Mistakes by Concept</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="mistakes" fill="#ff6b6b" name="Mistakes" />
                <Bar dataKey="attempts" fill="#4ecdc4" name="Attempts" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Completion Rate */}
        {chartData.length > 0 && (
          <div className="chart-card">
            <h3>Completion Rate by Concept</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="completion" stroke="#1dd1a1" strokeWidth={2} name="Completion %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Activity Type Performance */}
        {activityTypeData.length > 0 && (
          <div className="chart-card">
            <h3>Performance by Activity Type</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={activityTypeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Legend />
                <Bar dataKey="mistakes" fill="#feca57" name="Mistakes" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Completion Pie Chart */}
        {completionData.length > 0 && completionData[0].value + completionData[1].value > 0 && (
          <div className="chart-card">
            <h3>Overall Progress</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={completionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {completionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Completed Concepts List */}
      {analytics?.conceptsCompleted && analytics.conceptsCompleted.length > 0 && (
        <div className="completed-concepts-section">
          <h2>✅ Completed Concepts</h2>
          <div className="concepts-list">
            {analytics.conceptsCompleted.map((concept, idx) => (
              <div key={idx} className="concept-badge completed">
                <span className="check-icon">✓</span>
                {concept}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Chatbot Section */}
      <div className="ai-chatbot-section">
        <h2>🤖 AI Learning Assistant</h2>
        <div className="chatbot-container">
          <div className="chat-messages">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.type}`}>
                <div className="message-avatar">
                  {msg.type === 'ai' ? '🤖' : '👤'}
                </div>
                <div className="message-content">
                  <p>{msg.text}</p>
                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="recommendations">
                      <strong>Recommended to review:</strong>
                      {msg.recommendations.map((rec, i) => (
                        <span key={i} className="rec-badge">{rec}</span>
                      ))}
                    </div>
                  )}
                  <span className="message-time">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {aiLoading && (
              <div className="chat-message ai">
                <div className="message-avatar">🤖</div>
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          
          <div className="chat-input-container">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Ask about your performance or request study tips..."
              disabled={aiLoading}
            />
            <button onClick={sendMessage} disabled={aiLoading || !userInput.trim()}>
              {aiLoading ? '...' : 'Send'}
            </button>
          </div>

          <div className="quick-questions">
            <span>Quick questions:</span>
            <button onClick={() => setUserInput('What should I focus on?')}>What to focus on?</button>
            <button onClick={() => setUserInput('Explain my weak areas')}>My weak areas</button>
            <button onClick={() => setUserInput('Study tips for my mistakes')}>Study tips</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
