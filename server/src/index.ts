import express from 'express';
import cors from 'cors';
import path from 'path';
import { env } from './config/env';
import { prisma, testDbConnection } from './config/db';
import apiRoutes from './routes/api.routes';
import { errorHandler } from './middlewares/error.middleware';

const app = express();

// Allow the configured Vercel origin(s). Multiple origins can be comma-separated
// to support both a production deployment and temporary preview deployments.
const allowedOrigins = env.CORS_ORIGIN
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Requests without an Origin header (health checks, server-to-server) are allowed.
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
  },
  credentials: true
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb', parameterLimit: 100 }));

// Serve uploaded PDFs statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Liveness: confirms the process is running without depending on external services.
app.get('/api/health/live', (_req, res) => {
  res.json({
    status: 'ok',
    conference: 'ICCTIT 2027 - VIT Pune',
    timestamp: new Date().toISOString()
  });
});

// Readiness: report unavailable when the database cannot serve application traffic.
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw\`SELECT 1\`;
    return res.json({
      status: 'ok',
      database: 'connected',
      conference: 'ICCTIT 2027 - VIT Pune',
      timestamp: new Date().toISOString()
    });
  } catch {
    return res.status(503).json({
      status: 'degraded',
      database: 'unavailable',
      conference: 'ICCTIT 2027 - VIT Pune',
      timestamp: new Date().toISOString()
    });
  }
});

// API Routes
app.use('/api', apiRoutes);
app.use('/api/v1', apiRoutes);

// Error Handling Middleware
app.use(errorHandler);

const PORT = parseInt(env.PORT, 10) || 5000;

app.listen(PORT, async () => {
  console.log(`====================================================`);
  console.log(`🚀 ICCTIT 2027 PERN Backend running on port ${PORT}`);
  console.log(`📡 API Base: http://localhost:${PORT}/api`);
  console.log(`📁 Uploads: http://localhost:${PORT}/uploads`);
  console.log(`====================================================`);

  // Test DB connection in background
  await testDbConnection();
});

export default app;
