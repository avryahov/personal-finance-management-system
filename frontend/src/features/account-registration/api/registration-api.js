import { confirmRegistration, createRegistration, setRegistrationPin } from '../../../shared/api';

/**
 * Выполняет полный цикл регистрации пользователя.
 *
 * Registration Token не сохраняется в постоянном хранилище.
 * Он используется только в рамках текущего вызова.
 *
 * @param {{ login: string, email: string, password: string, pin: string }} payload
 * @returns {Promise<Object>} Ответ Backend после подтверждения регистрации.
 */
export async function registerAccount({ login, email, password, pin }) {
  const registrationResponse = await createRegistration({
    login,
    email,
    password,
  });

  const registrationId = registrationResponse?.registration?.id;
  const registrationToken = registrationResponse?.registrationToken;

  if (
    typeof registrationId !== 'string' ||
    registrationId.length === 0 ||
    typeof registrationToken !== 'string' ||
    registrationToken.length === 0
  ) {
    throw new Error('Invalid registration response from API.');
  }

  await setRegistrationPin({
    registrationId,
    pin,
    registrationToken,
  });

  return confirmRegistration({
    registrationId,
    pin,
    registrationToken,
  });
}
