import { useState, useEffect } from 'react'
import MenuScreen from './components/MenuScreen'
import GameWindow from './components/GameWindow'
import GameOver from './components/GameOver'
import TransitionScreen from './components/TransitionScreen'
import NeonBackground from './components/NeonBackground'
import { generateLevel } from './utils/levelGenerator'

const PRELOAD_ASSETS = [
  'gapvang_1.png', 'gapvang_3.png', 'gapvang_4.png',
  'gapda_1.png', 'gappig.png', 'moc.png',
  'so0.png', 'so1.png', 'so2.png', 'so3.png', 'so4.png', 
  'so5.png', 'so6.png', 'so7.png', 'so8.png', 'so9.png'
];

function App() {
  const [screen, setScreen] = useState('menu') // menu, transition, game, gameover
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [levelData, setLevelData] = useState(null)

  useEffect(() => {
    // Preload images to prevent flickering on live deployments
    PRELOAD_ASSETS.forEach(src => {
      const img = new Image();
      img.src = `/assets/${src}`;
    });
  }, []);

  const startGame = () => {
    setScore(0)
    setLevel(1)
    const newLevelData = generateLevel(1)
    setLevelData(newLevelData)
    setScreen('transition')
  }

  const nextLevel = (accumulatedScore) => {
    const nextLvl = level + 1;
    setLevel(nextLvl)
    setScore(accumulatedScore)
    const newLevelData = generateLevel(nextLvl)
    setLevelData(newLevelData)
    setScreen('transition')
  }

  const handleGameOver = (finalScore) => {
    setScore(finalScore)
    setScreen('gameover')
  }

  const handleTimeUp = (finalScore) => {
    if (finalScore >= levelData.targetScore) {
      nextLevel(finalScore);
    } else {
      handleGameOver(finalScore);
    }
  }

  return (
    <>
      <NeonBackground />
      <div className="game-container">
        {screen === 'menu' && <MenuScreen onStart={startGame} />}
      
      {screen === 'transition' && (
        <TransitionScreen 
          level={level} 
          targetScore={levelData.targetScore} 
          onContinue={() => setScreen('game')} 
        />
      )}
      
      {screen === 'game' && (
        <GameWindow 
          initialScore={score}
          levelData={levelData}
          onGameOver={handleGameOver} 
          onTimeUp={handleTimeUp}
        />
      )}
      
      {screen === 'gameover' && (
        <GameOver 
          score={score} 
          level={level}
          onRestart={startGame} 
        />
      )}
      </div>
    </>
  )
}

export default App
