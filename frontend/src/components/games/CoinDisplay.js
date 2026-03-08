import React, { useState, useEffect } from 'react';
import './GameSelector.css';

function CoinDisplay({ userId = 'default_user', refresh = 0 }) {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBalance();
  }, [userId, refresh]);

  const fetchBalance = async () => {
    try {
      const response = await fetch(`http://localhost:5001/api/coins/balance?userId=${userId}`);
      const data = await response.json();
      if (data.success) {
        setBalance(data.balance);
      }
    } catch (error) {
      console.error('Error fetching coin balance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="coin-display">🪙 Loading...</div>;
  }

  return (
    <div className="coin-display">
      <span className="coin-icon">🪙</span>
      <span>{balance} Coins</span>
    </div>
  );
}

export default CoinDisplay;
