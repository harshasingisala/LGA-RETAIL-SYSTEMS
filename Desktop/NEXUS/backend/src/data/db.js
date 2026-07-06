import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');

// Initialize database file if it doesn't exist
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({
    users: [],
    goals: [],
    graphs: [],
    profiles: [],
    missions: [],
    journeys: [],
    misconceptions: [],
    learningDNA: [],
    attempts: []
  }, null, 2));
}

// Fully synchronous atomic write
function writeDbSync(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function readDb() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read db.json, returning empty structure', err);
    return {
      users: [],
      goals: [],
      graphs: [],
      profiles: [],
      missions: [],
      journeys: [],
      misconceptions: [],
      learningDNA: [],
      attempts: []
    };
  }
}

export const db = {
  users: {
    find: (predicate) => readDb().users.find(predicate),
    filter: (predicate) => readDb().users.filter(predicate),
    save: (user) => {
      const data = readDb();
      const idx = data.users.findIndex(u => u.id === user.id);
      if (idx >= 0) data.users[idx] = user;
      else data.users.push(user);
      writeDbSync(data);
      return Promise.resolve(user);
    }
  },

  profiles: {
    findByUserId: (userId) => readDb().profiles.find(p => p.userId === userId),
    save: (profile) => {
      const data = readDb();
      const idx = data.profiles.findIndex(p => p.userId === profile.userId);
      if (idx >= 0) data.profiles[idx] = profile;
      else data.profiles.push(profile);
      writeDbSync(data);
      return Promise.resolve(profile);
    }
  },

  goals: {
    findByUserId: (userId) => readDb().goals.find(g => g.userId === userId),
    save: (goal) => {
      const data = readDb();
      const idx = data.goals.findIndex(g => g.userId === goal.userId);
      if (idx >= 0) data.goals[idx] = goal;
      else data.goals.push(goal);
      writeDbSync(data);
      return Promise.resolve(goal);
    }
  },

  graphs: {
    findByUserId: (userId) => readDb().graphs.find(g => g.userId === userId),
    save: (graph) => {
      const data = readDb();
      const idx = data.graphs.findIndex(g => g.userId === graph.userId);
      if (idx >= 0) data.graphs[idx] = graph;
      else data.graphs.push(graph);
      writeDbSync(data);
      return Promise.resolve(graph);
    }
  },

  missions: {
    findByUserId: (userId) => readDb().missions.find(m => m.userId === userId),
    save: (mission) => {
      const data = readDb();
      const idx = data.missions.findIndex(m => m.userId === mission.userId);
      if (idx >= 0) data.missions[idx] = mission;
      else data.missions.push(mission);
      writeDbSync(data);
      return Promise.resolve(mission);
    }
  },

  journeys: {
    findByUserId: (userId) => readDb().journeys.find(j => j.userId === userId),
    save: (journey) => {
      const data = readDb();
      const idx = data.journeys.findIndex(j => j.userId === journey.userId);
      if (idx >= 0) data.journeys[idx] = journey;
      else data.journeys.push(journey);
      writeDbSync(data);
      return Promise.resolve(journey);
    }
  },

  learningDNA: {
    filterByUserId: (userId) => readDb().learningDNA.filter(d => d.userId === userId),
    saveAll: (userId, dnaList) => {
      const data = readDb();
      const clean = data.learningDNA.filter(d => d.userId !== userId);
      dnaList.forEach(d => { d.userId = userId; clean.push(d); });
      data.learningDNA = clean;
      writeDbSync(data);
      return Promise.resolve(dnaList);
    }
  },

  misconceptions: {
    filterByUserId: (userId) => readDb().misconceptions.filter(m => m.userId === userId),
    save: (misconception) => {
      const data = readDb();
      const idx = data.misconceptions.findIndex(m => m.id === misconception.id);
      if (idx >= 0) data.misconceptions[idx] = misconception;
      else data.misconceptions.push(misconception);
      writeDbSync(data);
      return Promise.resolve(misconception);
    }
  },

  attempts: {
    filterByUserId: (userId) => readDb().attempts.filter(a => a.userId === userId),
    save: (attempt) => {
      const data = readDb();
      data.attempts.push({ ...attempt, createdAt: new Date().toISOString() });
      writeDbSync(data);
      return Promise.resolve(attempt);
    }
  }
};
