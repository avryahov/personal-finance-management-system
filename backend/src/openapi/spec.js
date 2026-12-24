const jsonContent = (schemaRef) => ({
  'application/json': {
    schema: {
      $ref: schemaRef,
    },
  },
});

const errorResponse = (description, example) => ({
  description,
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ErrorResponse',
      },
      examples: {
        default: {
          value: {
            error: example,
          },
        },
      },
    },
  },
});

const unauthorizedResponse = {
  $ref: '#/components/responses/Unauthorized',
};

const forbiddenResponse = {
  $ref: '#/components/responses/Forbidden',
};

const internalServerErrorResponse = {
  $ref: '#/components/responses/InternalServerError',
};

const bearerSecurity = [{ bearerAuth: [] }];

const registrationTokenHeader = {
  name: 'X-Registration-Token',
  in: 'header',
  required: true,
  description: 'Одноразово выданный Registration Token.',
  schema: {
    type: 'string',
    minLength: 43,
    maxLength: 43,
  },
};

const objectIdParameter = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'MongoDB ObjectId.',
  schema: {
    type: 'string',
    pattern: '^[a-fA-F0-9]{24}$',
    example: '69b125be064827dc7f497820',
  },
};

export const createOpenApiSpec = () => ({
  openapi: '3.0.3',

  info: {
    title: 'Personal Finance Management System API',
    version: '1.0.0',
    description: [
      'REST API backend приложения Personal Finance Management System (PFMS).',
      '',
      'Документ описывает фактически реализованные маршруты текущего backend.',
      'Финансовые доменные маршруты в этой версии ещё не представлены.',
      '',
      'Аутентификация выполняется по четырёхзначному PIN.',
      'После успешного входа backend возвращает JWT, который передаётся',
      'в последующих запросах через заголовок Authorization: Bearer.',
      '',
      'JWT связан с серверной MongoDB Session.',
      'Idle timeout: 10 минут. Absolute timeout: 7 дней.',
    ].join('\n'),
  },

  servers: [
    {
      url: '/api',
      description: 'API base path',
    },
  ],

  tags: [
    {
      name: 'Health',
      description: 'Проверка доступности backend.',
    },
    {
      name: 'Authentication',
      description: 'Регистрация, PIN-аутентификация и восстановление текущей сессии.',
    },
    {
      name: 'Users',
      description: 'Администрирование пользователей. Все маршруты требуют роль ADMIN.',
    },
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT, возвращаемый при завершении регистрации или успешном PIN-входе.',
      },
    },

    parameters: {
      RegistrationToken: registrationTokenHeader,
      ObjectId: objectIdParameter,
    },

    schemas: {
      ErrorResponse: {
        type: 'object',
        additionalProperties: false,
        required: ['error'],
        properties: {
          error: {
            type: 'string',
            description: 'Текст ошибки, возвращаемый backend.',
            example: 'Нужна авторизация',
          },
        },
      },

      HealthResponse: {
        type: 'object',
        additionalProperties: false,
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            enum: ['ok'],
            example: 'ok',
          },
        },
      },

      StartRegistrationRequest: {
        type: 'object',
        additionalProperties: false,
        required: ['login', 'email', 'password'],
        properties: {
          login: {
            type: 'string',
            minLength: 3,
            maxLength: 30,
            pattern: '^[a-zA-Z0-9_]{3,30}$',
            description: 'Логин: латинские буквы, цифры и underscore.',
            example: 'alexander',
          },
          email: {
            type: 'string',
            format: 'email',
            maxLength: 254,
            example: 'user@example.com',
          },
          password: {
            type: 'string',
            minLength: 6,
            maxLength: 30,
            pattern: '^[\\w#%]{6,30}$',
            description: 'Пароль регистрации. Разрешены буквы, цифры, underscore, # и %.',
            example: 'Password_123',
          },
        },
      },

      StartRegistrationResponse: {
        type: 'object',
        additionalProperties: false,
        required: ['registration', 'registrationToken'],
        properties: {
          registration: {
            type: 'object',
            additionalProperties: false,
            required: ['id', 'expiresAt'],
            properties: {
              id: {
                type: 'string',
                description: 'Идентификатор незавершённой регистрации.',
                example: '69b125be064827dc7f497820',
              },
              expiresAt: {
                type: 'string',
                format: 'date-time',
                description: 'Срок действия регистрации.',
                example: '2026-12-20T19:00:00.000Z',
              },
            },
          },
          registrationToken: {
            type: 'string',
            minLength: 43,
            maxLength: 43,
            description:
              'Секретный токен регистрации. Сохраняется клиентом и передаётся через X-Registration-Token.',
          },
        },
      },

      PinRequest: {
        type: 'object',
        additionalProperties: false,
        required: ['pin'],
        properties: {
          pin: {
            type: 'string',
            pattern: '^\\d{4}$',
            minLength: 4,
            maxLength: 4,
            description:
              'Ровно четыре цифры. PIN передаётся строкой, чтобы сохранить ведущие нули.',
            example: '0123',
          },
        },
      },

      SetRegistrationPinResponse: {
        type: 'object',
        additionalProperties: false,
        required: ['pinSet'],
        properties: {
          pinSet: {
            type: 'boolean',
            enum: [true],
            example: true,
          },
        },
      },

      AuthUser: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'login', 'email', 'role', 'createdAt'],
        properties: {
          id: {
            type: 'string',
            example: '69b125be064827dc7f497820',
          },
          login: {
            type: 'string',
            example: 'alexander',
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'user@example.com',
          },
          role: {
            type: 'string',
            enum: ['ADMIN', 'USER'],
            example: 'ADMIN',
          },
          preferences: {
            type: 'object',
            nullable: true,
            additionalProperties: true,
            description: 'Пользовательские настройки.',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },

      User: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'login', 'email', 'role', 'status', 'createdAt'],
        properties: {
          id: {
            type: 'string',
            example: '69b125be064827dc7f497820',
          },
          login: {
            type: 'string',
            example: 'alexander',
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'user@example.com',
          },
          role: {
            type: 'string',
            enum: ['ADMIN', 'USER'],
            example: 'USER',
          },
          status: {
            type: 'string',
            enum: ['PENDING_PIN', 'ACTIVE', 'DISABLED'],
            example: 'ACTIVE',
          },
          preferences: {
            type: 'object',
            nullable: true,
            additionalProperties: true,
            description: 'Пользовательские настройки.',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },

      AuthSessionResponse: {
        type: 'object',
        additionalProperties: false,
        required: ['token', 'user'],
        properties: {
          token: {
            type: 'string',
            description: 'JWT для Bearer-аутентификации.',
          },
          user: {
            $ref: '#/components/schemas/AuthUser',
          },
        },
      },

      CurrentSessionResponse: {
        type: 'object',
        additionalProperties: false,
        required: ['user'],
        properties: {
          user: {
            $ref: '#/components/schemas/AuthUser',
          },
        },
      },

      UsersResponse: {
        type: 'object',
        additionalProperties: false,
        required: ['users'],
        properties: {
          users: {
            type: 'array',
            items: {
              $ref: '#/components/schemas/User',
            },
          },
        },
      },

      UpdateUserRoleRequest: {
        type: 'object',
        additionalProperties: false,
        required: ['role'],
        properties: {
          role: {
            type: 'string',
            enum: ['ADMIN', 'USER'],
            example: 'USER',
          },
        },
      },

      UserResponse: {
        type: 'object',
        additionalProperties: false,
        required: ['user'],
        properties: {
          user: {
            $ref: '#/components/schemas/User',
          },
        },
      },
    },

    responses: {
      Unauthorized: errorResponse('Требуется аутентификация.', 'Нужна авторизация'),

      Forbidden: errorResponse('Недостаточно прав для выполнения операции.', 'Недостаточно прав'),

      InternalServerError: errorResponse('Внутренняя ошибка сервера.', 'Внутренняя ошибка сервера'),
    },
  },

  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Проверить состояние backend',
        operationId: 'getHealth',
        responses: {
          200: {
            description: 'Backend доступен.',
            content: jsonContent('#/components/schemas/HealthResponse'),
          },
        },
      },
    },

    '/v1/auth/registrations': {
      post: {
        tags: ['Authentication'],
        summary: 'Начать регистрацию',
        description: [
          'Создаёт незавершённую регистрацию пользователя.',
          'Возвращает Registration Token только один раз.',
          'Срок действия регистрации — 30 минут.',
          'На этом этапе пользователь ещё не активен.',
        ].join('\n'),
        operationId: 'startRegistration',
        requestBody: {
          required: true,
          content: jsonContent('#/components/schemas/StartRegistrationRequest'),
        },
        responses: {
          201: {
            description: 'Регистрация создана.',
            content: jsonContent('#/components/schemas/StartRegistrationResponse'),
          },
          400: errorResponse('Некорректные данные регистрации.', 'Некорректные данные регистрации'),
          409: errorResponse(
            'Логин или email уже используются.',
            'Пользователь с таким логином уже существует',
          ),
          500: internalServerErrorResponse,
        },
      },
    },

    '/v1/auth/registrations/{id}/pin': {
      put: {
        tags: ['Authentication'],
        summary: 'Установить PIN регистрации',
        description: [
          'Устанавливает четырёхзначный PIN для незавершённой регистрации.',
          'PIN хранится в виде Argon2id-хеша.',
          'Для поиска PIN используется HMAC-SHA256 индекс.',
          'Один PIN может принадлежать только одному пользователю.',
        ].join('\n'),
        operationId: 'setRegistrationPin',
        parameters: [
          {
            $ref: '#/components/parameters/ObjectId',
          },
          {
            $ref: '#/components/parameters/RegistrationToken',
          },
        ],
        requestBody: {
          required: true,
          content: jsonContent('#/components/schemas/PinRequest'),
        },
        responses: {
          200: {
            description: 'PIN установлен.',
            content: jsonContent('#/components/schemas/SetRegistrationPinResponse'),
          },
          400: errorResponse('Некорректный PIN.', 'PIN должен содержать ровно 4 цифры'),
          404: errorResponse(
            'Регистрация не найдена или Registration Token недействителен.',
            'Регистрация не найдена или недействительна',
          ),
          409: errorResponse(
            'PIN уже установлен или используется другим пользователем.',
            'Этот PIN уже используется. Выберите другой PIN',
          ),
          410: errorResponse('Срок действия регистрации истёк.', 'Срок действия регистрации истёк'),
          500: internalServerErrorResponse,
        },
      },
    },

    '/v1/auth/registrations/{id}/confirm': {
      post: {
        tags: ['Authentication'],
        summary: 'Подтвердить регистрацию',
        description: [
          'Проверяет установленный PIN, активирует пользователя и создаёт серверную Session.',
          'Первый успешно завершивший регистрацию пользователь получает роль ADMIN.',
          'Последующие пользователи получают роль USER.',
          'JWT возвращается в JSON-ответе.',
        ].join('\n'),
        operationId: 'completeRegistration',
        parameters: [
          {
            $ref: '#/components/parameters/ObjectId',
          },
          {
            $ref: '#/components/parameters/RegistrationToken',
          },
        ],
        requestBody: {
          required: true,
          content: jsonContent('#/components/schemas/PinRequest'),
        },
        responses: {
          201: {
            description: 'Регистрация завершена, пользователь активирован, Session создана.',
            content: jsonContent('#/components/schemas/AuthSessionResponse'),
          },
          400: errorResponse('PIN подтверждения неверен.', 'Неверный PIN подтверждения'),
          404: errorResponse(
            'Регистрация не найдена или недействительна.',
            'Регистрация не найдена или недействительна',
          ),
          409: errorResponse(
            'Регистрация не готова к подтверждению.',
            'PIN для регистрации ещё не установлен',
          ),
          410: errorResponse('Срок действия регистрации истёк.', 'Срок действия регистрации истёк'),
          500: internalServerErrorResponse,
        },
      },
    },

    '/v1/auth/sessions': {
      post: {
        tags: ['Authentication'],
        summary: 'Войти по PIN',
        description: [
          'Находит активного пользователя по HMAC-индексу PIN.',
          'Проверяет Argon2id-хеш PIN.',
          'При успехе создаёт серверную Session и возвращает JWT.',
          'При превышении лимита попыток возвращает HTTP 429 и Retry-After.',
        ].join('\n'),
        operationId: 'loginWithPin',
        requestBody: {
          required: true,
          content: jsonContent('#/components/schemas/PinRequest'),
        },
        responses: {
          200: {
            description: 'Аутентификация успешна.',
            content: jsonContent('#/components/schemas/AuthSessionResponse'),
          },
          400: errorResponse('Некорректный PIN.', 'PIN должен содержать ровно 4 цифры'),
          401: unauthorizedResponse,
          429: {
            description: 'Превышен лимит неудачных попыток входа.',
            headers: {
              'Retry-After': {
                description: 'Количество секунд до повторной попытки.',
                schema: {
                  type: 'integer',
                  minimum: 1,
                },
              },
            },
            content: jsonContent('#/components/schemas/ErrorResponse'),
          },
          500: internalServerErrorResponse,
        },
      },
    },

    '/v1/auth/session': {
      get: {
        tags: ['Authentication'],
        summary: 'Получить текущую сессию',
        description: [
          'Проверяет Bearer JWT, серверную MongoDB Session и активность пользователя.',
          'Этот маршрут не продлевает idle timeout.',
          'Idle timeout — 10 минут; absolute timeout — 7 дней.',
        ].join('\n'),
        operationId: 'getCurrentSession',
        security: bearerSecurity,
        responses: {
          200: {
            description: 'Текущая сессия действительна.',
            content: jsonContent('#/components/schemas/CurrentSessionResponse'),
          },
          401: unauthorizedResponse,
          500: internalServerErrorResponse,
        },
      },
    },

    '/users': {
      get: {
        tags: ['Users'],
        summary: 'Получить список пользователей',
        description: 'Доступно только пользователям с ролью ADMIN.',
        operationId: 'getUsers',
        security: bearerSecurity,
        'x-required-roles': ['ADMIN'],
        responses: {
          200: {
            description: 'Список пользователей.',
            content: jsonContent('#/components/schemas/UsersResponse'),
          },
          401: unauthorizedResponse,
          403: forbiddenResponse,
          500: internalServerErrorResponse,
        },
      },
    },

    '/users/{id}/role': {
      patch: {
        tags: ['Users'],
        summary: 'Изменить роль пользователя',
        description: [
          'Доступно только пользователям с ролью ADMIN.',
          'Допустимые роли: ADMIN и USER.',
          'Нельзя понизить роль последнего активного администратора.',
        ].join('\n'),
        operationId: 'updateUserRole',
        security: bearerSecurity,
        'x-required-roles': ['ADMIN'],
        parameters: [
          {
            $ref: '#/components/parameters/ObjectId',
          },
        ],
        requestBody: {
          required: true,
          content: jsonContent('#/components/schemas/UpdateUserRoleRequest'),
        },
        responses: {
          200: {
            description: 'Роль пользователя обновлена.',
            content: jsonContent('#/components/schemas/UserResponse'),
          },
          400: errorResponse(
            'Некорректный идентификатор или роль пользователя.',
            'Некорректный идентификатор пользователя',
          ),
          401: unauthorizedResponse,
          403: forbiddenResponse,
          404: errorResponse('Пользователь не найден.', 'Пользователь не найден'),
          409: errorResponse(
            'Нельзя изменить роль последнего активного администратора.',
            'Нельзя удалить или разжаловать последнего администратора',
          ),
          500: internalServerErrorResponse,
        },
      },
    },

    '/users/{id}': {
      delete: {
        tags: ['Users'],
        summary: 'Удалить пользователя',
        description: [
          'Доступно только пользователям с ролью ADMIN.',
          'Удаляет пользователя и все связанные с ним серверные Sessions.',
          'Удаление выполняется в MongoDB-транзакции.',
          'Нельзя удалить последнего активного администратора.',
        ].join('\n'),
        operationId: 'deleteUser',
        security: bearerSecurity,
        'x-required-roles': ['ADMIN'],
        parameters: [
          {
            $ref: '#/components/parameters/ObjectId',
          },
        ],
        responses: {
          204: {
            description: 'Пользователь и его Sessions удалены.',
          },
          400: errorResponse(
            'Некорректный идентификатор пользователя.',
            'Некорректный идентификатор пользователя',
          ),
          401: unauthorizedResponse,
          403: forbiddenResponse,
          404: errorResponse('Пользователь не найден.', 'Пользователь не найден'),
          409: errorResponse(
            'Нельзя удалить последнего активного администратора.',
            'Нельзя удалить или разжаловать последнего администратора',
          ),
          500: internalServerErrorResponse,
        },
      },
    },
  },
});
