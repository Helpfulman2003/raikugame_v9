import React, { useState, useEffect, useRef } from 'react';
import { useGameLoop } from '../useGameLoop';
// Hook constants
const HOOK_PIVOT_X = 340; // Shifted left by 60px to match dragon
const HOOK_PIVOT_Y = 120; // Shifted up by 50px to match dragon
const HOOK_WIDTH = 47;
const HOOK_HEIGHT = 42;

export default function GameWindow({ initialScore, levelData, onGameOver, onTimeUp }) {
  const [gameState, setGameState] = useState({
    time: 30, // Reduced time limit to 30s
    score: initialScore,
    items: JSON.parse(JSON.stringify(levelData.items))
  });

  const stateRef = useRef(gameState);
  
  // Update ref when state changes to use in loop
  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);

  const hookRef = useRef({
    x: HOOK_PIVOT_X - HOOK_WIDTH / 2, // Center visually
    y: HOOK_PIVOT_Y,
    angle: 0,
    angleDir: 1,
    state: 'swinging', // swinging, shooting, pulling
    speedX: 0,
    speedY: 0,
    length: 0,
    pulledItem: null,
    image: 'moc.png'
  });

  const lastTimeRef = useRef(Date.now());
  const timerRef = useRef(0);

  const checkCollision = (hookRect, itemRect) => {
    return (
      hookRect.x < itemRect.x + itemRect.w &&
      hookRect.x + hookRect.w > itemRect.x &&
      hookRect.y < itemRect.y + itemRect.h &&
      hookRect.y + hookRect.h > itemRect.y
    );
  };

  useGameLoop((deltaTime) => {
    const hook = hookRef.current;
    let newItems = [...stateRef.current.items];
    let newScore = stateRef.current.score;
    let stateChanged = false;

    // Timer logic
    timerRef.current += deltaTime;
    if (timerRef.current >= 1000) {
      timerRef.current = 0;
      const newTime = stateRef.current.time - 1;
      if (newTime <= 0) {
        onTimeUp(newScore);
        return;
      }
      setGameState(prev => ({ ...prev, time: newTime }));
    }

    // Pig movement
    newItems.forEach(item => {
      if (item.moving && !item.pulled) {
        item.x += item.dir * 0.5 * (deltaTime / 16);
        if (item.x < 100 || item.x > 700) item.dir *= -1;
        stateChanged = true;
      }
    });

    if (hook.state === 'swinging') {
      hook.angle += hook.angleDir * 1.5 * (deltaTime / 16);
      if (hook.angle >= 60) {
        hook.angleDir = -1;
        hook.angle = 60;
      } else if (hook.angle <= -60) {
        hook.angleDir = 1;
        hook.angle = -60;
      }
      stateChanged = true;
    } else if (hook.state === 'shooting') {
      const rad = (hook.angle * Math.PI) / 180;
      const speed = 10 * (deltaTime / 16);
      hook.length += speed;
      hook.x = HOOK_PIVOT_X - Math.sin(rad) * hook.length - HOOK_WIDTH / 2;
      hook.y = HOOK_PIVOT_Y + Math.cos(rad) * hook.length;
      stateChanged = true;

      // Check bounds
      if (hook.y >= 600 || hook.x < 0 || hook.x > 800) {
        hook.state = 'pulling';
      }

      // Check collisions
      const hookRect = { x: hook.x, y: hook.y, w: HOOK_WIDTH, h: HOOK_HEIGHT };
      for (let i = 0; i < newItems.length; i++) {
        const item = newItems[i];
        if (!item.pulled) {
          const itemRect = { x: item.x, y: item.y, w: item.w, h: item.h };
          if (checkCollision(hookRect, itemRect)) {
            if (item.type === 'tnt') {
              // TNT Explosion!
              const explosionRadius = 150;
              
              // Remove items within radius, including the TNT itself
              newItems = newItems.filter(i => {
                const dist = Math.hypot(
                  (i.x + i.w/2) - (item.x + item.w/2), 
                  (i.y + i.h/2) - (item.y + item.h/2)
                );
                return dist > explosionRadius;
              });
              
              // Retract hook immediately without item
              hook.state = 'pulling';
              hook.pulledItem = null;
              hook.image = 'moc.png';
              
            } else {
              hook.state = 'pulling';
              item.pulled = true;
              hook.pulledItem = item;
              
              // update hook image based on item
              if (item.type === 'gold') {
                if (item.score === 500) hook.image = 'gapvang_1.png';
                else if (item.pullSpeed === 2) hook.image = 'gapvang_3.png';
                else hook.image = 'gapvang_4.png';
              } else if (item.type === 'rock') {
                hook.image = 'gapda_1.png';
              } else if (item.type === 'pig') {
                hook.image = 'gappig.png';
              }
              
              // Remove the item immediately since it's now drawn as part of the hook
              newItems = newItems.filter(i => i.id !== item.id);
            }
            break;
          }
        }
      }
    } else if (hook.state === 'pulling') {
      const rad = (hook.angle * Math.PI) / 180;
      let speed = 8;
      if (hook.pulledItem) {
        speed = hook.pulledItem.pullSpeed * 2;
      }
      speed *= (deltaTime / 16);
      
      hook.length -= speed;
      if (hook.length <= 0) {
        hook.length = 0;
        hook.state = 'swinging';
        hook.image = 'moc.png';
        
        if (hook.pulledItem) {
          newScore += hook.pulledItem.score;
          hook.pulledItem = null;
        }
      } else {
        hook.x = HOOK_PIVOT_X - Math.sin(rad) * hook.length - HOOK_WIDTH / 2;
        hook.y = HOOK_PIVOT_Y + Math.cos(rad) * hook.length;
      }
      stateChanged = true;
    }

    if (stateChanged) {
      // End game if no items left except TNT
      const remainingCollectibles = newItems.filter(i => i.type !== 'tnt');
      if (remainingCollectibles.length === 0 && hook.state === 'swinging') {
        onTimeUp(newScore);
        return;
      }

      setGameState(prev => ({
        ...prev,
        score: newScore,
        items: newItems,
        _forceRender: Date.now() // Force a render to update hook positions
      }));
    }
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.code === 'Space' || e.code === 'ArrowDown') && hookRef.current.state === 'swinging') {
        hookRef.current.state = 'shooting';
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleClick = () => {
    if (hookRef.current.state === 'swinging') {
      hookRef.current.state = 'shooting';
    }
  };

  const { items, score, time } = gameState;
  const hook = hookRef.current;

  // Render score and time using the custom images
  const scoreDigits = score.toString().split('');
  const timeDigits = time.toString().split('');

  return (
    <div className="screen" onClick={handleClick}>
      {/* <img src="/assets/bg2.png" alt="bg2" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }} /> Removed for global neon background */}
      <img src="/assets/bg.png" alt="bg" style={{ position: 'absolute', top: 150, left: 0, width: '100%', height: '450px', zIndex: 2, opacity: 0.2 }} />
      
      <img src="/assets/player.png" alt="player" style={{ position: 'absolute', top: -30, left: 300, width: '200px', height: '200px', zIndex: 3 }} />

      {/* UI layer */}
      <div style={{ position: 'absolute', top: 10, left: 20, zIndex: 10, fontFamily: 'monospace' }}>
        <h2 style={{ color: '#fff', margin: 0, fontSize: '24px', textShadow: '2px 2px 4px #000' }}>LEVEL {levelData.level}</h2>
        <h3 style={{ color: '#bfff00', margin: 0, fontSize: '20px', textShadow: '0 0 5px #bfff00', marginBottom: '10px' }}>Target: ${levelData.targetScore}</h3>
      </div>
      
      <div className="score-display" style={{ position: 'absolute', left: 20, top: 80, zIndex: 10 }}>
        {scoreDigits.map((digit, index) => (
          <img key={`score-${index}`} src={`/assets/so${digit}.png`} alt={digit} className="score-digit" style={{ marginLeft: index === 0 ? 0 : -5 }} />
        ))}
      </div>
      <div className="time-display" style={{ zIndex: 10 }}>
        {timeDigits.length === 1 && <img src={`/assets/so0.png`} alt="0" className="time-digit" />}
        {timeDigits.map((digit, index) => (
          <img key={`time-${index}`} src={`/assets/so${digit}.png`} alt={digit} className="time-digit" />
        ))}
      </div>

      {/* Game layer */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 4 }}>
        {/* Draw hook visually */}
        <div style={{
          position: 'absolute',
          left: HOOK_PIVOT_X, // 385
          top: HOOK_PIVOT_Y, // 134
          transform: `rotate(${hook.angle}deg)`, // Fixed rotation direction to match math
          transformOrigin: '0px 0px',
        }}>
          {/* Draw hook rope */}
          <div style={{
            position: 'absolute',
            left: -1, 
            top: 0,
            width: '2px',
            height: `${hook.length}px`,
            backgroundColor: '#222'
          }} />
          
          {/* Draw hook/item image */}
          <img 
            src={`/assets/${hook.image}`} 
            alt="hook" 
            style={{ 
              position: 'absolute',
              left: 0,
              transform: 'translateX(-50%)', // Centered relative to the rope
              top: hook.length, 
              pointerEvents: 'none' 
            }} 
          />
        </div>

        {/* Draw items */}
        {items.map(item => (
          <img 
            key={item.id}
            src={`/assets/${item.image}`}
            alt={item.type}
            style={{
              position: 'absolute',
              left: item.x,
              top: item.y,
              width: item.w,
              height: item.h,
              pointerEvents: 'none'
            }}
          />
        ))}
      </div>
    </div>
  );
}
