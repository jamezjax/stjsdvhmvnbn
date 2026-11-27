import React from 'react';
import { Play, RotateCcw, Zap, Trophy, ShieldAlert, Award, Hand, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import { GestureIcon } from './GestureIcon';

export function GameControls({
  gameState,
  countdown,
  nextTryAutoCountdown,
  nextRoundCountdown,
  currentTry,
  tryResult,
  roundWinner,
  currentRoundScore,
  publishedSummary,
  cameraActive,
  onStartNewRound,
  onProceedToNextTry,
  onResetAllStats
}) {
  const isPlaying = gameState === 'playing';
  const isTryReveal = gameState === 'try_reveal';
  const isRoundOver = gameState === 'round_over';

  return (
    <div className="flex flex-col items-center justify-center my-6 w-full max-w-2xl">
      {/* 1. Direct 3-Second Try Countdown */}
      {isPlaying && (
        <div className="flex flex-col items-center justify-center animate-bounce-subtle mb-4">
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-500/40 text-sky-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Hand className="w-3.5 h-3.5" />
            <span>TRY {currentTry} OF 3 — SHOW HAND!</span>
          </div>

          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-500 p-1 flex items-center justify-center shadow-xl shadow-sky-500/40">
            <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
              <span className="text-4xl font-black text-white font-mono animate-scale-pulse">
                {countdown}
              </span>
            </div>
          </div>
          <span className="text-xs text-slate-400 mt-2">Capturing gesture in {countdown}s...</span>
        </div>
      )}

      {/* 2. Try Result Card with explicit NEXT TRY Button Option */}
      {isTryReveal && tryResult && (
        <div className="mb-5 animate-scale-up text-center w-full max-w-md p-4 rounded-2xl glass-card border border-white/10 bg-slate-900/80 shadow-xl">
          <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2">
            Try {currentTry} of 3 Result:
          </div>

          {tryResult === 'win' && (
            <div className="px-5 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-bold text-lg mb-3">
              ✨ You Won Try {currentTry}!
            </div>
          )}
          {tryResult === 'lose' && (
            <div className="px-5 py-2.5 rounded-xl bg-rose-500/20 border border-rose-500/50 text-rose-300 font-bold text-lg mb-3">
              🤖 Bot Won Try {currentTry}
            </div>
          )}
          {tryResult === 'draw' && (
            <div className="px-5 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 font-bold text-lg mb-3">
              🤝 Try {currentTry} is a Draw!
            </div>
          )}
          {tryResult === 'invalid' && (
            <div className="px-5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-600 text-slate-300 font-semibold text-sm mb-3">
              ⚠️ Hand not detected in frame!
            </div>
          )}

          {/* Prominent Next Try Button Option */}
          <button
            onClick={onProceedToNextTry}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 hover:to-purple-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-indigo-500/30 flex items-center justify-center space-x-2 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>START NEXT TRY ({currentTry + 1} OF 3)</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-xs bg-black/30 px-2 py-0.5 rounded-full font-mono">
              Auto in {nextTryAutoCountdown}s
            </span>
          </button>
        </div>
      )}

      {/* 3. Final Published Result (Published after all 3 tries finish) */}
      {isRoundOver && publishedSummary && (
        <div className="mb-6 animate-scale-up w-full text-center">
          <div className="p-5 rounded-2xl glass-card border-2 border-sky-400/50 shadow-2xl bg-slate-900/90 backdrop-blur-lg flex flex-col items-center">
            {/* Header Badge */}
            <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-bold uppercase tracking-wider mb-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>ALL 3 TRIES FINISHED — OFFICIAL FINAL RESULT</span>
            </div>

            {/* Winner Announcement */}
            {publishedSummary.winner === 'player' && (
              <div className="flex flex-col items-center my-2">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-1">
                  <Trophy className="w-7 h-7" />
                </div>
                <h3 className="text-3xl font-black text-emerald-400 tracking-wider">
                  YOU WON THE ROUND! 🎉
                </h3>
              </div>
            )}

            {publishedSummary.winner === 'bot' && (
              <div className="flex flex-col items-center my-2">
                <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mb-1">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <h3 className="text-3xl font-black text-rose-400 tracking-wider">
                  CYBER BOT WON THE ROUND!
                </h3>
              </div>
            )}

            {publishedSummary.winner === 'draw' && (
              <div className="flex flex-col items-center my-2">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mb-1">
                  <Award className="w-7 h-7" />
                </div>
                <h3 className="text-3xl font-black text-amber-300 tracking-wider">
                  ROUND ENDED IN A DRAW! 🤝
                </h3>
              </div>
            )}

            {/* Final Score Pill */}
            <div className="px-6 py-1.5 rounded-full bg-slate-950 border border-white/10 text-base font-mono font-bold text-white mb-4">
              Final Score: <span className="text-sky-400">Player {publishedSummary.playerWins}</span> — <span className="text-indigo-400">{publishedSummary.botWins} Bot</span> ({publishedSummary.draws} draw{publishedSummary.draws !== 1 ? 's' : ''})
            </div>

            {/* Complete 3-Try Breakdown */}
            <div className="w-full grid grid-cols-3 gap-3 mb-4">
              {publishedSummary.tries.map((t) => (
                <div
                  key={t.tryNumber}
                  className={`p-2.5 rounded-xl border flex flex-col items-center ${
                    t.result === 'win'
                      ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300'
                      : t.result === 'lose'
                      ? 'border-rose-500/50 bg-rose-950/40 text-rose-300'
                      : 'border-amber-500/50 bg-amber-950/40 text-amber-300'
                  }`}
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider mb-1">
                    Try {t.tryNumber}
                  </span>
                  <div className="flex items-center space-x-1.5 my-1">
                    <GestureIcon gesture={t.playerGesture} size={20} />
                    <span className="text-[10px] text-slate-400">vs</span>
                    <GestureIcon gesture={t.botGesture} size={20} />
                  </div>
                  <span className="text-[10px] font-black uppercase">
                    {t.result === 'win' && 'You Won'}
                    {t.result === 'lose' && 'Bot Won'}
                    {t.result === 'draw' && 'Draw'}
                    {t.result === 'invalid' && 'No Move'}
                  </span>
                </div>
              ))}
            </div>

            {/* Next Round Timer Notice */}
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-950/80 border border-white/5 text-xs text-slate-300">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>Next 3-try round starting in <strong className="text-white font-mono">{nextRoundCountdown}s</strong></span>
            </div>
          </div>
        </div>
      )}

      {/* Main Buttons Bar */}
      {!isTryReveal && (
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={onStartNewRound}
            disabled={isPlaying}
            className={`px-8 py-3.5 rounded-xl font-bold text-base transition-all transform flex items-center space-x-2.5 shadow-xl ${
              isPlaying
                ? 'opacity-50 cursor-not-allowed bg-slate-800 text-slate-400'
                : 'bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 hover:via-indigo-400 hover:to-purple-500 text-white hover:scale-105 active:scale-95 shadow-indigo-500/30'
            }`}
          >
            {isRoundOver ? (
              <>
                <Zap className="w-5 h-5 text-amber-300" />
                <span>START NEXT ROUND NOW</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>{cameraActive ? 'START 3-TRY ROUND' : 'START GAME WITH CAMERA'}</span>
              </>
            )}
          </button>

          <button
            onClick={onResetAllStats}
            title="Reset Scores"
            className="p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-white/10 transition-all active:scale-95 shadow-md flex items-center space-x-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase">Reset</span>
          </button>
        </div>
      )}
    </div>
  );
}
