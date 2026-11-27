import React from 'react';
import { Trophy, Flame, Percent, Hash } from 'lucide-react';

export function Scoreboard({ scores, streak, winPercentage }) {
  return (
    <div className="w-full glass-card rounded-2xl p-4 md:p-6 border border-white/10 bg-slate-900/60 backdrop-blur-md shadow-xl">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Player Score */}
        <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/40 border border-white/5 relative overflow-hidden">
          <div className="text-xs uppercase tracking-wider font-semibold text-sky-400 mb-1 flex items-center space-x-1">
            <Trophy className="w-3.5 h-3.5 mr-1" />
            <span>Player Wins</span>
          </div>
          <div className="text-3xl font-black text-white font-mono">{scores.player}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Rounds won</div>
        </div>

        {/* Bot Score */}
        <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/40 border border-white/5">
          <div className="text-xs uppercase tracking-wider font-semibold text-indigo-400 mb-1">
            Bot Wins
          </div>
          <div className="text-3xl font-black text-white font-mono">{scores.bot}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Rounds won</div>
        </div>

        {/* Win Rate */}
        <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/40 border border-white/5">
          <div className="text-xs uppercase tracking-wider font-semibold text-emerald-400 mb-1 flex items-center space-x-1">
            <Percent className="w-3.5 h-3.5 mr-1" />
            <span>Win Rate</span>
          </div>
          <div className="text-3xl font-black text-white font-mono">{winPercentage}%</div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            {scores.draws} draw{scores.draws !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Streak & Total */}
        <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/40 border border-white/5">
          <div className="text-xs uppercase tracking-wider font-semibold text-amber-400 mb-1 flex items-center space-x-1">
            <Flame className="w-3.5 h-3.5 mr-1" />
            <span>Streak / Total</span>
          </div>
          <div className="text-3xl font-black text-white font-mono">
            {streak} <span className="text-slate-600 text-lg">/ {scores.rounds}</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Total rounds played</div>
        </div>
      </div>
    </div>
  );
}
