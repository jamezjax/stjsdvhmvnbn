import { useState, useRef, useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { GESTURES } from '../utils/gestureClassifier';

export const GAME_STATES = {
  IDLE: 'idle',           // Waiting for player to start
  STARTING: 'starting',   // Camera initializing / waiting for hand
  COUNTDOWN: 'countdown', // 3, 2, 1
  LOCKING: 'locking',     // Freezing gesture
  REVEAL: 'reveal',       // Showing player vs bot result
  GAME_OVER: 'game_over'
};

export const CHOICES = [GESTURES.ROCK, GESTURES.PAPER, GESTURES.SCISSORS];

export function determineWinner(playerChoice, botChoice) {
  if (!playerChoice || playerChoice === GESTURES.UNKNOWN) {
    return 'invalid';
  }
  if (playerChoice === botChoice) {
    return 'draw';
  }
  if (
    (playerChoice === GESTURES.ROCK && botChoice === GESTURES.SCISSORS) ||
    (playerChoice === GESTURES.SCISSORS && botChoice === GESTURES.PAPER) ||
    (playerChoice === GESTURES.PAPER && botChoice === GESTURES.ROCK)
  ) {
    return 'win';
  }
  return 'lose';
}

export function useGameEngine({ latestGestureRef, cameraActive, startCamera }) {
  const [gameState, setGameState] = useState(GAME_STATES.IDLE);
  const [countdown, setCountdown] = useState(3);
  const [playerGesture, setPlayerGesture] = useState(null);
  const [botGesture, setBotGesture] = useState(null);
  const [roundResult, setRoundResult] = useState(null); // 'win' | 'lose' | 'draw' | 'invalid'
  const [streak, setStreak] = useState(0);

  // Scoreboard
  const [scores, setScores] = useState({
    player: 0,
    bot: 0,
    draws: 0,
    rounds: 0
  });

  const timerRef = useRef(null);

  // Trigger celebration confetti on victory
  const triggerConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#38bdf8', '#818cf8', '#fbbf24']
      });
    } catch (e) {
      // Ignore confetti issues if canvas fails
    }
  }, []);

  // Computer choice generator with slight pseudo-random balance
  const getRandomBotChoice = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * CHOICES.length);
    return CHOICES[randomIndex];
  }, []);

  // Start new round
  const startRound = useCallback(async () => {
    if (!cameraActive) {
      await startCamera();
    }

    setPlayerGesture(null);
    setBotGesture(null);
    setRoundResult(null);
    setCountdown(3);
    setGameState(GAME_STATES.COUNTDOWN);
  }, [cameraActive, startCamera]);

  // Countdown and capture logic
  useEffect(() => {
    if (gameState === GAME_STATES.COUNTDOWN) {
      if (countdown > 0) {
        timerRef.current = setTimeout(() => {
          setCountdown((prev) => prev - 1);
        }, 1000);
      } else {
        // Countdown reached 0 -> Lock gesture
        setGameState(GAME_STATES.LOCKING);

        // Capture gesture from latest verified frame
        const currentData = latestGestureRef.current || {};
        let finalPlayerGesture = currentData.gesture;

        // If stableGesture was unknown at that exact millisecond, fallback to raw gesture if valid
        if (
          (!finalPlayerGesture || finalPlayerGesture === GESTURES.UNKNOWN) &&
          currentData.rawGesture &&
          currentData.rawGesture !== GESTURES.UNKNOWN
        ) {
          finalPlayerGesture = currentData.rawGesture;
        }

        const chosenBotGesture = getRandomBotChoice();

        setPlayerGesture(finalPlayerGesture || GESTURES.UNKNOWN);
        setBotGesture(chosenBotGesture);

        // Short reveal delay (350ms) for punchy animation sync
        setTimeout(() => {
          const outcome = determineWinner(finalPlayerGesture, chosenBotGesture);
          setRoundResult(outcome);
          setGameState(GAME_STATES.REVEAL);

          // Update scoreboard
          setScores((prev) => {
            const nextPlayer = outcome === 'win' ? prev.player + 1 : prev.player;
            const nextBot = outcome === 'lose' ? prev.bot + 1 : prev.bot;
            const nextDraws = outcome === 'draw' ? prev.draws + 1 : prev.draws;
            return {
              player: nextPlayer,
              bot: nextBot,
              draws: nextDraws,
              rounds: prev.rounds + 1
            };
          });

          if (outcome === 'win') {
            setStreak((prev) => prev + 1);
            triggerConfetti();
          } else if (outcome === 'lose') {
            setStreak(0);
          }
        }, 400);
      }
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [gameState, countdown, latestGestureRef, getRandomBotChoice, triggerConfetti]);

  const resetScoreboard = useCallback(() => {
    setScores({ player: 0, bot: 0, draws: 0, rounds: 0 });
    setStreak(0);
    setGameState(GAME_STATES.IDLE);
    setPlayerGesture(null);
    setBotGesture(null);
    setRoundResult(null);
  }, []);

  const winPercentage = scores.rounds > 0
    ? Math.round((scores.player / scores.rounds) * 100)
    : 0;

  return {
    gameState,
    countdown,
    playerGesture,
    botGesture,
    roundResult,
    scores,
    streak,
    winPercentage,
    startRound,
    resetScoreboard
  };
}
