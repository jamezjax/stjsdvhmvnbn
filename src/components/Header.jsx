import React from 'react';
import { Sparkles, Trophy, Flame } from 'lucide-react';

export function Header({ streak = 0 }) {
  return (
    <header className="header-container">
      <div className="header-badge">
        <Sparkles className="badge-icon animate-pulse" size={14} />
        <span>AI Computer Vision Game</span>
      </div>

      <h1 className="main-title">
        ROCK PAPER <span className="title-gradient">SCISSORS</span>
      </h1>
      <p className="sub-title">PLAY WITH YOUR HANDS</p>

      {streak > 1 && (
        <div className="streak-badge">
          <Flame size={16} className="streak-icon animate-bounce" />
          <span>{streak} Win Streak!</span>
        </div>
      )}
    </header>
  );
}
