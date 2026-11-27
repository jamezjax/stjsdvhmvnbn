import React from 'react';
import { Play, RotateCcw, Zap, Trophy, ShieldAlert, Award } from 'lucide-react';

export function GameControls({
  gameState,
  countdown,
  currentTry,
  tryResult,
  roundWinner,
  currentRoundScore,
  cameraActive,
  onStartNewRound,
  onResetAllStats
}) {
  const isCounting = gameState === 'countdown';
  const isTryReveal = gameState === 'try_reveal';
  const isRoundOver = gameState === 'round_over';

  return (
    <div className="flex flex-col items-center justify-center my-6 w-full max-w-xl">
      {/* Active Countdown Timer */}
      {isCounting && (
        <div className="flex flex-col items-center justify-center animate-bounce-subtle mb-4">
          <div className="text-xs uppercase tracking-widest text-sky-400 font-bold mb-1">
            TRY {currentTry} OF 3 — SHOW HAND NOW!
          </div>
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-500 p-1 flex items-center justify-center shadow-xl shadow-sky-500/40">
            <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
              <span className="text-4xl font-black text-white font-mono animate-scale-pulse">
                {countdown}
              </span>
            </div>
          </div>
          <span className="text-xs text-slate-400 mt-2">Locking gesture at 0...</span>
        </div>
      )}

      {/* Brief Try Result between consecutive tries */}
      {isTryReveal && tryResult && (
        <div className="mb-4 animate-scale-up text-center">
          <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">
            Try {currentTry} Result:
          </div>
          {tryResult === 'win' && (
            <div className="px-5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-bold text-lg">
              ✨ Point to Player! (Moving to next try...)
            </div>
          )}
          {tryResult === 'lose' && (
            <div className="px-5 py-2 rounded-xl bg-rose-500/20 border border-rose-500/50 text-rose-300 font-bold text-lg">
              🤖 Point to Cyber Bot! (Moving to next try...)
            </div>
          )}
          {tryResult === 'draw' && (
            <div className="px-5 py-2 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 font-bold text-lg">
              🤝 Try is a Draw! (Moving to next try...)
            </div>
          )}
          {tryResult === 'invalid' && (
            <div className="px-5 py-2 rounded-xl bg-slate-800/80 border border-slate-600 text-slate-300 font-semibold text-sm">
              ⚠️ Hand not detected. Hold hand clearly in frame!
            </div>
          )}
        </div>
      )}

      {/* Final Round Winner Announcement (After 3 Tries) */}
      {isRoundOver && (
        <div className="mb-6 animate-scale-up w-full text-center">
          {roundWinner === 'player' && (
            <div className="p-5 rounded-2xl bg-gradient-to-b from-emerald-950/60 to-emerald-900/40 border-2 border-emerald-400/60 shadow-2xl shadow-emerald-500/30 flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
                <Trophy className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black text-white tracking-wider mb-1">
                YOU WON THE ROUND! 🎉
              </h3>
              <p className="text-emerald-300 font-mono font-bold text-sm">
                Final Score: Player {currentRoundScore.player} — {currentRoundScore.bot} Bot
              </p>
            </div>
          )}

          {roundWinner === 'bot' && (
            <div className="p-5 rounded-2xl bg-gradient-to-b from-rose-950/60 to-rose-900/40 border-2 border-rose-400/60 shadow-2xl shadow-rose-500/30 flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mb-2">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black text-white tracking-wider mb-1">
                CYBER BOT WON THE ROUND!
              </h3>
              <p className="text-rose-300 font-mono font-bold text-sm">
                Final Score: Bot {currentRoundScore.bot} — {currentRoundScore.player} Player
              </p>
            </div>
          )}

          {roundWinner === 'draw' && (
            <div className="p-5 rounded-2xl bg-gradient-to-b from-amber-950/60 to-amber-900/40 border-2 border-amber-400/60 shadow-2xl shadow-amber-500/30 flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mb-2">
                <Award className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black text-white tracking-wider mb-1">
                ROUND ENDED IN A DRAW! 🤝
              </h3>
              <p className="text-amber-300 font-mono font-bold text-sm">
                Final Score: {currentRoundScore.player} — {currentRoundScore.bot}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={onStartNewRound}
          disabled={isCounting || isTryReveal}
          className={`px-8 py-3.5 rounded-xl font-bold text-base transition-all transform flex items-center space-x-2.5 shadow-xl ${
            isCounting || isTryReveal
              ? 'opacity-50 cursor-not-allowed bg-slate-800 text-slate-400'
              : 'bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 hover:via-indigo-400 hover:to-purple-500 text-white hover:scale-105 active:scale-95 shadow-indigo-500/30'
          }`}
        >
          {isRoundOver ? (
            <>
              <Zap className="w-5 h-5 text-amber-300" />
              <span>PLAY NEXT ROUND (3 TRIES)</span>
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
    </div>
  );
}
