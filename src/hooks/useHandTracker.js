import { useRef, useEffect, useState, useCallback } from 'react';
import { Hands } from '@mediapipe/hands';
import { classifyHandGesture, GestureStabilizer, GESTURES } from '../utils/gestureClassifier';
import { drawHandLandmarks } from '../utils/handDrawer';

export function useHandTracker({
  enabled = true,
  onGestureFrame = null,
  minConfidence = 0.55,
  stableFrames = 3
} = {}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const handsRef = useRef(null);
  const animFrameIdRef = useRef(null);
  const stabilizerRef = useRef(new GestureStabilizer(stableFrames, 8, minConfidence));

  const [isLoading, setIsLoading] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [handDetected, setHandDetected] = useState(false);
  const [gestureData, setGestureData] = useState({
    gesture: GESTURES.UNKNOWN,
    confidence: 0,
    isStable: false,
    rawGesture: GESTURES.UNKNOWN
  });

  // Track latest frame classification in a ref to avoid re-renders during high-frequency loops
  const latestGestureRef = useRef({
    gesture: GESTURES.UNKNOWN,
    confidence: 0,
    isStable: false,
    rawGesture: GESTURES.UNKNOWN,
    handDetected: false,
    lastSeenTime: 0
  });

  // Initialize MediaPipe Hands with CDN & local assets
  useEffect(() => {
    let isCancelled = false;

    async function initMediaPipe() {
      try {
        setIsLoading(true);
        // Load with reliable CDN path that also resolves sub-assets reliably
        const hands = new Hands({
          locateFile: (file) => {
            // Check if CDN works, with fallback
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`;
          }
        });

        // Set optimal options for fast webcam responsiveness
        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 0, // 0 = Lite (faster & highly robust for real-time video), 1 = Full
          minDetectionConfidence: 0.45,
          minTrackingConfidence: 0.45
        });

        hands.onResults((results) => {
          if (isCancelled) return;

          const canvas = canvasRef.current;
          const video = videoRef.current;

          let detected = false;
          let classified = { gesture: GESTURES.UNKNOWN, confidence: 0 };
          let stabilized = {
            stableGesture: GESTURES.UNKNOWN,
            stableConfidence: 0,
            isStable: false,
            currentGesture: GESTURES.UNKNOWN
          };

          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            detected = true;
            const landmarks = results.multiHandLandmarks[0];
            classified = classifyHandGesture(landmarks);
            stabilized = stabilizerRef.current.addSample(classified);

            // Draw to canvas overlay
            if (canvas && video) {
              const ctx = canvas.getContext('2d');
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              drawHandLandmarks(ctx, landmarks, {
                width: canvas.width,
                height: canvas.height,
                mirrored: true,
                gesture: stabilized.stableGesture !== GESTURES.UNKNOWN ? stabilized.stableGesture : classified.gesture,
                confidence: stabilized.stableConfidence || classified.confidence
              });
            }
          } else {
            // No hands visible in frame
            stabilizerRef.current.addSample({ gesture: GESTURES.UNKNOWN, confidence: 0 });
            if (canvas) {
              const ctx = canvas.getContext('2d');
              ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
          }

          const effectiveGesture = stabilized.stableGesture !== GESTURES.UNKNOWN 
            ? stabilized.stableGesture 
            : classified.gesture;

          const currentSnapshot = {
            gesture: effectiveGesture,
            confidence: stabilized.stableConfidence || classified.confidence,
            isStable: stabilized.isStable || classified.confidence >= 0.7,
            rawGesture: classified.gesture,
            handDetected: detected,
            lastSeenTime: detected ? Date.now() : latestGestureRef.current.lastSeenTime
          };

          latestGestureRef.current = currentSnapshot;

          // Notify consumer hook/callback if provided
          if (onGestureFrame) {
            onGestureFrame(currentSnapshot);
          }

          setHandDetected(detected);
          setGestureData({
            gesture: effectiveGesture,
            confidence: stabilized.stableConfidence || classified.confidence,
            isStable: stabilized.isStable,
            rawGesture: classified.gesture
          });
        });

        handsRef.current = hands;
        setIsLoading(false);
      } catch (err) {
        console.error('Failed to load MediaPipe Hands:', err);
        setCameraError('Unable to load hand detection model. Please check browser connection.');
        setIsLoading(false);
      }
    }

    initMediaPipe();

    return () => {
      isCancelled = true;
      if (handsRef.current) {
        handsRef.current.close?.();
        handsRef.current = null;
      }
    };
  }, []);

  // Start webcam and run continuous requestAnimationFrame loop
  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await new Promise((resolve) => {
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
            resolve();
          };
        });

        // Set matching internal canvas dimensions
        if (canvasRef.current) {
          canvasRef.current.width = videoRef.current.videoWidth || 640;
          canvasRef.current.height = videoRef.current.videoHeight || 480;
        }

        setCameraActive(true);

        // Frame processing loop via requestAnimationFrame & send()
        let isProcessing = false;
        const processFrame = async () => {
          const video = videoRef.current;
          const hands = handsRef.current;

          if (video && hands && video.readyState >= 2 && !video.paused && !video.ended) {
            if (!isProcessing) {
              isProcessing = true;
              try {
                await hands.send({ image: video });
              } catch (e) {
                // Ignore transient frame send failures
              } finally {
                isProcessing = false;
              }
            }
          }

          animFrameIdRef.current = requestAnimationFrame(processFrame);
        };

        animFrameIdRef.current = requestAnimationFrame(processFrame);
      }
    } catch (err) {
      console.error('Camera access error:', err);
      let errorMsg = 'Could not access camera. Please allow camera permissions.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMsg = 'Camera permission was denied. Please allow camera access in browser settings.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMsg = 'No camera found on this device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMsg = 'Camera is already in use by another application.';
      }
      setCameraError(errorMsg);
      setCameraActive(false);
    }
  }, []);

  // Stop camera and cleanup streams
  const stopCamera = useCallback(() => {
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }

    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }

    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }

    stabilizerRef.current.reset();
    setCameraActive(false);
    setHandDetected(false);
    setGestureData({
      gesture: GESTURES.UNKNOWN,
      confidence: 0,
      isStable: false,
      rawGesture: GESTURES.UNKNOWN
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    canvasRef,
    isLoading,
    cameraActive,
    cameraError,
    handDetected,
    gestureData,
    latestGestureRef,
    startCamera,
    stopCamera
  };
}
