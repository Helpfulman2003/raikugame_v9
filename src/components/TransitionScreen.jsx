import React, { useEffect, useState } from 'react';

export default function TransitionScreen({ level, targetScore, onContinue }) {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      onContinue();
    }
  }, [countdown, onContinue]);

  return (
    <div className="screen" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div style={{
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: '40px 80px',
        borderRadius: '20px',
        textAlign: 'center',
        border: '4px solid #bfff00',
        boxShadow: '0 0 20px rgba(191, 255, 0, 0.4)'
      }}>
        <h1 style={{ color: '#bfff00', fontSize: '48px', margin: '0 0 20px 0', textShadow: '0 0 10px #bfff00' }}>
          LEVEL {level}
        </h1>
        <h2 style={{ color: '#fff', fontSize: '32px', margin: '0 0 30px 0' }}>
          Target: ${targetScore}
        </h2>
        <h3 style={{ color: '#e74c3c', fontSize: '64px', margin: 0 }}>
          {countdown}
        </h3>
      </div>
    </div>
  );
}
