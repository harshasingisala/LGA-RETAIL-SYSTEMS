import { Router } from 'express';
import { db } from '../data/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// Returns everything the dashboard needs in one call.
router.get('/dashboard', authMiddleware, async (req, res) => {
  const userId = req.userId;

  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User profile not found' });
  }

  const goal = db.goals.findByUserId(userId);
  const graph = db.graphs.findByUserId(userId);
  
  if (!goal || !graph) {
    return res.json({
      success: false,
      message: 'No active Knowledge Universe found. Redirect to onboarding.',
      redirectOnboarding: true
    });
  }

  const mission = db.missions.findByUserId(userId);
  const journey = db.journeys.findByUserId(userId);
  const learningDNA = db.learningDNA.filterByUserId(userId);
  const misconceptions = db.misconceptions.filterByUserId(userId).filter(m => m.status === 'ACTIVE');

  // Muted, premium default constants for insights
  const insightOfTheDay = {
    headline: 'Prerequisite consolidation increases stability.',
    sub: 'Unlock advanced nodes by securing base layers first.'
  };

  const quote = {
    text: 'Information is not knowledge. The only source of knowledge is experience.',
    author: 'Albert Einstein'
  };

  res.json({
    user: { id: user.id, name: user.name, level: user.level, xp: user.xp, streak: user.streak },
    goal: { title: goal.title, raw: goal.raw },
    graph,
    mission,
    journey,
    learningDNA,
    insightOfTheDay,
    quote,
    misconceptions
  });
});

export default router;
