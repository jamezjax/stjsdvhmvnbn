/**
 * Drawing utilities for rendering 21 hand landmarks and connection skeleton
 * on HTML5 canvas overlaid on the mirrored camera feed.
 */

// Connection pairs between 21 landmarks
export const HAND_CONNECTIONS = [
  // Thumb
  [0, 1], [1, 2], [2, 3], [3, 4],
  // Index
  [0, 5], [5, 6], [6, 7], [7, 8],
  // Middle
  [0, 9], [9, 10], [10, 11], [11, 12],
  // Ring
  [0, 13], [13, 14], [14, 15], [15, 16],
  // Pinky
  [0, 17], [17, 18], [18, 19], [19, 20],
  // Palm base
  [5, 9], [9, 13], [13, 17]
];

export function drawHandLandmarks(ctx, landmarks, options = {}) {
  if (!ctx || !landmarks || landmarks.length < 21) return;

  const {
    width,
    height,
    mirrored = true,
    gesture = 'unknown',
    confidence = 0
  } = options;

  ctx.save();

  // Color scheme based on detected gesture
  let accentColor = '#38bdf8'; // Cyan default
  let glowColor = 'rgba(56, 189, 248, 0.4)';

  if (gesture === 'rock') {
    accentColor = '#f59e0b'; // Amber
    glowColor = 'rgba(245, 158, 11, 0.5)';
  } else if (gesture === 'paper') {
    accentColor = '#10b981'; // Emerald Green
    glowColor = 'rgba(16, 185, 129, 0.5)';
  } else if (gesture === 'scissors') {
    accentColor = '#ec4899'; // Hot Pink / Magenta
    glowColor = 'rgba(236, 72, 153, 0.5)';
  }

  // Draw connections (skeleton lines)
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = accentColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 10;

  for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
    const p1 = landmarks[startIdx];
    const p2 = landmarks[endIdx];

    const x1 = (mirrored ? 1 - p1.x : p1.x) * width;
    const y1 = p1.y * height;
    const x2 = (mirrored ? 1 - p2.x : p2.x) * width;
    const y2 = p2.y * height;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Draw landmark points
  landmarks.forEach((p, index) => {
    const x = (mirrored ? 1 - p.x : p.x) * width;
    const y = p.y * height;

    const isTip = [4, 8, 12, 16, 20].includes(index);
    const radius = isTip ? 6.5 : 4;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = isTip ? '#ffffff' : accentColor;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = isTip ? 14 : 8;
    ctx.fill();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = isTip ? accentColor : '#0f172a';
    ctx.stroke();
  });

  ctx.restore();
}
