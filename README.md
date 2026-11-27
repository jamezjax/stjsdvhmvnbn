# ✊✋✌️ Rock Paper Scissors — Real-Time Hand Gesture Web Game

An interactive, modern Rock Paper Scissors web application built with **React.js** and **Google MediaPipe Hands**, allowing players to control the game purely through real-time hand gestures recognized via their device webcam without clicking buttons.

---

## 🌟 Key Features

1. **Vision-Powered Hand Recognition**:
   - Detects all 21 3D hand landmarks in real time with MediaPipe Hands.
   - Natural mirrored webcam preview.
   - Live skeleton joint overlay highlighting hand posture and finger landmarks.

2. **Accurate Multi-Frame Gesture Classification**:
   - **Rock (✊)**: All fingers curled tightly into a fist.
   - **Paper (✋)**: All five fingers extended flat.
   - **Scissors (✌️)**: Index and middle fingers extended with ring and pinky curled.
   - Joint angle calculations, palm distance normalization, and scale-invariance.
   - **Temporal smoothing buffer (GestureStabilizer)**: Requires stable matching frames before confirmation, preventing frame flicker, erroneous gestures, or partial finger twitches from declaring a premature move.
   - Live confidence score bar and repositioning prompts when hand detection is lost or uncertain.

3. **Autonomous Cyber Bot Opponent & Fair Game Engine**:
   - 3-second countdown timer with animated pulse indicator.
   - Synchronous locking and simultaneous move reveal.
   - Automatic win/loss/draw determination.
   - Confetti particle effects for player victories.

4. **Modern Glassmorphic Gaming UI**:
   - Deep dark cyberpunk aesthetic (`#020617`) with cyan, purple, and indigo ambient glow.
   - Scoreboard tracking **Player Wins**, **Bot Wins**, **Win Rate %**, **Consecutive Streak**, and **Total Rounds**.
   - Clean modular architecture separating camera streams, MediaPipe tracking, gesture stabilization, and game state.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ or v20+)
- npm or pnpm
- A device equipped with a webcam and modern web browser (Chrome, Edge, Firefox, Safari)

### Installation

1. Clone or navigate to the project directory:
   ```bash
   cd rock
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open the displayed local URL in your browser (e.g. `http://localhost:5173`).
5. Allow camera access when prompted and hold your hand inside the frame!

---

## 🏗️ Project Architecture

```
rock/
├── public/
│   └── mediapipe/
│       └── hands/              # MediaPipe WASM and model binaries
├── src/
│   ├── components/
│   │   ├── CameraPreview.jsx   # Mirrored video, landmark canvas, confidence HUD
│   │   ├── OpponentCard.jsx    # Bot opponent stage and move reveal
│   │   ├── GameControls.jsx    # Countdown ring, Play Again button, Result banner
│   │   ├── Scoreboard.jsx      # Metrics (Wins, Losses, Win %, Streaks)
│   │   └── GestureIcon.jsx     # Gesture symbols & titles
│   ├── hooks/
│   │   ├── useHandTracker.js   # MediaPipe loop, requestAnimationFrame, camera stream lifecycle
│   │   └── useGameEngine.js    # Countdown management, RNG bot pick, score tracking
│   ├── utils/
│   │   ├── gestureClassifier.js# Landmark joint angles, finger curls & temporal stabilizer
│   │   ├── handDrawer.js       # Canvas skeleton & glowing landmark point renderer
│   │   └── testClassifier.js   # Unit validation script
│   ├── App.jsx                 # Master page layout
│   ├── index.css               # Design tokens, keyframe animations & responsive layout
│   └── main.jsx
├── package.json
└── vite.config.js
```

---

## 🎮 How to Play

1. Click **"Enable Camera & Play"** or **"Start Round"**.
2. Allow webcam permission in your browser.
3. When the 3-second countdown starts:
   - Make your move (**Rock**, **Paper**, or **Scissors**) in front of the camera.
4. When the countdown hits zero, your gesture is frozen and compared with the Cyber Bot.
5. The scoreboard updates in real time with celebratory effects on wins!
