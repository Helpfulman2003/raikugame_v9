const itemTemplates = [
  { type: 'gold', image: 'vang_1.png', score: 500, pullSpeed: 1, w: 147, h: 139 },
  { type: 'gold', image: 'vang_3.png', score: 250, pullSpeed: 2, w: 74, h: 70 },
  { type: 'gold', image: 'vang_4.png', score: 50, pullSpeed: 3.5, w: 42, h: 41 },
  { type: 'rock', image: 'da_1.png', score: 20, pullSpeed: 0.8, w: 77, h: 68 }, // Harder to pull
  { type: 'pig', image: 'pig.png', score: 2, pullSpeed: 3, w: 68, h: 52, moving: true }, // Correct score
  { type: 'tnt', image: 'tnt1.png', score: 0, pullSpeed: 4, w: 56, h: 65 }
];

function checkOverlap(rect1, rect2) {
  const padding = 10; // extra space between items
  return (
    rect1.x < rect2.x + rect2.w + padding &&
    rect1.x + rect1.w + padding > rect2.x &&
    rect1.y < rect2.y + rect2.h + padding &&
    rect1.y + rect1.h + padding > rect2.y
  );
}

export function generateLevel(level) {
  const items = [];
  
  // Calculate Target Score for this level
  // Level 1: 650, Level 2: 1550... Increased difficulty
  let targetScore = 0;
  for (let i = 1; i <= level; i++) {
    targetScore += 650 + (i - 1) * 300; 
  }

  // Base quantities
  let numLargeGold = 1 + Math.floor(level / 4);
  let numMediumGold = 2 + Math.floor(level / 3);
  let numSmallGold = 3 + Math.floor(level / 2);
  let numRocks = 2 + level; // Increased rocks
  let numPigs = level >= 2 ? 1 + Math.floor(level / 3) : 0;
  let numTnt = level >= 2 ? 1 + Math.floor(level / 2) : 0;

  const addItem = (template, moving = false) => {
    let attempts = 0;
    while (attempts < 50) {
      // Random position within digging area (y from 200 to 500, x from 50 to 700)
      const x = 50 + Math.random() * 650;
      const y = 200 + Math.random() * 300;
      
      const newItem = {
        id: Math.random().toString(36).substr(2, 9),
        ...template,
        x,
        y
      };

      if (moving) {
        newItem.dir = Math.random() > 0.5 ? 1 : -1;
      }

      // Check overlap
      let overlap = false;
      for (const existingItem of items) {
        if (checkOverlap(newItem, existingItem)) {
          overlap = true;
          break;
        }
      }

      if (!overlap) {
        items.push(newItem);
        break;
      }
      attempts++;
    }
  };

  for (let i = 0; i < numLargeGold; i++) addItem(itemTemplates[0]);
  for (let i = 0; i < numMediumGold; i++) addItem(itemTemplates[1]);
  for (let i = 0; i < numSmallGold; i++) addItem(itemTemplates[2]);
  for (let i = 0; i < numRocks; i++) addItem(itemTemplates[3]);
  for (let i = 0; i < numPigs; i++) addItem(itemTemplates[4], true);
  for (let i = 0; i < numTnt; i++) addItem(itemTemplates[5]);

  return {
    level,
    targetScore,
    items
  };
}
