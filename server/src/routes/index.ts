import { Router } from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env';
import authRouter from './auth.routes';
import meetingRouter from './meeting.routes';
import teamRouter from './team.routes';
import analyticsRouter from './analytics.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'intellmeet-api',
    time: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    ai: env.hasOpenAI ? 'openai' : 'local-fallback',
  });
});

router.use('/auth', authRouter);
router.use('/meetings', meetingRouter);
router.use('/teams', teamRouter);
router.use('/analytics', analyticsRouter);

export default router;
