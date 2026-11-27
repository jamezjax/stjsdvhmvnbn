import { classifyHandGesture, GESTURES, getJointAngle } from './gestureClassifier.js';

// Mock landmarks generator
function createLandmarks(fingerExtensions = {}) {
  // base palm
  const landmarks = Array(21).fill(null).map((_, i) => ({ x: 0.5, y: 0.5, z: 0 }));
  landmarks[0] = { x: 0.5, y: 0.9, z: 0 }; // Wrist at bottom

  // MCPs
  landmarks[2] = { x: 0.35, y: 0.7, z: 0 }; // Thumb MCP
  landmarks[3] = { x: 0.3, y: 0.65, z: 0 }; // Thumb IP
  landmarks[4] = fingerExtensions.thumb ? { x: 0.15, y: 0.55, z: 0 } : { x: 0.38, y: 0.68, z: 0 }; // Thumb Tip

  const fingerDefs = [
    { mcp: 5, pip: 6, dip: 7, tip: 8, name: 'index', x: 0.4 },
    { mcp: 9, pip: 10, dip: 11, tip: 12, name: 'middle', x: 0.5 },
    { mcp: 13, pip: 14, dip: 15, tip: 16, name: 'ring', x: 0.6 },
    { mcp: 17, pip: 18, dip: 19, tip: 20, name: 'pinky', x: 0.7 }
  ];

  fingerDefs.forEach(f => {
    landmarks[f.mcp] = { x: f.x, y: 0.6, z: 0 };
    landmarks[f.pip] = { x: f.x, y: 0.5, z: 0 };
    landmarks[f.dip] = { x: f.x, y: 0.4, z: 0 };

    if (fingerExtensions[f.name]) {
      // Extended straight up
      landmarks[f.tip] = { x: f.x, y: 0.25, z: 0 };
    } else {
      // Folded down near MCP / palm
      landmarks[f.pip] = { x: f.x, y: 0.55, z: 0 };
      landmarks[f.dip] = { x: f.x, y: 0.65, z: 0 };
      landmarks[f.tip] = { x: f.x, y: 0.7, z: 0 };
    }
  });

  return landmarks;
}

// Quick validation runs
console.log('--- Testing Gesture Classifier Logic ---');

const rockLandmarks = createLandmarks({ thumb: false, index: false, middle: false, ring: false, pinky: false });
const rockResult = classifyHandGesture(rockLandmarks);
console.log('Rock Test Result:', rockResult.gesture, 'Confidence:', rockResult.confidence);

const paperLandmarks = createLandmarks({ thumb: true, index: true, middle: true, ring: true, pinky: true });
const paperResult = classifyHandGesture(paperLandmarks);
console.log('Paper Test Result:', paperResult.gesture, 'Confidence:', paperResult.confidence);

const scissorsLandmarks = createLandmarks({ thumb: false, index: true, middle: true, ring: false, pinky: false });
const scissorsResult = classifyHandGesture(scissorsLandmarks);
console.log('Scissors Test Result:', scissorsResult.gesture, 'Confidence:', scissorsResult.confidence);

if (rockResult.gesture === GESTURES.ROCK && paperResult.gesture === GESTURES.PAPER && scissorsResult.gesture === GESTURES.SCISSORS) {
  console.log('>>> All 3 Core Hand Gestures Successfully Verified! <<<');
} else {
  console.error('Mismatch detected in gesture classification unit check.');
}
