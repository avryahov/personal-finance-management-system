import dotenv from 'dotenv';

dotenv.config();

const readRequired = (key) => {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
};

const readPort = () => {
  const port = Number(readRequired('PORT'));

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return port;
};

export const readPinIndexEnv = () => {
  const pinIndexSecret = readRequired('PIN_INDEX_SECRET');

  if (Buffer.byteLength(pinIndexSecret, 'utf8') < 32) {
    throw new Error('PIN_INDEX_SECRET must contain at least 32 bytes');
  }

  return {
    pinIndexSecret,
  };
};

export const readDatabaseEnv = () => ({
  mongoUri: readRequired('MONGO_URI'),
});

export const readServerEnv = () => ({
  port: readPort(),
  mongoUri: readRequired('MONGO_URI'),
  clientOrigin: readRequired('CLIENT_ORIGIN'),
  jwtSecret: readRequired('JWT_SECRET'),
  pinIndexSecret: readPinIndexEnv().pinIndexSecret,
});
