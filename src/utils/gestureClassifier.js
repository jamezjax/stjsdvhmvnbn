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

// 2D distance for screen/projection metrics
export function getDistance2D(p1, p2) {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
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
  const palmBase = landmarks[0];
  const palmCenter = {
    x: (landmarks[0].x + landmarks[5].x + landmarks[17].x) / 3,
    y: (landmarks[0].y + landmarks[5].y + landmarks[17].y) / 3,
    z: ((landmarks[0].z || 0) + (landmarks[5].z || 0) + (landmarks[17].z || 0)) / 3
  };

  // Palm reference scale (wrist to middle MCP) to make thresholds scale-invariant
  const palmScale = getDistance(wrist, landmarks[9]) || 0.1;

  // Finger tracking definitions
  // [mcpIndex, pipIndex, dipIndex, tipIndex]
  const fingers = [
    { name: 'thumb', mcp: 2, pip: 3, dip: 3, tip: 4 },
    { name: 'index', mcp: 5, pip: 6, dip: 7, tip: 8 },
    { name: 'middle', mcp: 9, pip: 10, dip: 11, tip: 12 },
    { name: 'ring', mcp: 13, pip: 14, dip: 15, tip: 16 },
    { name: 'pinky', mcp: 17, pip: 18, dip: 19, tip: 20 }
  ];

  const fingerStates = {};
  const fingerExtensionRatios = {};

  // Analyze 4 fingers: Index, Middle, Ring, Pinky
  ['index', 'middle', 'ring', 'pinky'].forEach(fName => {
    const f = fingers.find(x => x.name === fName);
    const mcp = landmarks[f.mcp];
    const pip = landmarks[f.pip];
    const dip = landmarks[f.dip];
    const tip = landmarks[f.tip];

    // Distance from wrist to tip vs wrist to pip
    const distWristToTip = getDistance(wrist, tip);
    const distWristToPip = getDistance(wrist, pip);
    const distMcpToTip = getDistance(mcp, tip);
    const distMcpToPip = getDistance(mcp, pip);

    // Joint angles: PIP angle and DIP angle
    const pipAngle = getJointAngle(mcp, pip, dip);
    const dipAngle = getJointAngle(pip, dip, tip);

    // Is finger extended?
    // An extended finger has wrist-to-tip > wrist-to-pip, tip further from palm center than MCP,
    // and relatively straight joint angles (> 130 deg).
    const isStraight = pipAngle > 125 && dipAngle > 115;
    const isLongerThanPip = distWristToTip > distWristToPip * 1.15;
    const tipFarFromPalm = getDistance(palmCenter, tip) > getDistance(palmCenter, pip) * 1.15;

    // A finger is curled/folded when tip is tucked close to palm center or MCP
    const isFolded = distWristToTip <= distWristToPip * 1.05 || (pipAngle < 120 && distMcpToTip < distMcpToPip * 1.25);

    const isExtended = (isStraight || isLongerThanPip) && tipFarFromPalm && !isFolded;

    fingerStates[fName] = {
      extended: isExtended,
      pipAngle,
      dipAngle,
      distWristToTip,
      ratio: distWristToTip / (distWristToPip || 1)
    };
    fingerExtensionRatios[fName] = fingerStates[fName].ratio;
  });

  // Analyze Thumb
  // Thumb moves differently: check angle at IP (2-3-4) and distance from thumb tip to pinky MCP / index MCP
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];
  const thumbAngle = getJointAngle(landmarks[1], thumbMcp, thumbTip);
  const distThumbToPinkyMcp = getDistance(thumbTip, landmarks[17]);
  const distThumbMcpToPinkyMcp = getDistance(thumbMcp, landmarks[17]);
  
  // Thumb is extended if it's pointing away from palm and pinky base
  const thumbExtended = distThumbToPinkyMcp > distThumbMcpToPinkyMcp * 0.95 && thumbAngle > 120;
  fingerStates.thumb = {
    extended: thumbExtended,
    angle: thumbAngle,
    distToPinkyMcp: distThumbToPinkyMcp
  };

  const indexExt = fingerStates.index.extended;
  const middleExt = fingerStates.middle.extended;
  const ringExt = fingerStates.ring.extended;
  const pinkyExt = fingerStates.pinky.extended;
  const thumbExt = fingerStates.thumb.extended;

  const numExtendedMain = [indexExt, middleExt, ringExt, pinkyExt].filter(Boolean).length;
  const totalExtended = numExtendedMain + (thumbExt ? 1 : 0);

  let gesture = GESTURES.UNKNOWN;
  let confidence = 0;

  // 1. ROCK: All main fingers folded into fist. Thumb folded or resting across.
  if (numExtendedMain === 0) {
    // Check if fingers are genuinely curled
    const fistCompactness = (
      getDistance(landmarks[8], palmCenter) +
      getDistance(landmarks[12], palmCenter) +
      getDistance(landmarks[16], palmCenter) +
      getDistance(landmarks[20], palmCenter)
    ) / (4 * palmScale);

    if (fistCompactness < 1.35) {
      gesture = GESTURES.ROCK;
      confidence = Math.min(1.0, Math.max(0.65, 1.4 - fistCompactness * 0.5));
    }
  }

  // 2. PAPER: All 5 fingers (or at least 4 main fingers) extended open
  else if (numExtendedMain >= 4) {
    gesture = GESTURES.PAPER;
    // High confidence if thumb is also spread out
    confidence = thumbExt ? 0.95 : 0.85;
  }

  // 3. SCISSORS: Index and Middle extended, Ring and Pinky folded.
  else if (indexExt && middleExt && !ringExt && !pinkyExt) {
    // Distance between tips of Index and Middle to ensure they are distinct
    const vSeparation = getDistance(landmarks[8], landmarks[12]) / palmScale;
    
    // Check curl of Ring and Pinky to ensure no ambiguity
    const ringCurled = fingerStates.ring.ratio < 1.1;
    const pinkyCurled = fingerStates.pinky.ratio < 1.1;

    gesture = GESTURES.SCISSORS;
    confidence = (ringCurled && pinkyCurled) ? 0.95 : 0.82;
  }

  // Edge cases / Fallback resolution:
  // If player extends only index (pointing), it's not Scissors
  // If 3 fingers extended (e.g. thumb + index + middle), reject or classify carefully
  if (gesture === GESTURES.UNKNOWN) {
    if (numExtendedMain === 0) {
      gesture = GESTURES.ROCK;
      confidence = 0.6;
    } else if (numExtendedMain === 3 && indexExt && middleExt && ringExt) {
      // Partial paper? Keep unknown so user gets prompt to open hand clearly
      gesture = GESTURES.UNKNOWN;
      confidence = 0.3;
    }
  }

  return {
    gesture,
    confidence: Number(confidence.toFixed(2)),
    details: {
      fingerStates,
      totalExtended,
      numExtendedMain
    }
  };
}

/**
 * Temporal smoothing buffer to guarantee stability across consecutive frames.
 * Requires N consecutive frames of matching gesture with confidence >= minConfidence.
 */
export class GestureStabilizer {
  constructor(requiredStableFrames = 5, historySize = 10, minConfidence = 0.7) {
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
    if (this.history.length < this.requiredStableFrames) {
      this.stableGesture = GESTURES.UNKNOWN;
      this.stableConfidence = 0;
      return;
    }

    // Check last N frames
    const recent = this.history.slice(-this.requiredStableFrames);
    const firstGesture = recent[0].gesture;

    if (firstGesture === GESTURES.UNKNOWN) {
      this.stableGesture = GESTURES.UNKNOWN;
      this.stableConfidence = 0;
      return;
    }

    const allMatch = recent.every(item => item.gesture === firstGesture && item.confidence >= this.minConfidence);

    if (allMatch) {
      const avgConf = recent.reduce((sum, item) => sum + item.confidence, 0) / recent.length;
      this.stableGesture = firstGesture;
      this.stableConfidence = Number(avgConf.toFixed(2));
    } else {
      // Allow holding prior stable gesture if momentary flicker, but degrade confidence
      if (this.stableGesture !== GESTURES.UNKNOWN) {
        const matchingCount = recent.filter(r => r.gesture === this.stableGesture).length;
        if (matchingCount < this.requiredStableFrames - 2) {
          this.stableGesture = GESTURES.UNKNOWN;
          this.stableConfidence = 0;
        }
      }
    }
  }

  reset() {
    this.history = [];
    this.stableGesture = GESTURES.UNKNOWN;
    this.stableConfidence = 0;
  }
}
