import React from 'react';

export function GestureIcon({ gesture, size = 48, className = '' }) {
  const norm = (gesture || '').toLowerCase();

  if (norm === 'rock') {
    return (
      <span
        role="img"
        aria-label="Rock"
        className={`inline-block select-none transform transition-transform ${className}`}
        style={{ fontSize: `${size}px`, lineHeight: 1 }}
      >
        ✊
      </span>
    );
  }

  if (norm === 'paper') {
    return (
      <span
        role="img"
        aria-label="Paper"
        className={`inline-block select-none transform transition-transform ${className}`}
        style={{ fontSize: `${size}px`, lineHeight: 1 }}
      >
        ✋
      </span>
    );
  }

  if (norm === 'scissors') {
    return (
      <span
        role="img"
        aria-label="Scissors"
        className={`inline-block select-none transform transition-transform ${className}`}
        style={{ fontSize: `${size}px`, lineHeight: 1 }}
      >
        ✌️
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label="Unknown"
      className={`inline-block select-none opacity-40 ${className}`}
      style={{ fontSize: `${size}px`, lineHeight: 1 }}
    >
      ❔
    </span>
  );
}

export function getGestureDisplayName(gesture) {
  switch ((gesture || '').toLowerCase()) {
    case 'rock':
      return 'ROCK';
    case 'paper':
      return 'PAPER';
    case 'scissors':
      return 'SCISSORS';
    default:
      return 'NO GESTURE';
  }
}
