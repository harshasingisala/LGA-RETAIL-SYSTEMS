const API_BASE = 'http://localhost:4000/api';

function getToken(): string | null {
  return localStorage.getItem('nexus_token');
}

export function saveAuth(token: string, user: any) {
  localStorage.setItem('nexus_token', token);
  localStorage.setItem('nexus_user', JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem('nexus_token');
  localStorage.removeItem('nexus_user');
  localStorage.removeItem('nexus_last_result');
}

export function getSavedUser(): any | null {
  try {
    const u = localStorage.getItem('nexus_user');
    return u ? JSON.parse(u) : null;
  } catch { return null; }
}

export function saveLastResult(result: any) {
  localStorage.setItem('nexus_last_result', JSON.stringify(result));
}

export function getLastResult(): any | null {
  try {
    const r = localStorage.getItem('nexus_last_result');
    return r ? JSON.parse(r) : null;
  } catch { return null; }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  requiresAuth = true
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (requiresAuth) {
    const token = getToken();
    if (!token) throw new ApiError(401, 'Not authenticated');
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers as Record<string, string> || {}) },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(res.status, data.message || `Request failed: ${res.status}`);
  }

  return data as T;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// ── Auth ────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    request<{ success: boolean; token: string; hasExistingGoal: boolean; user: any }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) },
      false
    ),

  signup: (email: string) =>
    request<{ success: boolean; token: string; hasExistingGoal: boolean; user: any }>(
      '/auth/signup',
      { method: 'POST', body: JSON.stringify({ email }) },
      false
    ),
};

// ── Goal ────────────────────────────────────────────────────────
export const goalApi = {
  compile: (goal: string, onboarding: any) =>
    request<{
      success: boolean;
      goal: any;
      graph: any;
      questions: any[];
    }>('/goal/compile', {
      method: 'POST',
      body: JSON.stringify({ goal, onboarding }),
    }),
};

// ── Universe ────────────────────────────────────────────────────
export const universeApi = {
  getDashboard: () =>
    request<{
      user: any;
      goal: any;
      graph: any;
      mission: any;
      journey: any;
      learningDNA: any[];
      insightOfTheDay: any;
      quote: any;
      redirectOnboarding?: boolean;
    }>('/universe/dashboard'),
};

// ── Mission ─────────────────────────────────────────────────────
export const missionApi = {
  getCurrent: () =>
    request<{ mission: any }>('/mission/current'),

  submitCheckpoint: (answers: { questionId: string; answer: string; correct: boolean }[]) =>
    request<{
      success: boolean;
      score: number;
      misconceptions: string[];
      stateDelta: Record<string, string>;
      levelUp: number;
      xpGained: number;
    }>('/mission/checkpoint', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),
};
