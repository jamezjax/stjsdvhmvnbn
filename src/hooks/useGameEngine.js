import { useState, useRef, useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { GESTURES } from '../utils/gestureClassifier';

export const GAME_STATES = {
  IDLE: 'idle',                 // Initial state before camera started
  PLAYING: 'playing',           // Active 3-second countdown for the current try
  TRY_REVEAL: 'try_reveal',     // Showing Try result (Try 1 or Try 2) with "NEXT TRY" button
  ROUND_OVER: 'round_over'      // All 3 tries completed, official final published result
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
  const [nextTryAutoCountdown, setNextTryAutoCountdown] = useState(3); // 3s countdown on Next Try button
  const [nextRoundCountdown, setNextRoundCountdown] = useState(5);
  
  // Try tracking (1, 2, 3)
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

  // Published round breakdown & winner
  const [roundWinner, setRoundWinner] = useState(null);
  const [publishedSummary, setPublishedSummary] = useState(null);
  const [streak, setStreak] = useState(0);

  const timerRef = useRef(null);
  const autoNextTryTimerRef = useRef(null);
  const autoNextRoundTimerRef = useRef(null);

  // Confetti helper
  const triggerConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 100,
        spread: 90,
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

  // Start new round from Try 1
  const startNewRound = useCallback(async () => {
    if (!cameraActive) {
      await startCamera();
    }
    if (autoNextTryTimerRef.current) clearTimeout(autoNextTryTimerRef.current);
    if (autoNextRoundTimerRef.current) clearTimeout(autoNextRoundTimerRef.current);
    if (timerRef.current) clearTimeout(timerRef.current);

    setTriesHistory([]);
    setCurrentTry(1);
    setPlayerGesture(null);
    setBotGesture(null);
    setTryResult(null);
    setRoundWinner(null);
    setPublishedSummary(null);
    setCountdown(3);
    setGameState(GAME_STATES.PLAYING);
  }, [cameraActive, startCamera]);

  // Proceed immediately to Next Try (Try 2 or Try 3)
  const proceedToNextTry = useCallback(() => {
    if (autoNextTryTimerRef.current) clearTimeout(autoNextTryTimerRef.current);
    setCurrentTry(prev => prev + 1);
    setPlayerGesture(null);
    setBotGesture(null);
    setTryResult(null);
    setCountdown(3);
    setGameState(GAME_STATES.PLAYING);
  }, []);

  // Main 3-second countdown loop per try
  useEffect(() => {
    if (gameState === GAME_STATES.PLAYING) {
      if (countdown > 0) {
        timerRef.current = setTimeout(() => {
          setCountdown(prev => prev - 1);
        }, 1000);
      } else {
        // Countdown reached 0: Capture gesture for this try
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

        if (currentTry < 3) {
          // Finished Try 1 or Try 2: Show result and give NEXT TRY option
          setNextTryAutoCountdown(3);
          setGameState(GAME_STATES.TRY_REVEAL);
        } else {
          // Finished all 3 TRIES! Publish final official round result
          const pWins = updatedHistory.filter(t => t.result === 'win').length;
          const bWins = updatedHistory.filter(t => t.result === 'lose').length;
          const draws = updatedHistory.filter(t => t.result === 'draw' || t.result === 'invalid').length;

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
          setPublishedSummary({
            playerWins: pWins,
            botWins: bWins,
            draws: draws,
            totalTries: 3,
            winner: winner,
            tries: updatedHistory
          });

          setRoundStats(prev => ({
            roundsPlayed: prev.roundsPlayed + 1,
            roundsWonByPlayer: winner === 'player' ? prev.roundsWonByPlayer + 1 : prev.roundsWonByPlayer,
            roundsWonByBot: winner === 'bot' ? prev.roundsWonByBot + 1 : prev.roundsWonByBot,
            roundsDrawn: winner === 'draw' ? prev.roundsDrawn + 1 : prev.roundsDrawn
          }));

          setNextRoundCountdown(5);
          setGameState(GAME_STATES.ROUND_OVER);
        }
      }
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [gameState, countdown, currentTry, triesHistory, latestGestureRef, getRandomBotChoice, triggerConfetti]);

  // Handle Try Reveal timer (allowing player to click Next Try or auto-advancing after countdown)
  useEffect(() => {
    if (gameState === GAME_STATES.TRY_REVEAL) {
      if (nextTryAutoCountdown > 0) {
        autoNextTryTimerRef.current = setTimeout(() => {
          setNextTryAutoCountdown(prev => prev - 1);
        }, 1000);
      } else {
        proceedToNextTry();
      }
    }

    return () => {
      if (autoNextTryTimerRef.current) clearTimeout(autoNextTryTimerRef.current);
    };
  }, [gameState, nextTryAutoCountdown, proceedToNextTry]);

  // Handle Round Over timer (auto-starting next round after viewing published summary)
  useEffect(() => {
    if (gameState === GAME_STATES.ROUND_OVER) {
      if (nextRoundCountdown > 0) {
        autoNextRoundTimerRef.current = setTimeout(() => {
          setNextRoundCountdown(prev => prev - 1);
        }, 1000);
      } else {
        startNewRound();
      }
    }

    return () => {
      if (autoNextRoundTimerRef.current) clearTimeout(autoNextRoundTimerRef.current);
    };
  }, [gameState, nextRoundCountdown, startNewRound]);

  const resetAllStats = useCallback(() => {
    if (autoNextTryTimerRef.current) clearTimeout(autoNextTryTimerRef.current);
    if (autoNextRoundTimerRef.current) clearTimeout(autoNextRoundTimerRef.current);
    if (timerRef.current) clearTimeout(timerRef.current);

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
    setPublishedSummary(null);
    setCountdown(3);
    setNextTryAutoCountdown(3);
    setNextRoundCountdown(5);
  }, []);

  const winPercentage = roundStats.roundsPlayed > 0
    ? Math.round((roundStats.roundsWonByPlayer / roundStats.roundsPlayed) * 100)
    : 0;

  return {
    gameState,
    countdown,
    nextTryAutoCountdown,
    nextRoundCountdown,
    currentTry,
    triesHistory,
    currentRoundScore,
    playerGesture,
    botGesture,
    tryResult,
    roundWinner,
    publishedSummary,
    roundStats,
    streak,
    winPercentage,
    startNewRound,
    proceedToNextTry,
    resetAllStats
  };
}
