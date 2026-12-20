import { authRouter } from './auth.routes.js';
import { healthRouter } from './health.routes.js';
import { userRouter } from './user.routes.js';

export const registerRoutes = (app) => {
  app.use('/api/v1/auth', authRouter);
  app.use('/api/health', healthRouter);
  app.use('/api/users', userRouter);
};
