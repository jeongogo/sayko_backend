import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import newsRoutes from './routes/news';
import learningRoutes from './routes/learning';

const app = express();
const PORT = process.env.PORT || 4000;

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP'
});

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(limiter);
app.use(express.json());

// 모든 요청에 대한 로깅 미들웨어
app.use((req, res, next) => {
  console.log('===========================================');
  console.log(`🔥 REQUEST: ${req.method} ${req.originalUrl}`);
  console.log(`🔥 TIME: ${new Date().toISOString()}`);
  console.log(`🔥 IP: ${req.ip}`);
  console.log('===========================================');
  next();
});

console.log('🚀 Registering routes...');
app.use('/api/news', newsRoutes);
console.log('📰 News routes registered');
app.use('/api/learning', learningRoutes);
console.log('🎓 Learning routes registered');

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log('🎉===========================================🎉');
  console.log(`🚀 SayKo Backend Server running on port ${PORT}`);
  console.log(`🌐 Server URL: http://localhost:${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📰 News API: http://localhost:${PORT}/api/news/today`);
  console.log(`🎓 Learning API: http://localhost:${PORT}/api/learning`);
  console.log('🎉===========================================🎉');
});