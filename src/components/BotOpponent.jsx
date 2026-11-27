import React from 'react';
import { Bot, Cpu } from 'lucide-react';
import { GESTURE_ICONS, GESTURE_LABELS } from './GestureDisplay';

export function BotOpponent({ gameState, botGesture, roundResult }) {
  const isCountdown = gameState === 'countdown';
  const isRevealed = gameState === 'reveal' && botGesture;

  return (
    <div className="bot-pane glass-card">
      <div className="pane-header">
        <div className="player-tag bot-tag">
          <Bot size={18} className="bot-avatar-icon" />
          <span>CYBER BOT (AI)</span>
        </div>
        <div className="bot-status-pill">
          <Cpu size={12} className="animate-spin-slow" />
          <span>{isCountdown ? 'Calculating move...' : 'Ready'}</span>
        </div>
      </div>

      <div className="bot-viewport">
        {/* Animated Cyber Core Grid */}
        <div className="cyber-grid-bg"></div>

        <div className="bot-card-center">
          {isCountdown ? (
            <div className="bot-thinking">
              <div className="thinking-rings">
                <div className="ring ring-1"></div>
                <div className="ring ring-2"></div>
                <div className="ring ring-3"></div>
              </div>
              <div className="cycling-emojis">
                <span className="cycle-item emoji-shuffle">🎲</span>
              </div>
              <span className="bot-subtext">Selecting move...</span>
            </div>
          ) : isRevealed ? (
            <div className={`bot-reveal-card reveal-anim ${roundResult === 'lose' ? 'bot-won-glow' : ''}`}>
              <div className="bot-huge-emoji">{GESTURE_ICONS[botGesture]}</div>
              <div className="bot-revealed-name">{GESTURE_LABELS[botGesture]}</div>
            </div>
          ) : (
            <div className="bot-idle">
              <div className="bot-avatar-glow">
                <Bot size={72} />
              </div>
              <p className="bot-idle-text">Awaiting your challenge</p>
            </div>
          )}
        </div>
      </div>

      <div className="bot-footer-hint">
        <span>Randomized Fair AI Move Selection</span>
      </div>
    </div>
  );
}
