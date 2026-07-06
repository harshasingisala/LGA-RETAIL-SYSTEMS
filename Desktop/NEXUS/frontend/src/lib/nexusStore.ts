import { learningDomains, type DomainKey, type LearningDomain } from './learningData';

type CalibrationAnswer = {
  questionId: string;
  selectedIndex: number;
  confidence: 1 | 2 | 3;
  correct: boolean;
  concept: string;
};

type UniverseState = {
  domainKey: DomainKey;
  domainTitle: string;
  goal: string;
  onboarding: Record<string, string>;
  graph: { nodes: any[]; edges: [string, string][] };
  mission: any;
  journey: any;
  learningDNA: any[];
  quote: any;
};

const STORAGE = {
  domain: 'nexus_domain',
  goal: 'nexus_goal',
  onboarding: 'nexus_onboarding',
  universe: 'nexus_universe',
  calibration: 'nexus_calibration',
  lastResult: 'nexus_last_result',
};

function getDomainByKey(key?: DomainKey): LearningDomain | null {
  if (!key) return null;
  return learningDomains[key] || null;
}

export function saveSelectedDomain(key: DomainKey | null) {
  if (key) {
    localStorage.setItem(STORAGE.domain, key);
  } else {
    localStorage.removeItem(STORAGE.domain);
  }
}

export function getSelectedDomain(): DomainKey | null {
  const value = localStorage.getItem(STORAGE.domain);
  return value ? (value as DomainKey) : null;
}

export function saveGoalText(goal: string) {
  localStorage.setItem(STORAGE.goal, goal);
}

export function getGoalText(): string {
  return localStorage.getItem(STORAGE.goal) || '';
}

export function saveOnboarding(answers: Record<string, string>) {
  localStorage.setItem(STORAGE.onboarding, JSON.stringify(answers));
}

export function getOnboarding(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE.onboarding) || '{}');
  } catch {
    return {};
  }
}

export function getStoredUniverse(): UniverseState | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE.universe) || 'null');
  } catch {
    return null;
  }
}

export function saveUniverse(universe: UniverseState) {
  localStorage.setItem(STORAGE.universe, JSON.stringify(universe));
}

export function saveCalibrationAnswers(answers: CalibrationAnswer[]) {
  localStorage.setItem(STORAGE.calibration, JSON.stringify(answers));
}

export function getCalibrationAnswers(): CalibrationAnswer[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE.calibration) || '[]');
  } catch {
    return [];
  }
}

function resolveStateFromAnswer(current: any, answer: CalibrationAnswer): "STRONG" | "IN_PROGRESS" | "GAP" | "LOCKED" | "UNEXPLORED" | "MISCONCEPTION" {
  if (answer.correct) {
    if (answer.confidence === 3) return 'STRONG';
    return 'IN_PROGRESS';
  }
  if (!answer.correct) {
    if (answer.confidence === 3) return 'MISCONCEPTION';
    return 'GAP';
  }
  return current;
}

export function buildUniverseFromDomain(domainKey: DomainKey, goal: string, onboarding: Record<string, string>, calibrationAnswers: CalibrationAnswer[] = []): UniverseState {
  const domain = getDomainByKey(domainKey);
  if (!domain) {
    throw new Error('Unknown domain selected');
  }

  const nodes = domain.concepts.map(node => ({ ...node }));
  const answersByConcept = calibrationAnswers.reduce<Record<string, CalibrationAnswer[]>>((acc, answer) => {
    acc[answer.concept] = acc[answer.concept] || [];
    acc[answer.concept].push(answer);
    return acc;
  }, {});

  const updatedNodes = nodes.map(node => {
    const answers = answersByConcept[node.id] || [];
    if (!answers.length) return node;
    let state = node.state;
    answers.forEach(answer => {
      state = resolveStateFromAnswer(state, answer);
    });
    return { ...node, state };
  });

  const activeMission = domain.missions[0] || null;
  const totalNodes = updatedNodes.length;
  const strong = updatedNodes.filter(n => n.state === 'STRONG').length;
  const inProgress = updatedNodes.filter(n => n.state === 'IN_PROGRESS').length;
  const gap = updatedNodes.filter(n => n.state === 'GAP').length;
  const locked = updatedNodes.filter(n => n.state === 'LOCKED').length;

  const journey = {
    progressPct: Math.min(100, Math.round(((strong + inProgress * 0.6) / totalNodes) * 100)),
    conceptsMastered: strong,
    inProgress,
    gapsIdentified: gap,
    locked,
    steps: [
      { id: 's1', phase: 'CURRENT', title: `Master ${activeMission?.focus || domain.title}`, minutes: activeMission?.recommendedMinutes || 18 },
      { id: 's2', phase: 'UP NEXT', title: 'Secure prerequisite foundations', minutes: 22 },
      { id: 's3', phase: 'THEN', title: 'Expand your concept map', minutes: 18 },
      { id: 's4', phase: 'FINISH', title: 'Stabilize new knowledge', minutes: 15 },
    ],
  };

  return {
    domainKey,
    domainTitle: domain.title,
    goal,
    onboarding,
    graph: { nodes: updatedNodes, edges: domain.edges },
    mission: activeMission,
    journey,
    learningDNA: [
      { id: 'dna_1', text: `Your ${onboarding?.experienceLevel || 'self-guided'} track is optimized for clarity.` },
      { id: 'dna_2', text: 'NEXUS will prioritize concept gaps in the first mission.' },
      { id: 'dna_3', text: 'Short, focused sessions are aligned to your paced progress.' },
    ],
    quote: { text: 'Information is not knowledge. The only source of knowledge is experience.', author: 'Albert Einstein' },
  };
}

export function buildCalibrationQuestions(domainKey: DomainKey) {
  const domain = getDomainByKey(domainKey);
  return domain ? domain.calibrationQuestions : [];
}

export function buildCheckpointQuestions(domainKey: DomainKey) {
  const domain = getDomainByKey(domainKey);
  return domain ? domain.checkpointQuestions : [];
}

export function buildDomainList() {
  return Object.values(learningDomains);
}

export function mapCalibrationAnswer(question: any, selectedIndex: number, confidence: 1 | 2 | 3) {
  return {
    questionId: question.id,
    answer: question.options[selectedIndex] || '',
    correct: selectedIndex === question.correctIndex,
    confidence,
    concept: question.concept,
  };
}

export function saveLastResult(result: any) {
  localStorage.setItem(STORAGE.lastResult, JSON.stringify(result));
}

export function getLastResult(): any {
  try {
    return JSON.parse(localStorage.getItem(STORAGE.lastResult) || 'null');
  } catch {
    return null;
  }
}

export const nexusStore = {
  getSelectedDomain,
  saveSelectedDomain,
  saveGoalText,
  getGoalText,
  saveOnboarding,
  getOnboarding,
  getStoredUniverse,
  saveUniverse,
  saveCalibrationAnswers,
  getCalibrationAnswers,
  buildUniverseFromDomain,
  buildCalibrationQuestions,
  buildCheckpointQuestions,
  buildDomainList,
  mapCalibrationAnswer,
  saveLastResult,
  getLastResult,
};
