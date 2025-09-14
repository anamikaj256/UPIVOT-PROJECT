
const express = require('express');
const Attempt = require('../../models/Attempt');
const Drill = require('../../models/Drill');
const { authRequired } = require('../../middleware/auth');
const { validateAttempt } = require('../../validators/attemptValidator');
const { scoreAttempt } = require('../../utils/scorer');

const router = express.Router();

/**
 * POST /api/attempts
 * - protected
 * - validate with Zod
 * - score attempt using drill's keywords
 */
router.post('/', authRequired, validateAttempt, async (req, res, next) => {
  try {
    const { drillId, answers, durationSeconds } = req.validatedBody;
    const drill = await Drill.findById(drillId).lean();
    if (!drill) return res.status(404).json({ error: 'Drill not found' });

    const scoring = scoreAttempt(drill, answers);
    const attempt = await Attempt.create({
      user: req.user._id,
      drill: drill._id,
      answers,
      score: scoring.totalScore,
      details: scoring,
      durationSeconds
    });

    res.status(201).json({ ok: true, data: attempt });
  } catch (err) { next(err); }
});

// GET user's attempts (protected)
router.get('/', authRequired, async (req, res, next) => {
  try {
    const attempts = await Attempt.find({ user: req.user._id }).populate('drill', 'title difficulty').sort({ createdAt: -1 }).lean();
    res.json({ ok: true, count: attempts.length, data: attempts });
  } catch (err) { next(err); }
});

module.exports = router;
