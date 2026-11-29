import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Middleware
app.use(
  cors({
    origin: [config.clientUrl, 'http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  })
);
app.use(express.json());

// Health Check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'PortfolioGenie Backend API',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// Main API Routes
app.use('/api', apiRoutes);

// Global Error Handler
app.use(errorHandler);

// Connect DB and Start Server
const startServer = async () => {
  await connectDB();

  app.listen(config.port, () => {
    console.log(`===============================================`);
    console.log(` PortfolioGenie Backend running on port ${config.port}`);
    console.log(` Health check: http://localhost:${config.port}/api/health`);
    console.log(` Environment: ${config.nodeEnv}`);
    console.log(`===============================================`);
  });
};

startServer();

export default app;
