const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Todo = require('./models/Todo');

const app = express();

// Parse comma-separated allowed origins (supports CLIENT_URL or CLIENT_ORIGIN).
const parseOrigins = () => {
  const raw = process.env.CLIENT_URL || process.env.CLIENT_ORIGIN || '';
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

app.use(
  cors({
    origin: (origin, callback) => {
      const allowed = parseOrigins();
      // Allow same-origin/curl requests (no Origin header) or when CLIENT_URL is not restricted yet.
      if (!origin || allowed.length === 0) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowed.includes('*') || allowed.includes(normalized)) return callback(null, true);
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
  }),
);

app.use(express.json());

const getDbState = () => {
  if (!process.env.MONGO_URI) return 'not_configured';
  const map = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return map[mongoose.connection.readyState] || 'unknown';
};

const ensureDbConnected = (res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      error: 'Database is not connected. Set MONGO_URI and ensure MongoDB is running.',
    });
    return false;
  }
  return true;
};

app.get('/', (_req, res) => {
  res.json({
    service: 'CSE343 Lab 10 API',
    student: 'Tasneem Mohamed Shaban (24P0443)',
    endpoints: ['/api/health', '/api/todos'],
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'cse343-lab10-backend',
    database: getDbState(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/todos', async (_req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;
    const todos = await Todo.find().sort({ createdAt: -1 }).lean();
    res.json(todos);
  } catch (err) {
    next(err);
  }
});

app.post('/api/todos', async (req, res, next) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    if (title.length > 200) {
      return res.status(400).json({ error: 'Title must be 200 characters or less' });
    }
    if (!ensureDbConnected(res)) return;
    const todo = await Todo.create({ title });
    res.status(201).json(todo);
  } catch (err) {
    next(err);
  }
});

app.patch('/api/todos/:id', async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid todo id' });
    }
    const updates = {};
    if (typeof req.body?.completed === 'boolean') updates.completed = req.body.completed;
    if (typeof req.body?.title === 'string') {
      const trimmed = req.body.title.trim();
      if (!trimmed) return res.status(400).json({ error: 'Title cannot be empty' });
      updates.title = trimmed.slice(0, 200);
    }
    const todo = await Todo.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    res.json(todo);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/todos/:id', async (req, res, next) => {
  try {
    if (!ensureDbConnected(res)) return;
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid todo id' });
    }
    const todo = await Todo.findByIdAndDelete(req.params.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, _req, res, _next) => {
  const status = err.message?.startsWith('CORS blocked') ? 403 : 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

module.exports = app;
