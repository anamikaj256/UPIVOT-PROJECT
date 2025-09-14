const mongoose = require('mongoose');

/**
 * Attempt:
 * - user: ref
 * - drill: ref
 * - answers: [String]
 * - score: Number
 * - details: per-question details or matched keywords
 */
const attemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  drill: { type: mongoose.Schema.Types.ObjectId, ref: 'Drill', required: true, index: true },
  answers: [{ type: String }],
  score: { type: Number, default: 0 },
  details: { type: mongoose.Schema.Types.Mixed },
  durationSeconds: Number,
  createdAt: { type: Date, default: Date.now }
});

// Index for queries: user + drill + createdAt
attemptSchema.index({ user: 1, drill: 1, createdAt: -1 });

module.exports = mongoose.model('Attempt', attemptSchema);
