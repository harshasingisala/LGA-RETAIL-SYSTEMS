import { Router } from 'express';
import { db } from '../data/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

const MISSION_CATALOG = {
  sensor_fusion: {
    type: 'CONCEPT',
    objective: 'Understand how the Kalman Filter fuses noisy sensor data from accelerometers and gyroscopes to produce a stable, accurate estimate of drone orientation and position.',
    why: 'Without reliable sensor fusion, your drone cannot maintain stable flight. Every control decision depends on accurate state estimation.',
    explanation: 'The Kalman Filter is a recursive algorithm that continuously estimates the true state of a system from noisy measurements. It operates in two phases: Prediction and Update. Prediction uses the system dynamic model, and Update weights sensor measurements based on noise covariances.',
    example: '// 1D Kalman Filter update loop\nconst K = P / (P + R);\nx = x + K * (measurement - x);\nP = (1 - K) * P;',
    task: 'Given a gyroscope that drifts at 0.03°/s and an accelerometer with motor vibration noise: should you set R high or low? Why?',
    resources: [
      { url: 'https://en.wikipedia.org/wiki/Kalman_filter', title: 'Kalman Filter — Wikipedia' }
    ]
  },
  control_systems: {
    type: 'CONCEPT',
    objective: 'Tune PID loops (Proportional, Integral, Derivative) to stabilize attitude controls.',
    why: 'PID gains govern how the drone responds to errors between its desired orientation and its actual estimated orientation.',
    explanation: 'The P gain reacts to the current error. The I gain accumulates past errors to solve steady-state offset. The D gain predicts future error to dampen oscillation. Tuning requires increasing P until oscillation starts, then adding D to dampen it, and I to lock it in.',
    example: 'class PID {\n  update(target, current, dt) {\n    const error = target - current;\n    this.integral += error * dt;\n    const derivative = (error - this.prevError) / dt;\n    this.prevError = error;\n    return (error * this.kp) + (this.integral * this.ki) + (derivative * this.kd);\n  }\n}',
    task: 'Explain how derivative gain D acts to prevent overshoot, and why too high a D value introduces jitter from sensor noise amplification.',
    resources: [
      { url: 'https://en.wikipedia.org/wiki/PID_controller', title: 'PID Controller Guide' }
    ]
  },
  electronics: {
    type: 'CONCEPT',
    objective: 'Understand ESC calibration, power distribution networks, and battery discharge curves.',
    why: 'Incorrect power delivery causes brownouts that reset the flight controller mid-air.',
    explanation: 'Drones draw massive currents. Battery C-rating determines safe maximum continuous current output. Electronic Speed Controllers (ESCs) convert the battery DC to 3-phase AC signals using MOSFET switches.',
    example: 'Required Battery C-Rating = Max Motor Current * 4 / Battery Capacity (Ah)\nExample: 30A motors * 4 = 120A. For a 1.5Ah pack, C = 120 / 1.5 = 80C minimum.',
    task: 'A drone draws 40A per motor at max throttle. You have a 2200mAh battery rated at 45C. Calculate total current capacity and determine if this battery can safely support full throttle flight.',
    resources: [
      { url: 'https://oscarliang.com/lipo-battery-guide/', title: 'LiPo Battery Selection Guide' }
    ]
  },
  programming: {
    type: 'CONCEPT',
    objective: 'Implement low-level interrupt-driven sensor polling threads and scheduling loops.',
    why: 'State estimation must run at a constant, high frequency (e.g. 400Hz or 1kHz) to maintain flight stability.',
    explanation: 'A standard flight controller loop runs on a timer interrupt. If other processes block the CPU, jitter is introduced into the time delta (dt), invalidating state prediction equations.',
    example: 'void loop() {\n  static uint32_t lastMicro = 0;\n  uint32_t now = micros();\n  if (now - lastMicro >= 2500) { // 400Hz\n    lastMicro = now;\n    readSensors();\n    runStateEstimation();\n    updatePID();\n    writeMotors();\n  }\n}',
    task: 'Explain why floating-point operations can cause loop delays on microcontrollers without hardware FPUs, and how using fixed-point math can optimize update loops.',
    resources: [
      { url: 'https://github.com/betaflight/betaflight', title: 'BetaFlight Open Source Firmware' }
    ]
  },
  ai_vision: {
    type: 'CONCEPT',
    objective: 'Build real-time computer vision pipelines for tracking and collision avoidance.',
    why: 'Visual inputs allow navigation in GPS-denied environments but introduce severe processing latency.',
    explanation: 'Using OpenCV, you convert frames to HSV color space, apply color thresholds to locate trackers, and find contours. Offloading processing or downscaling frames is required to sustain 30FPS on edge micro-processors.',
    example: 'import cv2\n\ndef get_target_center(frame):\n    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)\n    mask = cv2.inRange(hsv, (35, 50, 50), (85, 255, 255))\n    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)\n    if contours:\n        c = max(contours, key=cv2.contourArea)\n        M = cv2.moments(c)\n        if M[\"m00\"] != 0:\n            return int(M[\"m10\"] / M[\"m00\"]), int(M[\"m01\"] / M[\"m00\"])\n    return None',
    task: 'Explain why color-based thresholding is highly sensitive to outdoor ambient lighting changes, and suggest an alternative feature extraction approach (such as optical flow or edge templates).',
    resources: [
      { url: 'https://docs.opencv.org/', title: 'OpenCV Documentation' }
    ]
  },
  embedded: {
    type: 'CONCEPT',
    objective: 'Configure hardware registers, SPI/I2C communication buses, and sensor registers.',
    why: 'Improper communication protocols introduce read latency or packet drops.',
    explanation: 'Sensors (like MPU6000 IMUs) communicate over SPI or I2C. SPI is preferred for flight control because of its higher speeds (up to 20MHz) compared to I2C (400kHz or 3.4MHz). DMA (Direct Memory Access) allows the hardware to transfer sensor data directly to RAM without CPU intervention.',
    example: 'spi_transfer_dma(MPU6000_SPI, tx_buf, rx_buf, len, sensor_read_complete_callback);',
    task: 'Explain how SPI chip select lines coordinate communication with multiple sensors on the same bus, and why signal reflection requires impedance matching resistors.',
    resources: [
      { url: 'https://en.wikipedia.org/wiki/Serial_Peripheral_Interface', title: 'SPI Communication Standard' }
    ]
  }
};

router.get('/current', authMiddleware, async (req, res) => {
  const userId = req.userId;
  const mission = db.missions.findByUserId(userId);
  if (!mission) {
    return res.status(404).json({ success: false, message: 'No active mission configured' });
  }
  res.json({ mission });
});

router.post('/checkpoint', authMiddleware, async (req, res) => {
  const userId = req.userId;
  const { answers = [] } = req.body || {};

  // Retrieve user records
  const user = db.users.find(u => u.id === userId);
  const graph = db.graphs.findByUserId(userId);
  const mission = db.missions.findByUserId(userId);
  const journey = db.journeys.findByUserId(userId);

  if (!user || !graph || !mission || !journey) {
    return res.status(400).json({ success: false, message: 'User state not initialized' });
  }

  // Calculate grading details
  const correct = answers.filter(a => a?.correct).length;
  const score = answers.length ? Math.round((correct / answers.length) * 100) : 0;
  
  const activeNodeId = mission.gapNode;
  const targetNode = graph.nodes.find(n => n.id === activeNodeId);
  const previousState = targetNode ? targetNode.state : null;

  // Track event logs in database
  const attempt = {
    userId,
    conceptId: activeNodeId,
    answers,
    score,
    timestamp: new Date().toISOString()
  };
  await db.attempts.save(attempt);

  // Bounded Mastery adaptation rules
  if (targetNode) {
    if (score >= 70) {
      targetNode.state = 'STRONG';
    } else if (score >= 40) {
      targetNode.state = 'IN_PROGRESS';
    } else {
      targetNode.state = 'GAP';
    }
  }

  // Record active misconception if score is low
  const misconceptionsList = [];
  if (score < 70) {
    const desc = 'Prerequisite gap: Kalman gain R covariance tuning is unoptimized. Ensure to double check sensor specification sheets before choosing static variance coefficients.';
    misconceptionsList.push(desc);
    
    await db.misconceptions.save({
      id: `mc_${Date.now()}`,
      userId,
      conceptId: activeNodeId,
      conceptLabel: targetNode?.label || 'Target Concept',
      description: desc,
      status: 'ACTIVE',
      detectedAt: new Date().toISOString()
    });
  } else {
    // If score is high, resolve any active misconceptions for this concept
    const userMisconceptions = db.misconceptions.filterByUserId(userId);
    const activeMc = userMisconceptions.find(m => m.conceptId === activeNodeId && m.status === 'ACTIVE');
    if (activeMc) {
      activeMc.status = 'RESOLVED';
      activeMc.resolvedAt = new Date().toISOString();
      await db.misconceptions.save(activeMc);
    }
  }

  // Prerequisite unlocks: change LOCKED nodes to GAP if all parents are STRONG
  graph.nodes.forEach(node => {
    if (node.state === 'LOCKED') {
      const incomingEdges = graph.edges.filter(edge => edge[1] === node.id);
      const allParentsMastered = incomingEdges.length > 0 && incomingEdges.every(edge => {
        const parent = graph.nodes.find(n => n.id === edge[0]);
        return parent && parent.state === 'STRONG';
      });
      if (allParentsMastered) {
        node.state = 'GAP';
      }
    }
  });

  // Calculate new stats
  const totalNodes = graph.nodes.length;
  const strongNodes = graph.nodes.filter(n => n.state === 'STRONG').length;
  const inProgressNodes = graph.nodes.filter(n => n.state === 'IN_PROGRESS').length;
  const gapNodes = graph.nodes.filter(n => n.state === 'GAP').length;
  const lockedNodes = graph.nodes.filter(n => n.state === 'LOCKED').length;

  journey.conceptsMastered = strongNodes;
  journey.inProgress = inProgressNodes;
  journey.gapsIdentified = gapNodes;
  journey.locked = lockedNodes;
  // Bounded progress formula
  journey.progressPct = Math.min(100, Math.round(((strongNodes + inProgressNodes * 0.5) / totalNodes) * 100));

  // Determine next best mission
  const nextGap = graph.nodes.find(n => n.state === 'GAP' && n.id !== activeNodeId) || 
                  graph.nodes.find(n => n.state === 'UNEXPLORED') ||
                  graph.nodes.find(n => n.state === 'IN_PROGRESS' && n.id !== activeNodeId);
                  
  if (nextGap) {
    const details = MISSION_CATALOG[nextGap.id] || {
      type: 'CONCEPT',
      objective: `Master the key concepts and applications of ${nextGap.label}.`,
      why: 'This concept forms a core building block of your learning target.',
      explanation: 'Detailed concept analysis and physical constraints study is required.',
      example: '// Practical implementation standard guide',
      task: 'Provide a brief summary of this topic and explain the main engineering trade-offs.',
      resources: []
    };
    mission.gapNode = nextGap.id;
    mission.title = `Master Your ${nextGap.label} Gap`;
    mission.focus = nextGap.label;
    mission.recommendedMinutes = 20;
    mission.type = details.type;
    mission.objective = details.objective;
    mission.why = details.why;
    mission.explanation = details.explanation;
    mission.example = details.example;
    mission.task = details.task;
    mission.resources = details.resources;
  } else {
    mission.title = 'Review Flight System Core';
    mission.focus = 'System Overview';
    mission.recommendedMinutes = 15;
    mission.gapNode = null;
    mission.type = 'REVIEW';
    mission.objective = 'Verify baseline stability, calibration values, and system covariance constraints.';
    mission.why = 'Ensuring total system calibration maintains long term flight capabilities and structural safety.';
    mission.explanation = 'Review your previous milestones and concepts to solidify your learning foundations.';
    mission.example = '// End-to-end system validation';
    mission.task = 'Review the system dashboard and make sure all concepts show master status.';
    mission.resources = [];
  }

  // Shift timeline steps
  if (journey.steps && journey.steps.length > 2) {
    journey.steps[0].phase = 'COMPLETED';
    journey.steps[1].phase = 'CURRENT';
    journey.steps[2].phase = 'UP NEXT';
  }

  // Award XP and evaluate level-up
  const xpGained = score >= 70 ? 200 : 80;
  user.xp += xpGained;
  user.level = 1 + Math.floor(user.xp / 400);
  user.streak += 1;

  // Persist all updates transactional-style
  await db.users.save(user);
  await db.graphs.save(graph);
  await db.missions.save(mission);
  await db.journeys.save(journey);

  res.json({
    success: true,
    score,
    misconceptions: misconceptionsList,
    stateDelta: { [activeNodeId]: targetNode ? targetNode.state : 'IN_PROGRESS' },
    levelUp: user.level,
    xpGained
  });
});

export default router;
