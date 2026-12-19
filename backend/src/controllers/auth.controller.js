import {
  startRegistration,
  setRegistrationPin,
  completeRegistration,
} from '../services/auth.service.js';

/**
 * Создаёт незавершённую регистрацию.
 *
 * Registration Token возвращается в теле ответа только один раз.
 */
export const startRegistrationController = async (req, res, next) => {
  try {
    const result = await startRegistration(req.body);

    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
};

/**
 * Устанавливает PIN регистрации.
 *
 * Registration Token передаётся через X-Registration-Token.
 */
export const setRegistrationPinController = async (req, res, next) => {
  try {
    const result = await setRegistrationPin({
      registrationId: req.params.id,
      registrationToken: req.get('X-Registration-Token'),
      pin: req.body.pin,
    });

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};

/**
 * Подтверждает PIN, активирует пользователя и создаёт Session.
 *
 * Возвращаемый token — Bearer JWT.
 */
export const completeRegistrationController = async (req, res, next) => {
  try {
    const result = await completeRegistration({
      registrationId: req.params.id,
      registrationToken: req.get('X-Registration-Token'),
      pin: req.body.pin,
    });

    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
};

/**
 * Возвращает публичные данные авторизованного пользователя.
 */
export const getMe = (req, res) => {
  const { id, login, email, role, preferences, createdAt } = req.user;

  return res.status(200).json({
    user: {
      id,
      login,
      email,
      role,
      preferences,
      createdAt,
    },
  });
};
