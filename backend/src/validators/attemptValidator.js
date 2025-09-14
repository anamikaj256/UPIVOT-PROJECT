
const { z } = require('zod');

// POST /api/attempts validator 
const attemptSchema = z.object({
  drillId: z.string().min(1),
  answers: z.array(z.string().min(0)).nonempty(),
  durationSeconds: z.number().optional()
});

function validateAttempt(req, res, next) {
  try {
    const validated = attemptSchema.parse(req.body);
    req.validatedBody = validated;
    next();
  } catch (err) {
    return res.status(400).json({ error: 'Invalid payload', details: err.errors || err.message });
  }
}

module.exports = { validateAttempt };
