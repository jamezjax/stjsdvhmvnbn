import { useRef, useEffect, useState, useCallback } from 'react';
import { classifyHandGesture, GestureStabilizer, GESTURES } from '../utils/gestureClassifier';
import { drawHandLandmarks } from '../utils/handDrawer';

export function useHandTracker({
  enabled = true,
  onGestureFrame = null,
  minConfidence = 0.5,
  stableFrames = 3
} = {}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const handsRef = useRef(null);
  const cameraUtilRef = useRef(null);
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

  const latestGestureRef = useRef({
    gesture: GESTURES.UNKNOWN,
    confidence: 0,
    isStable: false,
    rawGesture: GESTURES.UNKNOWN,
    handDetected: false,
    lastSeenTime: 0
  });

  // Safe resolver for MediaPipe Hands constructor (supports window.Hands or dynamic import)
  const getHandsConstructor = async () => {
    if (typeof window !== 'undefined' && window.Hands) {
      return window.Hands;
    }
    const module = await import('@mediapipe/hands');
    return module.Hands || (window && window.Hands);
  };

  // Safe resolver for MediaPipe Camera utility
  const getCameraConstructor = async () => {
    if (typeof window !== 'undefined' && window.Camera) {
      return window.Camera;
    }
    try {
      const module = await import('@mediapipe/camera_utils');
      return module.Camera || (window && window.Camera);
    } catch (e) {
      return window && window.Camera;
    }
  };

  // Initialize MediaPipe Hands instance
  useEffect(() => {
    let isCancelled = false;

    async function initMediaPipe() {
      try {
        setIsLoading(true);
        const HandsConstructor = await getHandsConstructor();

        if (!HandsConstructor) {
          throw new Error('MediaPipe Hands library could not be loaded.');
        }

        const hands = new HandsConstructor({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`;
          }
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 0, // 0 = Lite (fastest FPS and instant landmark locks)
          minDetectionConfidence: 0.4,
          minTrackingConfidence: 0.4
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
            // No hands visible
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
        setCameraError('Unable to load hand detection model. Please check your internet connection.');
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

  // Stop camera and cleanup streams
  const stopCamera = useCallback(() => {
    if (cameraUtilRef.current) {
      try {
        cameraUtilRef.current.stop();
      } catch (e) {}
      cameraUtilRef.current = null;
    }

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

  // Start webcam with dual-mode processor (MediaPipe Camera util or robust fallback loop)
  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Webcam API is not supported in this browser.');
      }

      const video = videoRef.current;
      const hands = handsRef.current;
      if (!video) return;

      // Try MediaPipe's dedicated Camera utility first
      const CameraClass = await getCameraConstructor();

      if (CameraClass && hands) {
        try {
          const cameraInstance = new CameraClass(video, {
            onFrame: async () => {
              if (hands && video && video.readyState >= 2) {
                try {
                  await hands.send({ image: video });
                } catch (err) {
                  // Ignore momentary dropped frames
                }
              }
            },
            width: 640,
            height: 480
          });

          await cameraInstance.start();
          cameraUtilRef.current = cameraInstance;

          if (canvasRef.current) {
            canvasRef.current.width = video.videoWidth || 640;
            canvasRef.current.height = video.videoHeight || 480;
          }

          setCameraActive(true);
          return;
        } catch (camErr) {
          console.warn('Camera util failed, falling back to direct stream:', camErr);
        }
      }

      // Fallback: Standard getUserMedia stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });

      video.srcObject = stream;
      await new Promise((resolve) => {
        video.onloadedmetadata = () => {
          video.play();
          resolve();
        };
      });

      if (canvasRef.current) {
        canvasRef.current.width = video.videoWidth || 640;
        canvasRef.current.height = video.videoHeight || 480;
      }

      setCameraActive(true);

      // Continuous loop with non-blocking try/send
      let isSending = false;
      const loop = async () => {
        if (video && hands && video.readyState >= 2 && !video.paused) {
          if (!isSending) {
            isSending = true;
            try {
              await hands.send({ image: video });
            } catch (e) {
            } finally {
              isSending = false;
            }
          }
        }
        animFrameIdRef.current = requestAnimationFrame(loop);
      };

      animFrameIdRef.current = requestAnimationFrame(loop);

    } catch (err) {
      console.error('Camera access error:', err);
      let errorMsg = 'Could not access camera. Please allow camera permissions.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMsg = 'Camera permission was denied. Please click the lock icon in your browser address bar to allow camera access.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMsg = 'No camera found on this device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMsg = 'Camera is already in use by another application.';
      }
      setCameraError(errorMsg);
      setCameraActive(false);
    }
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
