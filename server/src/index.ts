import express from 'express';
import cors from 'cors';
import path from 'path';
import { env } from './config/env';
import { testDbConnection } from './config/db';
import apiRoutes from './routes/api.routes';
import adminEjsRoutes from './routes/adminEjs.routes';
import { errorHandler } from './middlewares/error.middleware';

const app = express();

// Backend-only EJS view engine for Admin CMS
app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'src', 'views'));

// Middlewares
app.use(cors({
  origin: '*', // Allow all during dev/demo, can restrict to env.CORS_ORIGIN
  credentials: true
}));

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Serve uploaded PDFs statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    conference: 'ICCTIT 2027 - VIT Pune',
    timestamp: new Date().toISOString()
  });
});

// Backend-only Admin EJS Console
app.use('/admin', adminEjsRoutes);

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
