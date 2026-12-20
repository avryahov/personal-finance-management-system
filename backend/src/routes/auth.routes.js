import { Router } from 'express';

import {
  startRegistrationController,
  setRegistrationPinController,
  completeRegistrationController,
  loginWithPinController,
  getCurrentSession,
} from '../controllers/auth.controller.js';

import { authenticate } from '../middleware/authenticate.js';
import { checkPinLoginRateLimit } from '../middleware/pin-login-rate-limit.js';

import {
  validateStartRegistration,
  validateSetRegistrationPin,
  validateCompleteRegistration,
  validateLoginPin,
} from '../validation/auth.validation.js';

export const authRouter = Router();

authRouter.post('/registrations', validateStartRegistration, startRegistrationController);

authRouter.put('/registrations/:id/pin', validateSetRegistrationPin, setRegistrationPinController);

authRouter.post(
  '/registrations/:id/confirm',
  validateCompleteRegistration,
  completeRegistrationController,
);

authRouter.post('/sessions', validateLoginPin, checkPinLoginRateLimit, loginWithPinController);

authRouter.get('/session', authenticate, getCurrentSession);
