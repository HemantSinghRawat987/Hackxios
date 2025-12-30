import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from './routes/auth.routes.js';
import consentRoutes from './routes/consent.routes.js';
import fhirRoutes from './routes/fhir.routes.js';
import burnoutRoutes from './routes/burnout.routes.js';
import zkpRoutes from './routes/zkp.routes.js';

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/auth', authRoutes);
app.use('/consents', consentRoutes);
app.use('/fhir', fhirRoutes);
app.use('/burnout', burnoutRoutes);
app.use('/activity', burnoutRoutes); // Alias for activity endpoints
app.use('/zkp', zkpRoutes);

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Error:', err.message);
    res.status(500).json({ error: 'Internal server error', message: err.message });
});

// Start server
app.listen(PORT, () => {
    console.log(`
  🏥 SwasthyaSetu-Care Backend
  ============================
  Server running on http://localhost:${PORT}
  Health check: http://localhost:${PORT}/health
  
  API Endpoints:
  - POST /auth/login
  - POST /auth/register
  - GET  /auth/me
  - GET  /consents/patient/:id
  - POST /consents/patient
  - GET  /burnout/score/:doctorId
  - GET  /burnout/department/:deptId
  - POST /zkp/prove
  - POST /zkp/verify
  `);
});

export default app;
