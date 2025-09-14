
const mongoose = require('mongoose');

/**
 * Drill schema:
 * - title, description
 * - questions: [{ text, keywords: [String] }]
 * - tags: [String]
 * - difficulty: enum
 * - owner: user ref (optional)
 */
const questionSchema = new mongoose.Schema({
  text: { type: String },
  // keywords used by scoring function; match case-insensitively
  keywords: [{ type: String }]
}, { _id: false });

const drillSchema = new mongoose.Schema({
  title: { type: String, required: true, index: true },
  description: String,
  questions: { type: [questionSchema], default: [] },
  tags: [{ type: String, index: true }],
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

// Text index for search
drillSchema.index({ title: 'text', description: 'text', 'questions.text': 'text' });

module.exports = mongoose.model('Drill', drillSchema);
