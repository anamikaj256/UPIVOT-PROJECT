require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./utils/db');
const logger = require('./logger');

const PORT = process.env.PORT || 4000;

async function start() {
  await connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/upivot');
  app.listen(PORT, () => {
    logger.info(`Server listening on http://localhost:${PORT}`);
  });
}

start().catch(err => {
  logger.error('Failed to start:', err);
  process.exit(1);
});
