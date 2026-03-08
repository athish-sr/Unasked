import React, { useState, useEffect } from 'react';
import './GameSelector.css';

function SkipActivityButton({ activityType, concept, onSkip, userId = 'default_user' }) {
  const [canSkip, setCanSkip] = useState(false);
  const [balance, setBalance] = useState(0);
  const [cost, setCost] = useState(50);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkSkipAvailability();
  }, [activityType]);

  const checkSkipAvailability = async () => {
    try {
      // Get balance
      const balanceResponse = await fetch(`http://localhost:5001/api/coins/balance?userId=${userId}`);
      const balanceData = await balanceResponse.json();
      
      // Get costs
      const costsResponse = await fetch('http://localhost:5001/api/coins/skip-costs');
      const costsData = await costsResponse.json();
      
      if (balanceData.success && costsData.success) {
        const activityCost = costsData.costs[activityType] || 50;
        setBalance(balanceData.balance);
        setCost(activityCost);
        setCanSkip(balanceData.balance >= activityCost);
      }
    } catch (error) {
      console.error('Error checking skip availability:', error);
    }
  };

  const handleSkip = async () => {
    if (!canSkip || loading) return;
    
    const confirmSkip = window.confirm(
      `Skip this activity for ${cost} coins?\n\nYour balance: ${balance} coins\nAfter skip: ${balance - cost} coins`
    );
    
    if (!confirmSkip) return;
    
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/api/coins/spend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          activityType,
          concept
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert(`✅ Activity skipped! You spent ${cost} coins.\nNew balance: ${data.balance} coins`);
        onSkip(activityType);
      } else {
        alert(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error skipping activity:', error);
      alert('Failed to skip activity. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
className="skip-activity-btn"
      onClick={handleSkip}
      disabled={!canSkip || loading}
      title={!canSkip ? `Need ${cost - balance} more coins` : `Skip for ${cost} coins`}
    >
      {loading ? '⏳' : '⏭️'} Skip ({cost} 🪙)
    </button>
  );
}

export default SkipActivityButton;
