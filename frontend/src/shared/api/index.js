export { httpClient } from './http/http-client.js';

export { ApiError } from './errors/api-error.js';

export {
  confirmRegistration,
  createRegistration,
  getCurrentSession,
  loginWithPin,
  setRegistrationPin,
} from './auth/index.js';
