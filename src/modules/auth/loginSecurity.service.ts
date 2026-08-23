import prisma from "../../config/db";


// =========================================================
// CONFIGURATION
// =========================================================

const MAX_FAILED_ATTEMPTS = 5;

// Account lock duration
const LOCK_DURATION_MS = 15 * 60 * 1000;

// Failed-attempt window
const FAILURE_WINDOW_MS = 15 * 60 * 1000;


// =========================================================
// NORMALIZE LOGIN IDENTIFIER
// =========================================================

export const normalizeLoginIdentifier = (
  email: string
): string => {
  return email.trim().toLowerCase();
};


// =========================================================
// CHECK ACCOUNT LOCK
// =========================================================

export const checkLoginLock = async (
  email: string
) => {

  const identifier =
    normalizeLoginIdentifier(email);

  const record =
    await prisma.loginAttempt.findUnique({
      where: {
        identifier,
      },
    });

  if (!record) {
    return {
      locked: false,
    };
  }

  // -------------------------------------------------------
  // No active lock
  // -------------------------------------------------------

  if (!record.lockedUntil) {
    return {
      locked: false,
    };
  }


  // -------------------------------------------------------
  // Lock expired
  // -------------------------------------------------------

  if (record.lockedUntil <= new Date()) {

    await prisma.loginAttempt.update({
      where: {
        identifier,
      },

      data: {
        failedCount: 0,
        firstFailedAt: null,
        lockedUntil: null,
      },
    });

    return {
      locked: false,
    };
  }


  // -------------------------------------------------------
  // Account is still locked
  // -------------------------------------------------------

  return {
    locked: true,
    lockedUntil: record.lockedUntil,
  };
};


// =========================================================
// RECORD FAILED LOGIN
// =========================================================

export const recordFailedLogin = async (
  email: string
) => {

  const identifier =
    normalizeLoginIdentifier(email);

  const now = new Date();


  const existing =
    await prisma.loginAttempt.findUnique({
      where: {
        identifier,
      },
    });


  // -------------------------------------------------------
  // First failed attempt
  // -------------------------------------------------------

  if (!existing) {

    await prisma.loginAttempt.create({
      data: {
        identifier,
        failedCount: 1,
        firstFailedAt: now,
        lastFailedAt: now,
      },
    });

    return {
      locked: false,
      failedCount: 1,
    };
  }


  // -------------------------------------------------------
  // Failure window expired
  // -------------------------------------------------------

  if (
    !existing.firstFailedAt ||
    now.getTime() -
      existing.firstFailedAt.getTime() >
      FAILURE_WINDOW_MS
  ) {

    await prisma.loginAttempt.update({
      where: {
        identifier,
      },

      data: {
        failedCount: 1,
        firstFailedAt: now,
        lastFailedAt: now,
        lockedUntil: null,
      },
    });

    return {
      locked: false,
      failedCount: 1,
    };
  }


  // -------------------------------------------------------
  // Increment failed attempts
  // -------------------------------------------------------

  const failedCount =
    existing.failedCount + 1;


  // -------------------------------------------------------
  // Lock account
  // -------------------------------------------------------

  if (failedCount >= MAX_FAILED_ATTEMPTS) {

    const lockedUntil =
      new Date(
        now.getTime() +
          LOCK_DURATION_MS
      );


    await prisma.loginAttempt.update({
      where: {
        identifier,
      },

      data: {
        failedCount,
        lastFailedAt: now,
        lockedUntil,
      },
    });


    return {
      locked: true,
      failedCount,
      lockedUntil,
    };
  }


  // -------------------------------------------------------
  // Update failed attempt count
  // -------------------------------------------------------

  await prisma.loginAttempt.update({
    where: {
      identifier,
    },

    data: {
      failedCount,
      lastFailedAt: now,
    },
  });


  return {
    locked: false,
    failedCount,
  };
};


// =========================================================
// RESET FAILED LOGIN STATE
// =========================================================

export const resetLoginAttempts = async (
  email: string
) => {

  const identifier =
    normalizeLoginIdentifier(email);

  await prisma.loginAttempt.deleteMany({
    where: {
      identifier,
    },
  });
};