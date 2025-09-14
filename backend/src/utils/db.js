const mongoose = require('mongoose');
const logger = require('../logger');

async function connectDB(uri) {
  if (!uri) throw new Error('MONGO_URI not provided');
  mongoose.set('strictQuery', false);
  await mongoose.connect(uri, {
    // options can be added here
  });
  logger.info('Connected to MongoDB');
}

module.exports = { connectDB };
