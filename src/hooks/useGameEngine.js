import { useState, useRef, useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { GESTURES } from '../utils/gestureClassifier';

export const GAME_STATES = {
  IDLE: 'idle',                 // Initial state before camera started
  PLAYING: 'playing',           // Active 3-second countdown for the current try
  TRY_REVEAL: 'try_reveal',     // Brief 1.2s reveal showing the move and winner
  ROUND_OVER: 'round_over'      // Finished all 3 tries, showing final round result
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
  const [countdown, setCountdown] = useState(3); // Exactly 3 seconds per try
  const [nextRoundCountdown, setNextRoundCountdown] = useState(3);
  
  // Try tracking (Try 1, Try 2, Try 3)
  const [currentTry, setCurrentTry] = useState(1);
  const [triesHistory, setTriesHistory] = useState([]);
  
  // Current try results
  const [playerGesture, setPlayerGesture] = useState(null);
  const [botGesture, setBotGesture] = useState(null);
  const [tryResult, setTryResult] = useState(null);

  // Overall Match / Rounds Scoreboard
  const [roundStats, setRoundStats] = useState({
    roundsPlayed: 0,
    roundsWonByPlayer: 0,
    roundsWonByBot: 0,
    roundsDrawn: 0
  });

  const [roundWinner, setRoundWinner] = useState(null);
  const [streak, setStreak] = useState(0);

  const timerRef = useRef(null);
  const autoNextTimerRef = useRef(null);

  // Confetti helper
  const triggerConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#10b981', '#38bdf8', '#818cf8', '#fbbf24']
      });
    } catch (e) {}
  }, []);

  const getRandomBotChoice = useCallback(() => {
    return CHOICES[Math.floor(Math.random() * CHOICES.length)];
  }, []);

  const currentRoundScore = {
    player: triesHistory.filter(t => t.result === 'win').length,
    bot: triesHistory.filter(t => t.result === 'lose').length,
    draws: triesHistory.filter(t => t.result === 'draw' || t.result === 'invalid').length
  };

  // Start new round: directly initiates 3-second countdown without asking if ready
  const startNewRound = useCallback(async () => {
    if (!cameraActive) {
      await startCamera();
    }
    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current);
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setTriesHistory([]);
    setCurrentTry(1);
    setPlayerGesture(null);
    setBotGesture(null);
    setTryResult(null);
    setRoundWinner(null);
    setCountdown(3);
    setGameState(GAME_STATES.PLAYING);
  }, [cameraActive, startCamera]);

  // Main 3-second countdown loop per try
  useEffect(() => {
    if (gameState === GAME_STATES.PLAYING) {
      if (countdown > 0) {
        timerRef.current = setTimeout(() => {
          setCountdown(prev => prev - 1);
        }, 1000);
      } else {
        // Countdown reached 0: instantly capture gesture
        const currentData = latestGestureRef.current || {};
        let finalPlayer = currentData.gesture;

        if ((!finalPlayer || finalPlayer === GESTURES.UNKNOWN) && currentData.rawGesture && currentData.rawGesture !== GESTURES.UNKNOWN) {
          finalPlayer = currentData.rawGesture;
        }

        const chosenBot = getRandomBotChoice();
        const outcome = determineWinner(finalPlayer, chosenBot);

        setPlayerGesture(finalPlayer || GESTURES.UNKNOWN);
        setBotGesture(chosenBot);
        setTryResult(outcome);

        const newTryRecord = {
          tryNumber: currentTry,
          playerGesture: finalPlayer || GESTURES.UNKNOWN,
          botGesture: chosenBot,
          result: outcome
        };

        const updatedHistory = [...triesHistory, newTryRecord];
        setTriesHistory(updatedHistory);
        setGameState(GAME_STATES.TRY_REVEAL);

        // Brief 1.2-second reveal, then AUTOMATICALLY move to next try
        timerRef.current = setTimeout(() => {
          if (currentTry < 3) {
            // Automatically launch next try's 3-second countdown directly
            setCurrentTry(prev => prev + 1);
            setPlayerGesture(null);
            setBotGesture(null);
            setTryResult(null);
            setCountdown(3);
            setGameState(GAME_STATES.PLAYING);
          } else {
            // All 3 tries finished! Calculate round score
            const pWins = updatedHistory.filter(t => t.result === 'win').length;
            const bWins = updatedHistory.filter(t => t.result === 'lose').length;

            let winner = 'draw';
            if (pWins > bWins) {
              winner = 'player';
              triggerConfetti();
              setStreak(s => s + 1);
            } else if (bWins > pWins) {
              winner = 'bot';
              setStreak(0);
            } else {
              winner = 'draw';
            }

            setRoundWinner(winner);
            setRoundStats(prev => ({
              roundsPlayed: prev.roundsPlayed + 1,
              roundsWonByPlayer: winner === 'player' ? prev.roundsWonByPlayer + 1 : prev.roundsWonByPlayer,
              roundsWonByBot: winner === 'bot' ? prev.roundsWonByBot + 1 : prev.roundsWonByBot,
              roundsDrawn: winner === 'draw' ? prev.roundsDrawn + 1 : prev.roundsDrawn
            }));

            setNextRoundCountdown(3);
            setGameState(GAME_STATES.ROUND_OVER);
          }
        }, 1200);
      }
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [gameState, countdown, currentTry, triesHistory, latestGestureRef, getRandomBotChoice, triggerConfetti]);

  // Automatically start the next 3-try round when round is over
  useEffect(() => {
    if (gameState === GAME_STATES.ROUND_OVER) {
      if (nextRoundCountdown > 0) {
        autoNextTimerRef.current = setTimeout(() => {
          setNextRoundCountdown(prev => prev - 1);
        }, 1000);
      } else {
        startNewRound();
      }
    }

    return () => {
      if (autoNextTimerRef.current) {
        clearTimeout(autoNextTimerRef.current);
      }
    };
  }, [gameState, nextRoundCountdown, startNewRound]);

  const resetAllStats = useCallback(() => {
    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current);
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setRoundStats({
      roundsPlayed: 0,
      roundsWonByPlayer: 0,
      roundsWonByBot: 0,
      roundsDrawn: 0
    });
    setStreak(0);
    setTriesHistory([]);
    setCurrentTry(1);
    setGameState(GAME_STATES.IDLE);
    setPlayerGesture(null);
    setBotGesture(null);
    setTryResult(null);
    setRoundWinner(null);
    setCountdown(3);
    setNextRoundCountdown(3);
  }, []);

  const winPercentage = roundStats.roundsPlayed > 0
    ? Math.round((roundStats.roundsWonByPlayer / roundStats.roundsPlayed) * 100)
    : 0;

  return {
    gameState,
    countdown,
    nextRoundCountdown,
    currentTry,
    triesHistory,
    currentRoundScore,
    playerGesture,
    botGesture,
    tryResult,
    roundWinner,
    roundStats,
    streak,
    winPercentage,
    startNewRound,
    resetAllStats
  };
}
