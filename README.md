Upivot — MERN Interview Drills (Express + React + MongoDB)

A minimal MERN skeleton for practising interview drills.
Backend: Express + Mongoose + Google OAuth (JWT cookie upivot_sid)
Frontend: React (Vite) with pages for Landing, Dashboard, Drill, History
Dev tooling: Docker Compose, mongo-express, k6 load testing, Postman collection

Project summary

Upivot is a small app to practice short interview drills:

Users sign in with Google OAuth.

Backend issues an httpOnly JWT cookie upivot_sid.

/api/drills lists drills (title, description, questions with keyword lists).

A drill has questions; the frontend shows 5 textareas and submits answers to /api/attempts.

Server scores attempts by matching keywords (case-insensitive) and stores attempts.

History page lists recent attempts.

This repo includes a Docker Compose setup for local development (Mongo, mongo-express, api, web) and examples for load testing (k6) and API testing (Postman).

Prerequisites

Docker & Docker Compose (docker compose recommended)

Node.js (for running scripts locally or seeding if not using Docker)

Optional: k6 (for load tests) and Postman (or Newman) for API collection runs

Install k6: https://k6.io/docs/getting-started/installation

Install Newman (optional): npm i -g newman

Quick start (Docker Compose)

Save docker-compose.yml at the project root (the file you already have).

Create a .env (recommended) in the same folder (see Google OAuth section below).

Build and start everything:

# build images and start services
docker compose up --build


You should see logs like:

Creating network "upivot_default" with the default driver
Creating volume "upivot_mongo_data" with default driver
Building api
...
api_1          | Server listening on http://localhost:4000
mongo-express_1| Server running on 0.0.0.0:8081 ...


Open:

Frontend: http://localhost:5127

API: http://localhost:4000

Mongo Express (GUI): http://localhost:8081

Stop services:

docker compose down


docker compose down will stop containers but keep the mongo_data volume so your DB persists.

Environment / .env (Google OAuth & JWT)

Create a file named .env next to the docker-compose.yml with values like:

# .env (example)
NODE_ENV=development

# API
PORT=4000
MONGO_URI=mongodb://mongo:27017/InterviewDatabase

# JWT
JWT_SECRET=super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Google OAuth (create these in Google Cloud Console; see instructions below)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:4000/auth/google/callback

# Frontend
VITE_API_BASE=http://localhost:4000


Docker Compose uses ${VAR} substitution, so environment values from .env will be used in containers.

How to get Google OAuth credentials

Visit Google Cloud Console → Select/create a project.

APIs & Services → OAuth consent screen:

Configure application name and scopes (email, profile).

For testing, add your user as a test user.

APIs & Services → Credentials → Create Credentials → OAuth client ID:

Application type: Web application

Authorized JavaScript origins: http://localhost:3000

Authorized redirect URIs: http://localhost:4000/auth/google/callback

Copy Client ID and Client secret into .env as GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.

Restart your api service if running under Docker Compose:

docker compose up -d --build api

How to seed the DB

You can seed data either by mongoimport, using mongo shell, or with a small Node script. Example Node seed script (create ./api/scripts/seed.js):

// ./api/scripts/seed.js
const mongoose = require('mongoose');
const Drill = require('../src/models/Drill'); // adjust path depending on your structure
const User = require('../src/models/User');

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/upivot';
  await mongoose.connect(uri);
  console.log('Connected to', uri);

  // create a sample drill
  const d = await Drill.create({
    title: 'Sample JS Basics',
    description: '5 questions on JavaScript basics',
    difficulty: 'easy',
    tags: ['javascript', 'basics'],
    questions: [
      { text: 'What is closure?', keywords: ['closure', 'lexical scope'] },
      { text: 'Explain var/let/const', keywords: ['var', 'let', 'const'] },
      { text: 'What is event loop?', keywords: ['event loop', 'task queue'] },
      { text: 'Explain prototypal inheritance', keywords: ['prototype', 'inheritance'] },
      { text: 'What is a promise?', keywords: ['promise', 'then', 'catch'] }
    ]
  });

  console.log('Created drill', d._id);

  // optional: create a test user
  const u = await User.create({ email: 'test@example.com', name: 'Test User' });
  console.log('Created user', u._id);

  await mongoose.disconnect();
  console.log('Done.');
}

seed().catch(err => { console.error(err); process.exit(1); });


Run the script:

If running locally (Node + Mongo running locally):

# from ./api folder
node scripts/seed.js


If running inside Docker Compose, you can run the seed using the api container:

docker compose run --rm api node scripts/seed.js


Expected output:

Connected to mongodb://mongo:27017/upivot
Created drill 64f1a4b1b2c3d4e5f6a7b8c9
Created user 64f1a4b1b2c3d4e5f6a7b8ca
Done.


NOTE: Ensure paths inside scripts/seed.js match your Express project structure (src/models/...) and NODE_PATH if needed.

API quick checks (examples)

Health:

curl http://localhost:4000/api/health


Example response:

{ "ok": true, "time": 169xxx } 


List drills:

curl http://localhost:4000/api/drills


Example response (truncated):

{
  "ok": true,
  "count": 1,
  "data": [
    {
      "_id": "64f1a4b1b2c3d4e5f6a7b8c9",
      "title": "Sample JS Basics",
      "description": "5 questions on JavaScript basics",
      "difficulty": "easy",
      "questions": [ ... ],
      "createdAt": "2025-09-14T..."
    }
  ]
}


For protected endpoints like /api/me or POST /api/attempts, your client must include the upivot_sid cookie (sent by the /auth/google flow). When testing with Postman, use the cookie jar or import cookie.

Running k6 load test

You can use the k6 script saved as k6/get-drills-loadtest.js (example provided earlier). Run:

# example: run k6 at local API
API_BASE=http://localhost:4000 k6 run k6/get-drills-loadtest.js


Sample (abbreviated) k6 output:

running (1m0s), 00/400 VUs, 18000 complete and 0 interrupted iterations
default ✓ [======================================] 300.0 RPS  60s

     ✓ status is 200

     checks.........................: 100.00% ✓ 18000 ✗ 0
     data_received..................: 34 MB  570 kB/s
     http_req_duration..............: avg=45.2ms  min=12.1ms  p(95)=110.1ms  max=480.9ms


Threshold assertion p(95)<150 passes if p(95) < 150 ms.

Running the Postman collection

You can import the provided Postman collection JSON into Postman:

Open Postman → Import → Choose File → select the Upivot collection JSON.

Set the collection variable baseUrl to your API base (e.g. http://localhost:4000).

For authenticated endpoints:

First sign in by visiting http://localhost:4000/auth/google in your browser (or use the frontend) to obtain cookie upivot_sid in your browser.

In Postman, go to the Cookies for localhost and add upivot_sid with the token value (or use the browser cookie sync extension).

Alternatively, run the auth flow in the browser and use the cookie jar to copy the token into Postman.

You can also run the collection via Newman (CLI):

# install newman globally if you haven't
npm i -g newman

# run collection (assumes collection.json file exists)
newman run upivot-collection.json --env-var "baseUrl=http://localhost:4000"


Sample Newman summary:

→ newman run upivot-collection.json
...
┌─────────────────────────┬────┬──────────┐
│ totalRequests           │ 5  │          │
│ totalTestScripts        │ 0  │          │
│ assertions              │ 3  │          │
└─────────────────────────┴────┴──────────┘

Local development without Docker (optional)

If you prefer to run services locally:

Start MongoDB locally (mongod) or use a cloud Mongo.

From the api folder:

npm install
npm run dev   # uses nodemon to run src/index.js


From the web folder (React Vite):

npm install
npm run dev   # starts front-end at http://localhost:3000 (Vite)


Make sure VITE_API_BASE is set to http://localhost:4000 in the frontend environment.

What to record in the Loom video

Create a short Loom (2–4 minutes) demonstrating the app end-to-end. Suggested flow:

Intro (5–10s) — say your name and what you're showing.

Login

Open http://localhost:3000 (Landing page).

Click Sign in with Google and complete the OAuth consent.

Show the redirect back to the frontend (confirm no errors).

(Optional) Show browser devtools → Application → Cookies and point out upivot_sid exists (do not reveal the token publicly; blur if recording).

Take a drill

Go to Dashboard. Show drills loading (demonstrate loading state).

Open a drill (click "Open") — show the drill details.

Fill in the 5 textareas (type sample answers).

Click Submit Answers.

Show the returned score on-screen (and "Details" if available).

If possible, show API response in devtools Network tab for POST /api/attempts (status 201 and returned JSON).

Show history

Navigate to History.

Show the recent attempt listed with score & timestamp.

Expand details to show scoring breakdown (if available).

Wrap up (10s)

Mention how to run locally (docker compose up) and where to find the Postman collection / k6 test.

Example things to show visually (short captions)

docker compose up --build terminal with services starting.

Frontend loading, click "Sign in" → browser redirects.

Network tab showing POST /api/attempts response JSON (with score).

History page showing the attempt.

Tip: Mute or obscure any secret values (JWTs, client secrets) in the recording.

Troubleshooting

Mongo connection errors: ensure Docker mongo service is up and MONGO_URI is mongodb://mongo:27017/upivot for containers, or mongodb://localhost:27017/upivot for local runs.

Google OAuth errors: verify GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET and that redirect URI exactly matches the one in Google Cloud Console.

Cookies not present in Postman: use the browser auth flow to get cookie, then copy to Postman cookie jar. OAuth redirect typically requires a browser due to the consent screen.

CORS issues: backend allows origin http://localhost:3000 in the default config — if running frontend on a different origin, update CORS allowed origin in src/app.js.

Useful commands summary

Start everything:

docker compose up --build


Seed DB (example):

# inside api folder (locally)
node scripts/seed.js

# or via Docker Compose
docker compose run --rm api node scripts/seed.js


k6 load test:

API_BASE=http://localhost:4000 k6 run k6/get-drills-loadtest.js


Run Postman collection via Newman:

newman run upivot-collection.json --env-var "baseUrl=http://localhost:4000"


API quick check:

curl http://localhost:4000/api/health
# -> {"ok":true,"time":...}
