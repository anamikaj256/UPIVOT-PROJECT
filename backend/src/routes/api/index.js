const express = require('express');
const { authRequired } = require('../../middleware/auth');

const drillsRouter = require('./drills');
const attemptsRouter = require('./attempts');

const router = express.Router();

// health
router.get('/health', (req, res) => res.json({ ok: true, time: Date.now() }));

// me - protected
router.get('/me', authRequired, (req, res) => {
  const u = req.user.toObject ? req.user.toObject() : req.user;
  delete u.__v;
  res.json({ user: u });
});

router.use('/drills', drillsRouter);
router.use('/attempts', attemptsRouter);

module.exports = router;
