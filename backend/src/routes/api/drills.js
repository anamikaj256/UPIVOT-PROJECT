
const express = require('express');
const Drill = require('../../models/Drill');
const { createCacheMiddleware } = require('../../middleware/cache');
const { authRequired } = require('../../middleware/auth');

const cache = createCacheMiddleware({ ttlSeconds: 60 });
const router = express.Router();

/**
 * GET /api/drills
 * - supports simple query params: ?q=searchText&tag=foo&difficulty=easy
 * - cached for TTL=60s
 */
router.get('/', cache, async (req, res, next) => {
  try {
    const { q, tag, difficulty, limit = 20, skip = 0 } = req.query;
    const query = {};
    if (q) query.$text = { $search: q };
    if (tag) query.tags = tag;
    if (difficulty) query.difficulty = difficulty;

    const drills = await Drill.find(query).limit(Number(limit)).skip(Number(skip)).lean();
    res.json({ ok: true, count: drills.length, data: drills });
  } catch (err) { next(err); }
});

// GET single
router.get('/:id', async (req, res, next) => {
  try {
    const d = await Drill.findById(req.params.id).lean();
    if (!d) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, data: d });
  } catch (err) { next(err); }
});

// POST create (protected)
router.post('/', authRequired, async (req, res, next) => {
  try {
    const payload = req.body;
    payload.owner = req.user._id;
    const created = await Drill.create(payload);
    res.status(201).json({ ok: true, data: created });
  } catch (err) { next(err); }
});

module.exports = router;
