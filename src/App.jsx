import React from 'react';
import { CameraPreview } from './components/CameraPreview';
import { OpponentCard } from './components/OpponentCard';
import { Scoreboard } from './components/Scoreboard';
import { GameControls } from './components/GameControls';
import { useHandTracker } from './hooks/useHandTracker';
import { useGameEngine } from './hooks/useGameEngine';
import { Sparkles } from 'lucide-react';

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
    minConfidence: 0.5,
    stableFrames: 3
  });

  const {
    gameState,
    countdown,
    nextTryAutoCountdown,
    nextRoundCountdown,
    currentTry,
    triesHistory,
    currentRoundScore,
    playerGesture,
    botGesture,
    tryResult,
    roundWinner,
    publishedSummary,
    roundStats,
    streak,
    winPercentage,
    startNewRound,
    proceedToNextTry,
    resetAllStats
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
        <header className="text-center mb-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Real-Time Hand Gesture Vision</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-sky-400">
            ROCK PAPER SCISSORS
          </h1>
          <p className="text-xs sm:text-sm font-semibold tracking-widest text-sky-400/90 uppercase mt-1">
            3 TRIES PER ROUND — FINAL SCORE PUBLISHED
          </p>
        </header>

        {/* Scoreboard with 3-Try Tracker */}
        <div className="mb-6">
          <Scoreboard
            roundStats={roundStats}
            currentRoundScore={currentRoundScore}
            triesHistory={triesHistory}
            currentTry={currentTry}
            gameState={gameState}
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
              isLocking={gameState === 'try_reveal' || gameState === 'round_over'}
              lockedGesture={playerGesture}
              onStartCamera={startCamera}
            />
          </div>

          {/* Bot Arena */}
          <div className="h-full min-h-[360px]">
            <OpponentCard
              botGesture={botGesture}
              gameState={gameState === 'try_reveal' || gameState === 'round_over' ? 'reveal' : gameState}
              roundResult={tryResult}
            />
          </div>
        </div>

        {/* Game Action Controls & 3-Try Sequence State */}
        <GameControls
          gameState={gameState}
          countdown={countdown}
          nextTryAutoCountdown={nextTryAutoCountdown}
          nextRoundCountdown={nextRoundCountdown}
          currentTry={currentTry}
          tryResult={tryResult}
          roundWinner={roundWinner}
          currentRoundScore={currentRoundScore}
          publishedSummary={publishedSummary}
          cameraActive={cameraActive}
          onStartNewRound={startNewRound}
          onProceedToNextTry={proceedToNextTry}
          onResetAllStats={resetAllStats}
        />

        {/* Gesture Guide Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 flex items-center space-x-3">
            <span className="text-3xl">✊</span>
            <div>
              <div className="text-xs font-bold text-white uppercase tracking-wider">Rock</div>
              <div className="text-[11px] text-slate-400">All fingers curled in a fist. Beats Scissors.</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 flex items-center space-x-3">
            <span className="text-3xl">✋</span>
            <div>
              <div className="text-xs font-bold text-white uppercase tracking-wider">Paper</div>
              <div className="text-[11px] text-slate-400">All 5 fingers extended open. Beats Rock.</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 flex items-center space-x-3">
            <span className="text-3xl">✌️</span>
            <div>
              <div className="text-xs font-bold text-white uppercase tracking-wider">Scissors</div>
              <div className="text-[11px] text-slate-400">Index & middle extended. Beats Paper.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 w-full py-4 text-center border-t border-white/5 text-xs text-slate-500">
        <span>Hand tracking powered by Google MediaPipe Vision. Complete 3 consecutive tries per round.</span>
      </footer>
    </div>
  );
}
