require('dotenv').config();
const mongoose = require('mongoose');
const Drill = require('../models/Drill');
const User = require('../models/User');
const Attempt = require('../models/Attempt');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/InterviewDatabase';

const drillsData = [
  {
    title: 'System Design Basics',
    difficulty: 'medium',
    tags: ['system-design','basics'],
    questions: [
      { id: 'q1', text: 'What is horizontal scaling?', keywords: ['horizontal', 'scale', 'add nodes'] },
      { id: 'q2', text: 'Explain load balancing.', keywords: ['load balancer', 'round-robin', 'reverse proxy'] },
      { id: 'q3', text: 'What is a cache and why use it?', keywords: ['cache', 'latency', 'hit', 'miss'] },
      { id: 'q4', text: 'Describe eventual consistency.', keywords: ['eventual', 'consistency', 'replication'] },
      { id: 'q5', text: 'What is sharding?', keywords: ['shard', 'partition', 'key'] },
    ],
  },
  {
    title: 'JavaScript Fundamentals',
    difficulty: 'easy',
    tags: ['javascript','language'],
    questions: [
      { id: 'q1', text: 'What is closure?', keywords: ['closure', 'scope', 'lexical'] },
      { id: 'q2', text: 'Explain event loop briefly.', keywords: ['event loop', 'call stack', 'callback queue'] },
      { id: 'q3', text: 'Difference between let and var?', keywords: ['let', 'var', 'hoisting', 'block'] },
      { id: 'q4', text: 'What is hoisting?', keywords: ['hoist', 'declaration', 'initialization'] },
      { id: 'q5', text: 'What is a promise?', keywords: ['promise', 'then', 'catch', 'async'] },
    ],
  },
  {
    title: 'React Quickfire',
    difficulty: 'medium',
    tags: ['react','frontend'],
    questions: [
      { id: 'q1', text: 'What is JSX?', keywords: ['jsx', 'syntax', 'babel'] },
      { id: 'q2', text: 'What are hooks?', keywords: ['hooks', 'useState', 'useEffect'] },
      { id: 'q3', text: 'What is prop drilling?', keywords: ['prop drilling', 'props', 'context'] },
      { id: 'q4', text: 'Explain reconciliation.', keywords: ['reconciliation', 'virtual DOM'] },
      { id: 'q5', text: 'What is key in lists for?', keywords: ['key', 'list', 'identify'] },
    ],
  },
  {
    title: 'Databases & Indexing',
    difficulty: 'hard',
    tags: ['database','mongodb'],
    questions: [
      { id: 'q1', text: 'When to use an index?', keywords: ['index', 'query', 'performance'] },
      { id: 'q2', text: 'What is an index cost?', keywords: ['write cost', 'storage', 'overhead'] },
      { id: 'q3', text: 'Explain compound index.', keywords: ['compound', 'multi-key', 'fields'] },
      { id: 'q4', text: 'What is a covered query?', keywords: ['covered', 'index-only', 'projection'] },
      { id: 'q5', text: 'Difference between primary and secondary replica?', keywords: ['primary', 'secondary', 'replica'] },
    ],
  }
];

async function main() {
  console.log('Connecting to', MONGO_URI);
  await mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    maxPoolSize: 20,
  });

  try {
    // Ensure indexes are created according to your schemas
    // For Mongoose: Model.createIndexes() or Model.init()
    console.log('Ensuring indexes for User, Drill, Attempt...');
    await User.createIndexes();
    await Drill.createIndexes();
    await Attempt.createIndexes();
    console.log('Indexes ensured.');

    // Create test user if not exist
    const testUserEmail = 'test@example.com';
    let user = await User.findOne({ email: testUserEmail });
    if (!user) {
      user = await User.create({
        email: testUserEmail,
        name: 'Test User',
        picture: '',
        providers: [{ provider: 'test', providerId: 'test-user-1' }],
      });
      console.log('Test user created:', testUserEmail);
    } else {
      console.log('Test user already exists:', testUserEmail);
    }

    // Optional: wipe drills first (uncomment if you want a clean seed)
    // await Drill.deleteMany({});
    // console.log('Existing drills deleted.');

    // Upsert drills (avoid duplicates based on title)
    for (const d of drillsData) {
      const existing = await Drill.findOne({ title: d.title });
      if (existing) {
        // update questions/tags/difficulty if desired
        existing.questions = d.questions;
        existing.difficulty = d.difficulty;
        existing.tags = d.tags;
        await existing.save();
        console.log('Updated drill:', d.title);
      } else {
        await Drill.create(d);
        console.log('Inserted drill:', d.title);
      }
    }

    const totalDrills = await Drill.countDocuments();
    console.log(`Seeding complete. total drills in DB: ${totalDrills}`);

  } catch (err) {
    console.error('Seeding error:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected. Done.');
    process.exit(0);
  }
}

main();
