import React from 'react';

export default function MenuScreen({ onStart }) {
  return (
    <div className="screen" style={{ backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <button 
        className="button"
        onClick={onStart}
        style={{
          padding: '20px 60px',
          fontSize: '36px',
          fontWeight: 'bold',
          color: '#0a0a0a',
          backgroundColor: '#bfff00',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          boxShadow: '0 0 20px rgba(191, 255, 0, 0.6), 0 0 40px rgba(191, 255, 0, 0.4)',
          textTransform: 'uppercase',
          letterSpacing: '4px',
          fontFamily: 'monospace',
          zIndex: 2
        }}
      >
        Start Game
      </button>
    </div>
  );
}
