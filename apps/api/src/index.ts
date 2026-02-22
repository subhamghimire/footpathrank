import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

// Load env from root .env
dotenv.config({ path: path.join(__dirname, '../../../.env') });
dotenv.config();

import authRoutes from './routes/auth';
import segmentRoutes from './routes/segments';
import reportRoutes from './routes/reports';

const app = express();
const port = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// Routes
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/auth', authRoutes);
app.use('/segments', segmentRoutes);
app.use('/', reportRoutes); // Contains /segments/:id/reports and /admin/reports

mongoose.connect(process.env.MONGODB_URI || 'mongodb://admin:secret@localhost:27017/footpathranker?authSource=admin')
  .then(() => {
    console.log('MongoDB connected');
    app.listen(port, () => {
      console.log(`API running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });
