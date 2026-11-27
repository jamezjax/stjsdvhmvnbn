import { useState, useRef, useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { GESTURES } from '../utils/gestureClassifier';

export const GAME_STATES = {
  IDLE: 'idle',                 // Waiting for player to click Start Match
  READY: 'ready',               // 3-second "GET READY" preparation period
  COUNTDOWN: 'countdown',       // 3, 2, 1 gesture lock countdown
  TRY_REVEAL: 'try_reveal',     // Reveal try result (1 of 3, 2 of 3)
  ROUND_OVER: 'round_over'      // All 3 tries complete, reveal round winner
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
  const [readyCountdown, setReadyCountdown] = useState(3);
  const [nextRoundCountdown, setNextRoundCountdown] = useState(4);
  
  // Try tracking (1, 2, 3)
  const [currentTry, setCurrentTry] = useState(1);
  const [triesHistory, setTriesHistory] = useState([]); // Array of { tryNumber, playerGesture, botGesture, result }
  
  // Current try displays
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

  // Final outcome of the 3-try round: 'player' | 'bot' | 'draw'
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

  // Calculate current tries score (e.g. Player 2 - Bot 1)
  const currentRoundScore = {
    player: triesHistory.filter(t => t.result === 'win').length,
    bot: triesHistory.filter(t => t.result === 'lose').length,
    draws: triesHistory.filter(t => t.result === 'draw' || t.result === 'invalid').length
  };

  // Start a new 3-try round with a 3-second GET READY timer
  const startNewRound = useCallback(async () => {
    if (!cameraActive) {
      await startCamera();
    }
    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current);
    }
    setTriesHistory([]);
    setCurrentTry(1);
    setPlayerGesture(null);
    setBotGesture(null);
    setTryResult(null);
    setRoundWinner(null);
    setReadyCountdown(3);
    setGameState(GAME_STATES.READY);
  }, [cameraActive, startCamera]);

  // READY countdown timer (3 seconds automatically before gesture capture starts)
  useEffect(() => {
    if (gameState === GAME_STATES.READY) {
      if (readyCountdown > 0) {
        timerRef.current = setTimeout(() => {
          setReadyCountdown(prev => prev - 1);
        }, 1000);
      } else {
        // Preparation timer finished -> Begin 3-second play countdown
        setCountdown(3);
        setGameState(GAME_STATES.COUNTDOWN);
      }
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [gameState, readyCountdown]);

  // Main countdown and sequence loop
  useEffect(() => {
    if (gameState === GAME_STATES.COUNTDOWN) {
      if (countdown > 0) {
        timerRef.current = setTimeout(() => {
          setCountdown(prev => prev - 1);
        }, 1000);
      } else {
        // Countdown reached 0: Capture gesture for this try
        const currentData = latestGestureRef.current || {};
        let finalPlayer = currentData.gesture;

        // Fallback to raw gesture if available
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

        // Pause to show result, then automatically start 3-second READY countdown for next try
        timerRef.current = setTimeout(() => {
          if (currentTry < 3) {
            setCurrentTry(prev => prev + 1);
            setPlayerGesture(null);
            setBotGesture(null);
            setTryResult(null);
            // 3 seconds automatically to get ready for the next try
            setReadyCountdown(3);
            setGameState(GAME_STATES.READY);
          } else {
            // All 3 tries complete! Determine overall round winner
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

            setNextRoundCountdown(4);
            setGameState(GAME_STATES.ROUND_OVER);
          }
        }, 1600);
      }
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [gameState, countdown, currentTry, triesHistory, latestGestureRef, getRandomBotChoice, triggerConfetti]);

  // Automatic transition to next round after round is over
  useEffect(() => {
    if (gameState === GAME_STATES.ROUND_OVER) {
      if (nextRoundCountdown > 0) {
        autoNextTimerRef.current = setTimeout(() => {
          setNextRoundCountdown(prev => prev - 1);
        }, 1000);
      } else {
        // Automatically start the next 3-try round!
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
    setReadyCountdown(3);
    setCountdown(3);
    setNextRoundCountdown(4);
  }, []);

  const winPercentage = roundStats.roundsPlayed > 0
    ? Math.round((roundStats.roundsWonByPlayer / roundStats.roundsPlayed) * 100)
    : 0;

  return {
    gameState,
    countdown,
    readyCountdown,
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
