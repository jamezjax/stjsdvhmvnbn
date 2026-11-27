import React from 'react';

export const GESTURE_ICONS = {
  rock: '✊',
  paper: '✋',
  scissors: '✌️',
  unknown: '❓'
};

export const GESTURE_LABELS = {
  rock: 'ROCK',
  paper: 'PAPER',
  scissors: 'SCISSORS',
  unknown: 'UNKNOWN'
};

export function GestureDisplay({ gesture, label = '', isWinner = false, isLoser = false }) {
  const icon = GESTURE_ICONS[gesture] || GESTURE_ICONS.unknown;
  const displayName = GESTURE_LABELS[gesture] || 'NO GESTURE';

  let statusClass = '';
  if (isWinner) statusClass = 'gesture-winner';
  if (isLoser) statusClass = 'gesture-loser';

  return (
    <div className={`gesture-showcase-box ${statusClass}`}>
      {label && <div className="gesture-box-label">{label}</div>}
      <div className="gesture-large-icon">{icon}</div>
      <div className="gesture-name-tag">{displayName}</div>
    </div>
  );
}
