import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../data/db.js';

const router = Router();
const SECRET = process.env.JWT_SECRET || 'nexus-dev-secret';

// Helper to bootstrap return properties
function getBootstrapInfo(userId) {
  const goal = db.goals.findByUserId(userId);
  return {
    hasExistingGoal: !!goal,
  };
}

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  
  // Dev mode credentials lookup
  let user = db.users.find(u => u.email === email);
  
  if (!user) {
    // If it's the seed user, automatically register him in db
    if (email === 'arjun@nexus.dev' && password === 'nexus') {
      user = {
        id: 'u_arjun',
        email: 'arjun@nexus.dev',
        name: 'Arjun Varma',
        level: 12,
        xp: 2450,
        streak: 12,
      };
      await db.users.save(user);

      // Seed his goal and graph in the db so he resumes cleanly
      await db.goals.save({
        userId: 'u_arjun',
        id: 'g_drone',
        title: 'Build a Drone',
        raw: 'I want to build a drone',
        createdAt: '2026-06-20T09:00:00Z'
      });

      await db.graphs.save({
        userId: 'u_arjun',
        goalId: 'g_drone',
        nodes: [
          { id: 'mathematics',    label: 'Mathematics',     sub: 'Vectors, Calculus, Linear Algebra', state: 'STRONG',      x: -0.55, y: -0.45 },
          { id: 'physics',        label: 'Physics',         sub: 'Forces, Motion, Aerodynamics',      state: 'STRONG',      x:  0.15, y: -0.55 },
          { id: 'electronics',    label: 'Electronics',     sub: 'Motors, ESC, Batteries',            state: 'IN_PROGRESS', x:  0.65, y: -0.25 },
          { id: 'programming',    label: 'Programming',     sub: 'Control Logic, Algorithms',         state: 'IN_PROGRESS', x: -0.75, y:  0.05 },
          { id: 'ai_vision',      label: 'AI & Vision',     sub: 'Computer Vision, Object Detection', state: 'UNEXPLORED',  x: -0.45, y:  0.55 },
          { id: 'control_systems',label: 'Control Systems', sub: 'PID, Stability, Feedback',          state: 'IN_PROGRESS', x:  0.05, y:  0.60 },
          { id: 'embedded',       label: 'Embedded Systems',sub: 'Microcontrollers, Sensors, RTOS',   state: 'IN_PROGRESS', x:  0.60, y:  0.40 },
          { id: 'sensor_fusion',  label: 'Sensor Fusion',   sub: 'Kalman Filter',                     state: 'GAP',         x:  0.80, y:  0.10 },
        ],
        edges: [
          ['mathematics', 'physics'],
          ['mathematics', 'programming'],
          ['physics', 'electronics'],
          ['physics', 'control_systems'],
          ['electronics', 'embedded'],
          ['electronics', 'sensor_fusion'],
          ['programming', 'ai_vision'],
          ['programming', 'control_systems'],
          ['control_systems', 'embedded'],
          ['embedded', 'sensor_fusion'],
          ['ai_vision', 'control_systems'],
        ]
      });

      await db.missions.save({
        userId: 'u_arjun',
        id: 'm_kalman',
        title: 'Master Your Sensor Fusion Gap',
        type: 'CONCEPT',
        focus: 'Kalman Filter',
        recommendedMinutes: 25,
        gapNode: 'sensor_fusion',
        objective: 'Understand how the Kalman Filter fuses noisy sensor data from accelerometers and gyroscopes to produce a stable, accurate estimate of drone orientation and position.',
        why: 'Without reliable sensor fusion, your drone cannot maintain stable flight. Every control decision — throttle, roll, pitch, yaw — depends on accurate state estimation. A miscalibrated filter causes oscillation, drift, or catastrophic crashes.',
        explanation: `The Kalman Filter is a recursive algorithm that continuously estimates the true state of a system from noisy measurements. For a drone, this means estimating actual position, velocity, and orientation from imperfect IMU data.

It operates in two phases: Prediction and Update. During Prediction, the filter uses a physics model to project forward — where should the drone be now, based on what we knew a moment ago? During Update, it incorporates incoming sensor measurements, weighted by how much it trusts them relative to the prediction.

The key insight is the Kalman Gain K, which dynamically balances trust between the prediction and measurement. High measurement noise (high R) pushes K low — trust the model more. High process noise (high Q) pushes K high — trust fresh measurements more.

For drone flight, typical sensor noise sources include:
— Gyroscope drift: Small bias accumulated over time, causing yaw to drift even at rest.
— Accelerometer vibration: High-frequency motor vibrations contaminate raw accelerometer readings.
— GPS jitter: Outdoor positioning systems have 1-5 meter position noise.

Proper Kalman tuning means matching Q and R to your actual hardware characteristics.`,
        example: `// 1D Kalman Filter in JavaScript
let x = 0;    // estimated state
let P = 1;    // estimate uncertainty
const Q = 0.001;  // process noise (trust model)
const R = 0.1;    // measurement noise (trust sensor)

function kalmanUpdate(measurement) {
  // Prediction step (simplified, no control input)
  P = P + Q;

  // Update step
  const K = P / (P + R);  // Kalman Gain
  x = x + K * (measurement - x);
  P = (1 - K) * P;

  return x;
}

// Simulated usage:
for (let i = 0; i < 10; i++) {
  const noisyMeasurement = 1.0 + (Math.random() - 0.5) * 0.5;
  console.log('Filtered estimate:', kalmanUpdate(noisyMeasurement).toFixed(4));
}`,
        task: 'Given a gyroscope that drifts at 0.03°/s and an accelerometer with ±0.5g noise from motor vibration: Should you set R high or low? Should Q be higher or lower than R? Describe in 2-3 sentences why your tuning choice prevents drift accumulation while still tracking real motion.',
        resources: [
          { url: 'https://en.wikipedia.org/wiki/Kalman_filter', title: 'Kalman Filter — Wikipedia' },
          { url: 'https://www.bzarg.com/p/how-a-kalman-filter-works-in-pictures/', title: 'How a Kalman Filter Works, In Pictures' },
        ],
      });

      await db.journeys.save({
        userId: 'u_arjun',
        progressPct: 48,
        conceptsMastered: 2,
        inProgress: 5,
        gapsIdentified: 1,
        locked: 0,
        steps: [
          { id: 's1', phase: 'COMPLETED', title: 'Understand Flight Dynamics',   minutes: 8  },
          { id: 's2', phase: 'CURRENT',   title: 'Sensor Fusion Fundamentals',   minutes: 15 },
          { id: 's3', phase: 'UP NEXT',   title: 'Implement Kalman Filter',      minutes: 20 },
          { id: 's4', phase: 'THEN',      title: 'Integrate & Test Your System', minutes: 15 },
          { id: 's5', phase: 'FINISH',    title: 'Autonomous Navigation Test',   minutes: 10 },
        ]
      });

      await db.learningDNA.saveAll('u_arjun', [
        { id: 'd1', text: 'You learn best through hands-on experimentation.' },
        { id: 'd2', text: 'You tend to rush into advanced topics before prerequisites.' },
        { id: 'd3', text: 'You perform stronger in visual explanations.' },
        { id: 'd4', text: 'Concepts stick better with short, focused sessions.' },
      ]);
      await db.misconceptions.save({
        id: 'mc_arjun_sensor',
        userId: 'u_arjun',
        conceptId: 'sensor_fusion',
        conceptLabel: 'Sensor Fusion',
        description: 'You currently assume sensor noise covariance R can be adjusted dynamically in flight based on output drift. In physical systems, R represents static sensor hardware noise characteristics and should remain constant. Drift must be resolved by adjusting process covariance Q or bias states.',
        status: 'ACTIVE',
        detectedAt: '2026-07-01T12:00:00Z'
      });
    } else {
      // Auto-register any new login requests for easy hackathon testing
      user = {
        id: `u_${Date.now()}`,
        email: email || 'guest@nexus.dev',
        name: (email || 'Guest').split('@')[0],
        level: 1,
        xp: 0,
        streak: 1,
      };
      await db.users.save(user);
    }
  }

  const token = jwt.sign({ sub: user.id, email: user.email }, SECRET, { expiresIn: '7d' });
  const bootstrap = getBootstrapInfo(user.id);

  res.json({
    success: true,
    token,
    hasExistingGoal: bootstrap.hasExistingGoal,
    user,
  });
});

router.post('/signup', async (req, res) => {
  const { email } = req.body || {};
  
  const user = {
    id: `u_${Date.now()}`,
    email: email || 'guest@nexus.dev',
    name: (email || 'Guest').split('@')[0],
    level: 1,
    xp: 0,
    streak: 1,
  };
  await db.users.save(user);

  const token = jwt.sign({ sub: user.id, email: user.email }, SECRET, { expiresIn: '7d' });

  res.json({
    success: true,
    token,
    hasExistingGoal: false,
    user,
  });
});

export default router;
