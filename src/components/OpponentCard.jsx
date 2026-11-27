import React from 'react';
import { Bot, Cpu, Sparkles } from 'lucide-react';
import { GestureIcon, getGestureDisplayName } from './GestureIcon';

export function OpponentCard({ botGesture, gameState, roundResult }) {
  const isRevealed = gameState === 'reveal' && botGesture;
  const isCounting = gameState === 'countdown';

  return (
    <div className="relative flex flex-col w-full h-full rounded-2xl overflow-hidden glass-card border border-white/10 shadow-2xl bg-slate-900/60 backdrop-blur-md">
      {/* Top Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950/40 border-b border-white/5 z-20">
        <div className="flex items-center space-x-2">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
          <span className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
            Cyber Bot Opponent
          </span>
        </div>
        <div className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium">
          <Cpu className="w-3 h-3" />
          <span>AI Neural Mode</span>
        </div>
      </div>

      {/* Main Bot Stage */}
      <div className="relative flex-1 w-full min-h-[300px] flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-950/50 to-indigo-950/20 overflow-hidden">
        {/* Subtle grid background effect */}
        <div className="absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

        {/* Ambient halo glow */}
        <div className="absolute w-56 h-56 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none" />

        {isRevealed ? (
          <div className="z-10 flex flex-col items-center animate-scale-up">
            <div className="relative mb-4">
              <div className="w-32 h-32 rounded-3xl bg-indigo-950/60 border-2 border-indigo-500/40 flex items-center justify-center shadow-xl shadow-indigo-500/20">
                <GestureIcon gesture={botGesture} size={72} />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center border-2 border-slate-950 shadow-md">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
            </div>
            <div className="text-xs uppercase tracking-widest text-indigo-300 font-semibold mb-1">
              Bot Selected
            </div>
            <div className="text-2xl font-black text-white tracking-wider">
              {getGestureDisplayName(botGesture)}
            </div>
          </div>
        ) : isCounting ? (
          <div className="z-10 flex flex-col items-center justify-center text-center">
            <div className="w-28 h-28 rounded-3xl bg-slate-800/40 border border-white/10 flex items-center justify-center mb-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent animate-shimmer" />
              <Bot className="w-14 h-14 text-indigo-400/80 animate-pulse" />
            </div>
            <p className="text-sm font-semibold text-slate-300 tracking-wide uppercase">
              Computing Counter Move...
            </p>
            <p className="text-xs text-slate-500 mt-1">Ready to reveal at zero</p>
          </div>
        ) : (
          <div className="z-10 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 rounded-3xl bg-slate-800/40 border border-white/5 flex items-center justify-center mb-4 text-slate-500">
              <Bot className="w-12 h-12 text-slate-500" />
            </div>
            <h4 className="text-base font-bold text-slate-300 mb-1">Cyber Bot Ready</h4>
            <p className="text-xs text-slate-500 max-w-xs">
              Waiting for you to initiate round countdown.
            </p>
          </div>
        )}

        {/* Bottom card status */}
        <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between p-2.5 rounded-xl bg-slate-950/70 border border-white/10 backdrop-blur-md">
          <div className="flex items-center space-x-2">
            <Bot className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-medium text-slate-400">RNG Algorithm:</span>
          </div>
          <span className="text-xs font-mono font-semibold text-indigo-300">
            Fair Cryptographic Random
          </span>
        </div>
      </div>
    </div>
  );
}
