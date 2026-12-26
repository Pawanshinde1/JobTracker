const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Job = require('./models/Job');
const createAuthRouter = require('./routes/authRoutes');
const createJobRouter = require('./routes/jobRoutes');

const port = Number.parseInt(process.env.PORT, 10) || 5000;
const DEFAULT_CLIENT_ORIGIN = 'http://localhost:5173';

function createApp({
  userModel = User,
  jobModel = Job,
  jwtSecret = process.env.JWT_SECRET,
  clientOrigin = process.env.CLIENT_ORIGIN || DEFAULT_CLIENT_ORIGIN,
} = {}) {
  const app = express();
  const allowedOrigins = clientOrigin.split(',').map((origin) => origin.trim()).filter(Boolean);

  app.use(cors({
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    res.status(databaseConnected ? 200 : 503).json({
      status: databaseConnected ? 'ok' : 'unavailable',
      database: databaseConnected ? 'connected' : 'disconnected',
    });
  });

  app.use('/api/auth', createAuthRouter({ userModel, jwtSecret }));
  app.use('/api/jobs', createJobRouter({ jobModel, jwtSecret }));

  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
      error: err.status && err.status < 500 ? err.message : 'Internal server error',
    });
  });

  return app;
}

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI must be set in the server environment');
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set in the server environment');
  }

  await mongoose.connect(process.env.MONGO_URI);
  createApp().listen(port, () => {
    console.log(`Job Tracker API listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start Job Tracker API:', err.message);
    process.exitCode = 1;
  });
}

module.exports = { createApp, startServer };
