import React from 'react';
import { Trophy, Flame, Percent, Swords, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import { GestureIcon } from './GestureIcon';

export function Scoreboard({ roundStats, currentRoundScore, triesHistory, currentTry, gameState, streak, winPercentage }) {
  return (
    <div className="w-full flex flex-col gap-4">
      {/* 3-Try Round Progress Bar */}
      <div className="w-full glass-card rounded-2xl p-4 border border-sky-500/20 bg-slate-900/80 backdrop-blur-md shadow-xl">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-3 border-b border-white/5 pb-2.5">
          <div className="flex items-center space-x-2">
            <Swords className="w-4 h-4 text-sky-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-slate-200">
              Current Round: 3 Consecutive Tries
            </span>
          </div>

          <div className="flex items-center space-x-3 mt-2 sm:mt-0">
            <span className="text-xs font-semibold text-slate-400">Score This Round:</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 font-mono font-bold">
              Player: {currentRoundScore.player}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono font-bold">
              Bot: {currentRoundScore.bot}
            </span>
          </div>
        </div>

        {/* Tries Cards (Try 1, Try 2, Try 3) */}
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((tryNum) => {
            const recorded = triesHistory.find(t => t.tryNumber === tryNum);
            const isCurrent = gameState !== 'idle' && gameState !== 'round_over' && currentTry === tryNum;

            let statusBorder = 'border-white/5 bg-slate-950/40 text-slate-500';
            if (isCurrent) {
              statusBorder = 'border-sky-400/60 bg-sky-950/30 text-sky-300 ring-2 ring-sky-400/20';
            } else if (recorded) {
              if (recorded.result === 'win') statusBorder = 'border-emerald-500/50 bg-emerald-950/30 text-emerald-400';
              else if (recorded.result === 'lose') statusBorder = 'border-rose-500/50 bg-rose-950/30 text-rose-400';
              else statusBorder = 'border-amber-500/50 bg-amber-950/30 text-amber-400';
            }

            return (
              <div
                key={tryNum}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${statusBorder}`}
              >
                <div className="flex items-center space-x-1.5 mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Try {tryNum} of 3
                  </span>
                  {isCurrent && (
                    <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                  )}
                </div>

                {recorded ? (
                  <div className="flex flex-col items-center animate-scale-up">
                    <div className="flex items-center space-x-2 my-1">
                      <span title="Your move"><GestureIcon gesture={recorded.playerGesture} size={22} /></span>
                      <span className="text-xs text-slate-500">vs</span>
                      <span title="Bot move"><GestureIcon gesture={recorded.botGesture} size={22} /></span>
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider mt-0.5">
                      {recorded.result === 'win' && 'Player Won'}
                      {recorded.result === 'lose' && 'Bot Won'}
                      {recorded.result === 'draw' && 'Tie / Draw'}
                      {recorded.result === 'invalid' && 'No Hand'}
                    </span>
                  </div>
                ) : (
                  <div className="text-[11px] font-medium text-slate-500 py-2">
                    {isCurrent ? '⚡ In Progress' : 'Pending'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Career Match Stats */}
      <div className="w-full glass-card rounded-2xl p-4 md:p-6 border border-white/10 bg-slate-900/60 backdrop-blur-md shadow-xl">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Rounds Won */}
          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/40 border border-white/5">
            <div className="text-xs uppercase tracking-wider font-semibold text-sky-400 mb-1 flex items-center space-x-1">
              <Trophy className="w-3.5 h-3.5 mr-1" />
              <span>Rounds Won</span>
            </div>
            <div className="text-3xl font-black text-white font-mono">{roundStats.roundsWonByPlayer}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Player victories</div>
          </div>

          {/* Bot Rounds Won */}
          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/40 border border-white/5">
            <div className="text-xs uppercase tracking-wider font-semibold text-indigo-400 mb-1">
              Bot Rounds Won
            </div>
            <div className="text-3xl font-black text-white font-mono">{roundStats.roundsWonByBot}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Bot victories</div>
          </div>

          {/* Round Win Rate */}
          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/40 border border-white/5">
            <div className="text-xs uppercase tracking-wider font-semibold text-emerald-400 mb-1 flex items-center space-x-1">
              <Percent className="w-3.5 h-3.5 mr-1" />
              <span>Win Rate</span>
            </div>
            <div className="text-3xl font-black text-white font-mono">{winPercentage}%</div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              {roundStats.roundsDrawn} drawn rounds
            </div>
          </div>

          {/* Winning Streak & Total Rounds */}
          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/40 border border-white/5">
            <div className="text-xs uppercase tracking-wider font-semibold text-amber-400 mb-1 flex items-center space-x-1">
              <Flame className="w-3.5 h-3.5 mr-1" />
              <span>Streak / Total</span>
            </div>
            <div className="text-3xl font-black text-white font-mono">
              {streak} <span className="text-slate-600 text-lg">/ {roundStats.roundsPlayed}</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Total completed rounds</div>
          </div>
        </div>
      </div>
    </div>
  );
}
