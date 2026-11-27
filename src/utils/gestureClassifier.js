/**
 * Hand Gesture Classifier for Rock Paper Scissors
 * 
 * MediaPipe Hand 21 Landmarks:
 * 0: WRIST
 * 1: THUMB_CMC, 2: THUMB_MCP, 3: THUMB_IP, 4: THUMB_TIP
 * 5: INDEX_FINGER_MCP, 6: INDEX_FINGER_PIP, 7: INDEX_FINGER_DIP, 8: INDEX_FINGER_TIP
 * 9: MIDDLE_FINGER_MCP, 10: MIDDLE_FINGER_PIP, 11: MIDDLE_FINGER_DIP, 12: MIDDLE_FINGER_TIP
 * 13: RING_FINGER_MCP, 14: RING_FINGER_PIP, 15: RING_FINGER_DIP, 16: RING_FINGER_TIP
 * 17: PINKY_MCP, 18: PINKY_PIP, 19: PINKY_DIP, 20: PINKY_TIP
 */

export const GESTURES = {
  ROCK: 'rock',
  PAPER: 'paper',
  SCISSORS: 'scissors',
  UNKNOWN: 'unknown'
};

// Euclidean distance between two 3D landmarks
export function getDistance(p1, p2) {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  const dz = (p1.z || 0) - (p2.z || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// Calculate angle at point B formed by AB and BC in degrees (0 to 180)
export function getJointAngle(a, b, c) {
  const ab = { x: a.x - b.x, y: a.y - b.y, z: (a.z || 0) - (b.z || 0) };
  const cb = { x: c.x - b.x, y: c.y - b.y, z: (c.z || 0) - (b.z || 0) };

  const dot = ab.x * cb.x + ab.y * cb.y + ab.z * cb.z;
  const magAB = Math.sqrt(ab.x * ab.x + ab.y * ab.y + ab.z * ab.z);
  const magCB = Math.sqrt(cb.x * cb.x + cb.y * cb.y + cb.z * cb.z);

  if (magAB === 0 || magCB === 0) return 180;
  const cosTheta = Math.max(-1, Math.min(1, dot / (magAB * magCB)));
  return (Math.acos(cosTheta) * 180) / Math.PI;
}

/**
 * Classifies raw 21 landmarks into Rock, Paper, Scissors or Unknown.
 * Returns { gesture, confidence, details: { fingerStates, angles } }
 */
export function classifyHandGesture(landmarks) {
  if (!landmarks || landmarks.length < 21) {
    return { gesture: GESTURES.UNKNOWN, confidence: 0, details: null };
  }

  const wrist = landmarks[0];
  const palmCenter = {
    x: (landmarks[0].x + landmarks[5].x + landmarks[17].x) / 3,
    y: (landmarks[0].y + landmarks[5].y + landmarks[17].y) / 3,
    z: ((landmarks[0].z || 0) + (landmarks[5].z || 0) + (landmarks[17].z || 0)) / 3
  };

  // Palm reference scale (wrist to middle MCP)
  const palmScale = getDistance(wrist, landmarks[9]) || 0.1;

  // Finger definitions: [mcp, pip, dip, tip]
  const fingerDefs = [
    { name: 'index', mcp: 5, pip: 6, dip: 7, tip: 8 },
    { name: 'middle', mcp: 9, pip: 10, dip: 11, tip: 12 },
    { name: 'ring', mcp: 13, pip: 14, dip: 15, tip: 16 },
    { name: 'pinky', mcp: 17, pip: 18, dip: 19, tip: 20 }
  ];

  const fingerStates = {};

  fingerDefs.forEach(f => {
    const mcp = landmarks[f.mcp];
    const pip = landmarks[f.pip];
    const dip = landmarks[f.dip];
    const tip = landmarks[f.tip];

    const distWristToTip = getDistance(wrist, tip);
    const distWristToPip = getDistance(wrist, pip);
    const distWristToMcp = getDistance(wrist, mcp);
    const distPalmToTip = getDistance(palmCenter, tip);
    const distPalmToPip = getDistance(palmCenter, pip);

    const pipAngle = getJointAngle(mcp, pip, dip);

    // Extension check:
    // Tip must be noticeably further from wrist than PIP and MCP, or angle straight
    const isExtended = 
      (distWristToTip > distWristToPip * 1.12 && distPalmToTip > distPalmToPip * 1.08) ||
      (pipAngle > 130 && distWristToTip > distWristToMcp * 1.25);

    // Folded check:
    const isFolded = distWristToTip <= distWristToPip * 1.05 || distPalmToTip <= distPalmToPip * 0.95;

    fingerStates[f.name] = {
      extended: isExtended && !isFolded,
      distWristToTip,
      pipAngle
    };
  });

  // Thumb analysis
  const thumbTip = landmarks[4];
  const thumbMcp = landmarks[2];
  const distThumbToPinkyMcp = getDistance(thumbTip, landmarks[17]);
  const distThumbMcpToPinkyMcp = getDistance(thumbMcp, landmarks[17]);
  const thumbExtended = distThumbToPinkyMcp > distThumbMcpToPinkyMcp * 0.95;

  fingerStates.thumb = { extended: thumbExtended };

  const indexExt = fingerStates.index.extended;
  const middleExt = fingerStates.middle.extended;
  const ringExt = fingerStates.ring.extended;
  const pinkyExt = fingerStates.pinky.extended;

  const numExtendedMain = [indexExt, middleExt, ringExt, pinkyExt].filter(Boolean).length;

  let gesture = GESTURES.UNKNOWN;
  let confidence = 0;

  // 1. ROCK: None of the 4 main fingers extended
  if (numExtendedMain === 0) {
    gesture = GESTURES.ROCK;
    confidence = 0.92;
  }
  // 2. PAPER: All 4 main fingers extended (or 3+ with thumb out)
  else if (numExtendedMain >= 4 || (numExtendedMain >= 3 && thumbExtended && indexExt && middleExt)) {
    gesture = GESTURES.PAPER;
    confidence = 0.95;
  }
  // 3. SCISSORS: Index and Middle extended, Ring and Pinky folded
  else if (indexExt && middleExt && !ringExt && !pinkyExt) {
    gesture = GESTURES.SCISSORS;
    confidence = 0.95;
  }
  // Edge fallback: if only index or middle is flicking while closing into fist
  else if (numExtendedMain <= 1) {
    gesture = GESTURES.ROCK;
    confidence = 0.70;
  }

  return {
    gesture,
    confidence: Number(confidence.toFixed(2)),
    details: { fingerStates, numExtendedMain }
  };
}

/**
 * Smoothing buffer that retains rapid reaction while preventing frame flutter
 */
export class GestureStabilizer {
  constructor(requiredStableFrames = 3, historySize = 8, minConfidence = 0.6) {
    this.requiredStableFrames = requiredStableFrames;
    this.historySize = historySize;
    this.minConfidence = minConfidence;
    this.history = [];
    this.stableGesture = GESTURES.UNKNOWN;
    this.stableConfidence = 0;
  }

  addSample(classified) {
    if (!classified || !classified.gesture) {
      this.history.push({ gesture: GESTURES.UNKNOWN, confidence: 0 });
    } else {
      this.history.push(classified);
    }

    if (this.history.length > this.historySize) {
      this.history.shift();
    }

    this.evaluate();
    return {
      currentGesture: classified?.gesture || GESTURES.UNKNOWN,
      currentConfidence: classified?.confidence || 0,
      stableGesture: this.stableGesture,
      stableConfidence: this.stableConfidence,
      isStable: this.stableGesture !== GESTURES.UNKNOWN
    };
  }

  evaluate() {
    if (this.history.length === 0) return;

    // Look at recent frames
    const recent = this.history.slice(-this.requiredStableFrames);
    const votes = {};
    recent.forEach(item => {
      if (item.gesture !== GESTURES.UNKNOWN) {
        votes[item.gesture] = (votes[item.gesture] || 0) + 1;
      }
    });

    let topGesture = GESTURES.UNKNOWN;
    let topCount = 0;
    for (const [g, count] of Object.entries(votes)) {
      if (count > topCount) {
        topCount = count;
        topGesture = g;
      }
    }

    // Require majority in recent frames
    if (topCount >= Math.max(2, Math.floor(this.requiredStableFrames * 0.6))) {
      this.stableGesture = topGesture;
      this.stableConfidence = 0.88;
    } else {
      // Keep last gesture if still present in buffer
      if (this.stableGesture !== GESTURES.UNKNOWN && votes[this.stableGesture]) {
        this.stableConfidence = 0.72;
      } else {
        this.stableGesture = GESTURES.UNKNOWN;
        this.stableConfidence = 0;
      }
    }
  }

  reset() {
    this.history = [];
    this.stableGesture = GESTURES.UNKNOWN;
    this.stableConfidence = 0;
  }
}
