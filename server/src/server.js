import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be configured with at least 32 characters');
}
try {
  await connectDB();
  app.listen(PORT, () => console.log(`RelayDesk API listening on port ${PORT}`));
} catch (error) {
  console.error('Startup failed:', error.message);
  process.exit(1);
}
