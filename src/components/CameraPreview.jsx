import React from 'react';
import { Camera, AlertCircle, RefreshCw, Hand, ShieldAlert } from 'lucide-react';
import { GestureIcon, getGestureDisplayName } from './GestureIcon';

export function CameraPreview({
  videoRef,
  canvasRef,
  cameraActive,
  cameraError,
  isLoading,
  handDetected,
  gestureData,
  isLocking,
  lockedGesture,
  onStartCamera
}) {
  const currentGesture = isLocking ? lockedGesture : gestureData.gesture;
  const isRecognized = currentGesture && currentGesture !== 'unknown';
  const confidencePercent = Math.round((gestureData.confidence || 0) * 100);

  return (
    <div className="relative flex flex-col w-full h-full rounded-2xl overflow-hidden glass-card border border-white/10 shadow-2xl bg-slate-900/60 backdrop-blur-md">
      {/* Top status bar inside camera card */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950/40 border-b border-white/5 z-20">
        <div className="flex items-center space-x-2">
          <div className={`w-2.5 h-2.5 rounded-full ${cameraActive ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
          <span className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
            {cameraActive ? 'Live Player Camera' : 'Camera Off'}
          </span>
        </div>

        {cameraActive && (
          <div className="flex items-center space-x-2">
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-medium transition-all ${
                handDetected
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
              }`}
            >
              {handDetected ? 'Hand In Frame' : 'Show Hand'}
            </span>
          </div>
        )}
      </div>

      {/* Video & Canvas Viewport */}
      <div className="relative flex-1 w-full min-h-[300px] flex items-center justify-center bg-black/80 overflow-hidden">
        {/* Hidden video stream element used by MediaPipe */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1] opacity-90"
        />

        {/* Hand Landmark overlay canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover z-10 pointer-events-none"
        />

        {/* Framing guide overlay when waiting for hand */}
        {cameraActive && !handDetected && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px] pointer-events-none transition-all">
            <div className="w-44 h-44 rounded-3xl border-2 border-dashed border-sky-400/50 flex flex-col items-center justify-center p-4 text-center animate-pulse">
              <Hand className="w-12 h-12 text-sky-400 mb-2 opacity-80" />
              <p className="text-xs font-medium text-slate-200">
                Hold your hand inside the frame
              </p>
            </div>
          </div>
        )}

        {/* Initial / Inactive Camera Overlay */}
        {!cameraActive && !cameraError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-slate-950/80">
            <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mb-4 text-sky-400">
              <Camera className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">Webcam Hand Controller</h4>
            <p className="text-sm text-slate-400 max-w-xs mb-6">
              Enable your camera to play Rock Paper Scissors using real-time hand gesture recognition.
            </p>
            <button
              onClick={onStartCamera}
              disabled={isLoading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-sky-500/25 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center space-x-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Loading AI Engine...</span>
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  <span>Enable Camera & Play</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Camera Permission or Hardware Error state */}
        {cameraError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-rose-950/90 backdrop-blur-sm">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center mb-3 text-rose-400">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-white mb-1">Camera Access Issue</h4>
            <p className="text-xs text-rose-200/90 max-w-xs mb-4">{cameraError}</p>
            <button
              onClick={onStartCamera}
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition-all flex items-center space-x-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Camera Permission</span>
            </button>
          </div>
        )}

        {/* Real-time floating gesture HUD */}
        {cameraActive && (
          <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between p-2.5 rounded-xl bg-slate-950/70 border border-white/10 backdrop-blur-md">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-slate-800/80 border border-white/10 flex items-center justify-center">
                <GestureIcon gesture={currentGesture} size={24} />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  Detected Gesture
                </div>
                <div className={`text-sm font-bold tracking-wide ${isRecognized ? 'text-white' : 'text-slate-400'}`}>
                  {getGestureDisplayName(currentGesture)}
                </div>
              </div>
            </div>

            {/* Confidence indicator bar */}
            <div className="flex flex-col items-end pr-1">
              <div className="flex items-center space-x-1 mb-1">
                <span className="text-[10px] text-slate-400">Confidence:</span>
                <span className={`text-[10px] font-mono font-bold ${confidencePercent > 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {handDetected ? `${confidencePercent}%` : '0%'}
                </span>
              </div>
              <div className="w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden border border-white/5">
                <div
                  className={`h-full transition-all duration-150 rounded-full ${
                    confidencePercent > 75
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      : 'bg-gradient-to-r from-amber-500 to-orange-400'
                  }`}
                  style={{ width: `${handDetected ? confidencePercent : 0}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
