// Seed data matching the dashboard reference. Swap for a DB later.

export const users = [
  {
    id: 'u_arjun',
    email: 'arjun@nexus.dev',
    password: 'nexus',
    name: 'Arjun Varma',
    level: 12,
    xp: 2450,
    streak: 12,
    hasExistingGoal: true,
    avatarUrl: null,
  },
];

export const goal = {
  id: 'g_drone',
  userId: 'u_arjun',
  title: 'Build a Drone',
  raw: 'I want to build a drone',
  createdAt: '2026-06-20T09:00:00Z',
};

// Concept graph for the Universe. Positions are on a unit disc; frontend scales.
export const conceptGraph = {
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
  ],
};

export const mission = {
  id: 'm_kalman',
  title: 'Master Your Sensor Fusion Gap',
  focus: 'Kalman Filter',
  recommendedMinutes: 25,
  gapNode: 'sensor_fusion',
};

export const journey = {
  progressPct: 48,
  conceptsMastered: 23,
  inProgress: 11,
  gapsIdentified: 4,
  locked: 7,
  steps: [
    { id: 's1', phase: 'COMPLETED', title: 'Understand Flight Dynamics',   minutes: 8  },
    { id: 's2', phase: 'CURRENT',   title: 'Sensor Fusion Fundamentals',   minutes: 15 },
    { id: 's3', phase: 'UP NEXT',   title: 'Implement Kalman Filter',      minutes: 20 },
    { id: 's4', phase: 'THEN',      title: 'Integrate & Test Your System', minutes: 15 },
    { id: 's5', phase: 'FINISH',    title: 'Autonomous Navigation Test',   minutes: 10 },
  ],
};

export const learningDNA = [
  { id: 'd1', icon: 'hands',   text: 'You learn best through hands-on experimentation.' },
  { id: 'd2', icon: 'rush',    text: 'You tend to rush into advanced topics before prerequisites.' },
  { id: 'd3', icon: 'visual',  text: 'You perform stronger in visual explanations.' },
  { id: 'd4', icon: 'focus',   text: 'Concepts stick better with short, focused sessions.' },
];

export const insightOfTheDay = {
  headline: 'Consistency builds mastery.',
  sub: 'Small steps, every day.',
};

export const quote = {
  text: 'The beautiful part of learning is that no one can take it away from you.',
  author: 'B.B. King',
};
