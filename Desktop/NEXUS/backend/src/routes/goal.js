import { Router } from 'express';
import { db } from '../data/db.js';
import { generateDecomposition } from '../lib/gemini.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.post('/compile', authMiddleware, async (req, res) => {
  const { goal, onboarding } = req.body || {};
  const userId = req.userId;

  if (!goal) {
    return res.status(400).json({ success: false, message: 'Goal description is required' });
  }

  try {
    // Generate the decomposition using Gemini AI or robust fallback
    const compiled = await generateDecomposition(goal);

    // 1. Persist the Goal
    const savedGoal = await db.goals.save({
      userId,
      id: `g_${Date.now()}`,
      title: goal.length > 50 ? goal.substring(0, 50) + '...' : goal,
      raw: goal,
      createdAt: new Date().toISOString()
    });

    // 2. Persist the Concept Graph
    const savedGraph = await db.graphs.save({
      userId,
      goalId: savedGoal.id,
      nodes: compiled.nodes,
      edges: compiled.edges
    });

    // 3. Initialize default journey steps based on generated graph nodes
    const entryNodes = compiled.nodes.filter(n => n.state === 'GAP' || n.state === 'IN_PROGRESS');
    const firstNode = entryNodes[0] || compiled.nodes[0];
    
    const initialJourney = {
      userId,
      progressPct: 0,
      conceptsMastered: 0,
      inProgress: entryNodes.length,
      gapsIdentified: compiled.nodes.filter(n => n.state === 'GAP').length,
      locked: compiled.nodes.filter(n => n.state === 'LOCKED').length,
      steps: [
        { id: 's1', phase: 'CURRENT', title: `Master ${firstNode?.label || 'Basics'}`, minutes: 15 },
        { id: 's2', phase: 'UP NEXT', title: 'Expand Prerequisite Gaps', minutes: 20 },
        { id: 's3', phase: 'THEN', title: 'Integrate Core Concepts', minutes: 25 },
        { id: 's4', phase: 'FINISH', title: 'Complete Goal Milestones', minutes: 30 }
      ]
    };
    await db.journeys.save(initialJourney);

    // 4. Initialize Learning DNA profile based on onboarding preferences
    const levelStr = onboarding?.experienceLevel || 'Beginner';
    const dnaList = [
      { id: 'dna1', text: `You are calibrated for a ${onboarding?.weeklyTime || '5-8 hours/week'} learning velocity.` },
      { id: 'dna2', text: `Your starting profile matches the "${levelStr}" experience track.` },
      { id: 'dna3', text: 'You perform stronger with interactive simulation check points.' },
      { id: 'dna4', text: 'NEXUS will prioritize stabilizing prerequisite nodes first.' }
    ];
    await db.learningDNA.saveAll(userId, dnaList);

    // 5. Initialize the first active mission targeting the entry node
    if (firstNode) {
      await db.missions.save({
        userId,
        id: `m_${firstNode.id}`,
        title: `Master Your ${firstNode.label} Gap`,
        focus: firstNode.label,
        recommendedMinutes: 20,
        gapNode: firstNode.id
      });
    }

    res.json({
      success: true,
      goal: savedGoal,
      graph: savedGraph,
      questions: compiled.questions
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
