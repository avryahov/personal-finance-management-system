import argon2 from "argon2";

const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

export async function hashPassword(password) {
  if (typeof password !== "string" || password.length === 0) {
    throw new TypeError("Password must be a non-empty string");
  }

  return argon2.hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(passwordHash, password) {
  if (
    typeof passwordHash !== "string" ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    return false;
  }

  return argon2.verify(passwordHash, password);
}

export async function hashPin(pin) {
  if (typeof pin !== "string" || !/^\d{4}$/.test(pin)) {
    throw new TypeError("PIN must contain exactly 4 digits");
  }

  return argon2.hash(pin, ARGON2_OPTIONS);
}

export async function verifyPin(pinHash, pin) {
  if (
    typeof pinHash !== "string" ||
    typeof pin !== "string" ||
    !/^\d{4}$/.test(pin)
  ) {
    return false;
  }

  return argon2.verify(pinHash, pin);
}
