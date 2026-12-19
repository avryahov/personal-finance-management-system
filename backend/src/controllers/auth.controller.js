/**
 * Возвращает публичные данные авторизованного пользователя.
 *
 * @param {import('express').Request} req - Входящий HTTP-запрос.
 * @param {import('express').Response} res - HTTP-ответ.
 * @returns {void} Результат отправки публичных данных пользователя.
 */
export const getMe = (req, res) => {
  const { id, login, email, role, preferences, createdAt } = req.user;

  res.status(200).json({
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
