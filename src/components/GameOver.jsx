import React from 'react';

export default function GameOver({ score, level, onRestart }) {
  return (
    <div className="screen" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div style={{
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: '30px 60px',
        borderRadius: '15px',
        textAlign: 'center',
        border: '2px solid #bfff00',
        boxShadow: '0 0 15px rgba(191, 255, 0, 0.3)',
        marginBottom: '40px'
      }}>
        <h2 style={{ color: '#fff', fontSize: '32px', margin: '0 0 10px 0' }}>
          Reached Level {level}
        </h2>
        <h1 style={{ color: '#bfff00', fontSize: '48px', textShadow: '0 0 10px #bfff00', margin: 0 }}>
          Final Score: {score}
        </h1>
      </div>
      <button 
        className="button"
        onClick={onRestart}
        style={{
          padding: '15px 40px',
          fontSize: '28px',
          fontWeight: 'bold',
          color: '#0a0a0a',
          backgroundColor: '#bfff00',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          boxShadow: '0 0 15px rgba(191, 255, 0, 0.6), 0 0 30px rgba(191, 255, 0, 0.4)',
          textTransform: 'uppercase',
          letterSpacing: '3px',
          fontFamily: 'monospace'
        }}
      >
        Play Again
      </button>
    </div>
  );
}
