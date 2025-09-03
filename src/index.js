const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { connectMongoDB } = require('./config/database');
const newsRoutes = require('./routes/news');
const learningRoutes = require('./routes/learning');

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
  console.log(`🔥 REQUEST: ${req.method} ${req.originalUrl}, TIME: ${new Date().toISOString()}, IP: ${req.ip}`);
  next();
});

app.use('/api/news', newsRoutes);
app.use('/api/learning', learningRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectMongoDB();
    
    // Start Express server
    app.listen(PORT, () => {
      console.log('🎉===========================================🎉');
      console.log(`🚀 SayKo Backend Server running on port ${PORT}`);
      console.log(`💾 Database: MongoDB Atlas connected`);
      console.log('🎉===========================================🎉');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();