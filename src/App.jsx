import React from 'react';
import { CameraPreview } from './components/CameraPreview';
import { OpponentCard } from './components/OpponentCard';
import { Scoreboard } from './components/Scoreboard';
import { GameControls } from './components/GameControls';
import { useHandTracker } from './hooks/useHandTracker';
import { useGameEngine } from './hooks/useGameEngine';
import { Hand, Sparkles, HelpCircle } from 'lucide-react';
import { GESTURES } from './utils/gestureClassifier';

export default function App() {
  const {
    videoRef,
    canvasRef,
    isLoading,
    cameraActive,
    cameraError,
    handDetected,
    gestureData,
    latestGestureRef,
    startCamera,
    stopCamera
  } = useHandTracker({
    minConfidence: 0.65,
    stableFrames: 4
  });

  const {
    gameState,
    countdown,
    playerGesture,
    botGesture,
    roundResult,
    scores,
    streak,
    winPercentage,
    startRound,
    resetScoreboard
  } = useGameEngine({
    latestGestureRef,
    cameraActive,
    startCamera
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-between selection:bg-sky-500 selection:text-white">
      {/* Background radial gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-sky-600/15 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-indigo-600/15 blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 rounded-full bg-purple-600/15 blur-[140px]" />
      </div>

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-6xl px-4 py-8 flex flex-col flex-1">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Computer Vision Engine</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-sky-400">
            ROCK PAPER SCISSORS
          </h1>
          <p className="text-sm sm:text-base font-semibold tracking-widest text-sky-400/90 uppercase mt-2">
            PLAY WITH YOUR HANDS
          </p>
        </header>

        {/* Scoreboard */}
        <div className="mb-6">
          <Scoreboard
            scores={scores}
            streak={streak}
            winPercentage={winPercentage}
          />
        </div>

        {/* Dual Arena: Player Webcam (Left) & Cyber Bot (Right) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-[380px]">
          {/* Player Arena */}
          <div className="h-full min-h-[360px]">
            <CameraPreview
              videoRef={videoRef}
              canvasRef={canvasRef}
              cameraActive={cameraActive}
              cameraError={cameraError}
              isLoading={isLoading}
              handDetected={handDetected}
              gestureData={gestureData}
              isLocking={gameState === 'locking' || gameState === 'reveal'}
              lockedGesture={playerGesture}
              onStartCamera={startCamera}
            />
          </div>

          {/* Bot Arena */}
          <div className="h-full min-h-[360px]">
            <OpponentCard
              botGesture={botGesture}
              gameState={gameState}
              roundResult={roundResult}
            />
          </div>
        </div>

        {/* Game Action Controls & Countdown */}
        <GameControls
          gameState={gameState}
          countdown={countdown}
          roundResult={roundResult}
          cameraActive={cameraActive}
          handDetected={handDetected}
          onStartRound={startRound}
          onResetScoreboard={resetScoreboard}
        />

        {/* Gesture Guide Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 flex items-center space-x-3">
            <span className="text-3xl">✊</span>
            <div>
              <div className="text-xs font-bold text-white uppercase tracking-wider">Rock</div>
              <div className="text-[11px] text-slate-400">All fingers folded into a fist. Beats Scissors.</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 flex items-center space-x-3">
            <span className="text-3xl">✋</span>
            <div>
              <div className="text-xs font-bold text-white uppercase tracking-wider">Paper</div>
              <div className="text-[11px] text-slate-400">All 5 fingers extended flat. Beats Rock.</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 flex items-center space-x-3">
            <span className="text-3xl">✌️</span>
            <div>
              <div className="text-xs font-bold text-white uppercase tracking-wider">Scissors</div>
              <div className="text-[11px] text-slate-400">Index & middle extended, others folded. Beats Paper.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 w-full py-4 text-center border-t border-white/5 text-xs text-slate-500">
        <span>Hand tracking powered by Google MediaPipe Vision. Zero button clicks required.</span>
      </footer>
    </div>
  );
}
