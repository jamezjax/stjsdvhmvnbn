import React from 'react';
import { Play, RotateCcw, Zap, HelpCircle } from 'lucide-react';

export function GameControls({
  gameState,
  countdown,
  roundResult,
  cameraActive,
  handDetected,
  onStartRound,
  onResetScoreboard
}) {
  const isCounting = gameState === 'countdown';
  const isReveal = gameState === 'reveal';

  return (
    <div className="flex flex-col items-center justify-center my-6">
      {/* Central Countdown Overlay or Result Announcement */}
      {isCounting && (
        <div className="flex flex-col items-center justify-center animate-bounce-subtle mb-4">
          <div className="text-xs uppercase tracking-widest text-sky-400 font-bold mb-1">
            Show Hand Gesture! Locking In
          </div>
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-500 p-1 flex items-center justify-center shadow-xl shadow-sky-500/40">
            <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
              <span className="text-4xl font-black text-white font-mono animate-scale-pulse">
                {countdown}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Round Result Ribbon */}
      {isReveal && roundResult && (
        <div className="mb-4 animate-scale-up">
          {roundResult === 'win' && (
            <div className="px-6 py-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 shadow-lg shadow-emerald-500/20 text-center">
              <span className="text-2xl font-black text-emerald-400 tracking-wider">
                VICTORY! YOU WIN! 🎉
              </span>
            </div>
          )}
          {roundResult === 'lose' && (
            <div className="px-6 py-2.5 rounded-2xl bg-rose-500/20 border border-rose-500/50 shadow-lg shadow-rose-500/20 text-center">
              <span className="text-2xl font-black text-rose-400 tracking-wider">
                DEFEATED! BOT WINS!
              </span>
            </div>
          )}
          {roundResult === 'draw' && (
            <div className="px-6 py-2.5 rounded-2xl bg-amber-500/20 border border-amber-500/50 shadow-lg shadow-amber-500/20 text-center">
              <span className="text-2xl font-black text-amber-400 tracking-wider">
                IT'S A DRAW! 🤝
              </span>
            </div>
          )}
          {roundResult === 'invalid' && (
            <div className="px-6 py-2.5 rounded-2xl bg-slate-700/40 border border-slate-500/50 shadow-lg text-center">
              <span className="text-base font-bold text-slate-200">
                ⚠️ Hand not detected when countdown expired. Hold hand in front of camera!
              </span>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={onStartRound}
          disabled={isCounting}
          className={`px-8 py-3.5 rounded-xl font-bold text-base transition-all transform flex items-center space-x-2.5 shadow-xl ${
            isCounting
              ? 'opacity-50 cursor-not-allowed bg-slate-800 text-slate-400'
              : 'bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 hover:via-indigo-400 hover:to-purple-500 text-white hover:scale-105 active:scale-95 shadow-indigo-500/30'
          }`}
        >
          {isReveal ? (
            <>
              <Zap className="w-5 h-5 text-amber-300" />
              <span>PLAY NEXT ROUND</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              <span>{cameraActive ? 'START ROUND' : 'START GAME WITH CAMERA'}</span>
            </>
          )}
        </button>

        <button
          onClick={onResetScoreboard}
          title="Reset Scores"
          className="p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-white/10 transition-all active:scale-95 shadow-md flex items-center space-x-2"
        >
          <RotateCcw className="w-5 h-5" />
          <span className="text-xs font-semibold uppercase">Reset</span>
        </button>
      </div>
    </div>
  );
}
