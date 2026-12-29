require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT = Number(process.env.PORT) || 5000;
const HOST = '0.0.0.0';
const MONGO_URI = process.env.MONGO_URI;

const connectWithRetry = async (attempt = 1) => {
  if (!MONGO_URI) {
    console.warn('MONGO_URI is not set — running without MongoDB connection.');
    return;
  }
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error(`MongoDB connection failed (attempt ${attempt}): ${err.message}`);
    if (attempt < 10) {
      setTimeout(() => connectWithRetry(attempt + 1), 3000);
    }
  }
};

const server = app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});

connectWithRetry();

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(() => {
      mongoose.disconnect().finally(() => process.exit(0));
    });
  });
}
