import crypto from 'node:crypto';
import db from '../config/db.js';

/**
 * Generate a verification token, hash it and store it in the database.
 * Only one active verification token is allowed per user.
 */
export const createEmailVerificationToken = async (userId) => {
  const rawToken = crypto.randomBytes(32).toString('hex');

  const tokenHash = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Invalidate previous tokens.
    await connection.execute(
      'DELETE FROM email_verification_tokens WHERE user_id = ?',
      [userId]
    );

    // Store the new hashed token.
    await connection.execute(
      `INSERT INTO email_verification_tokens
       (user_id, token_hash, expires_at)
       VALUES (?, ?, ?)`,
      [userId, tokenHash, expiresAt]
    );

    await connection.commit();

    return rawToken;

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
};


/**
 * Verify the user's email using the supplied token.
 */
export const verifyEmailToken = async (rawToken) => {
  if (
    typeof rawToken !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(rawToken)
  ) {
    return {
      success: false,
      message: 'Invalid verification token.',
    };
  }

  const tokenHash = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT id, user_id, expires_at
       FROM email_verification_tokens
       WHERE token_hash = ?
       FOR UPDATE`,
      [tokenHash]
    );

    if (rows.length === 0) {
      await connection.rollback();

      return {
        success: false,
        message: 'Invalid or already used verification token.',
      };
    }

    const tokenRecord = rows[0];

    // Check expiration.
    if (new Date(tokenRecord.expires_at).getTime() <= Date.now()) {
      await connection.execute(
        'DELETE FROM email_verification_tokens WHERE id = ?',
        [tokenRecord.id]
      );

      await connection.commit();

      return {
        success: false,
        message: 'Verification link has expired. Please request a new one.',
      };
    }

    // Mark the user's email as verified.
    await connection.execute(
      `UPDATE users
       SET email_verified_at = NOW()
       WHERE id = ? AND email_verified_at IS NULL`,
      [tokenRecord.user_id]
    );

    // Delete the used token.
    await connection.execute(
      'DELETE FROM email_verification_tokens WHERE id = ?',
      [tokenRecord.id]
    );

    await connection.commit();

    return {
      success: true,
      message: 'Email successfully verified.',
    };

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
};


/**
 * Check whether a user has verified their email.
 */
export const isEmailVerified = async (userId) => {
  const [rows] = await db.execute(
    'SELECT email_verified_at FROM users WHERE id = ?',
    [userId]
  );

  return rows.length > 0 && rows[0].email_verified_at !== null;
};