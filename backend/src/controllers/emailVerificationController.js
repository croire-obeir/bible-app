
import db from '../config/db.js';
import { Resend } from 'resend';
import {
  createEmailVerificationToken,
  verifyEmailToken,
} from '../services/emailVerificationService.js';

const resend = new Resend(process.env.RESEND_API_KEY);

// Escape dynamic content before inserting it into HTML.
const escapeHtml = (value) => {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// Browser page displayed after clicking the verification link.
const verificationPage = (success, message) => {
  const title = success
    ? 'Adresse e-mail vérifiée'
    : 'Vérification impossible';

  const heading = success
    ? 'Votre adresse e-mail est vérifiée !'
    : 'Une erreur est survenue';

  const color = success ? '#16a34a' : '#dc2626';

  return `
    <!DOCTYPE html>
    <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title} - Croire & Obéir</title>
      </head>

      <body style="
        margin: 0;
        padding: 40px 20px;
        background: #f5f7fa;
        font-family: Arial, sans-serif;
        color: #333;
      ">

        <div style="
          max-width: 480px;
          margin: 60px auto;
          padding: 35px 25px;
          background: #ffffff;
          border-radius: 12px;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
        ">

          <h2 style="color: #1f2937;">
            Croire & Obéir
          </h2>

          <div style="
            margin: 25px auto;
            width: 55px;
            height: 55px;
            line-height: 55px;
            border-radius: 50%;
            background: ${color};
            color: white;
            font-size: 30px;
          ">
            ${success ? '&#10003;' : '&#10007;'}
          </div>

          <h2 style="color: ${color};">
            ${heading}
          </h2>

          <p style="line-height: 1.7; color: #555;">
            ${escapeHtml(message)}
          </p>

          <p style="
            margin-top: 35px;
            font-size: 13px;
            color: #999;
          ">
            Croire & Obéir
          </p>

        </div>
      </body>
    </html>
  `;
};


/**
 * Send email verification link.
 */
export const sendVerificationEmail = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (!process.env.EMAIL_VERIFICATION_URL) {
      console.error('EMAIL_VERIFICATION_URL is not configured.');

      return res.status(500).json({
        message: 'Configuration du serveur incorrecte.',
      });
    }

    const [users] = await db.execute(
      `SELECT email, email_verified_at
       FROM users
       WHERE id = ?`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: 'Utilisateur introuvable.',
      });
    }

    const user = users[0];

    if (user.email_verified_at) {
      return res.status(400).json({
        message: 'Votre adresse e-mail est déjà vérifiée.',
      });
    }

    // Validate and construct the verification URL.
    const verificationUrl = new URL(
      process.env.EMAIL_VERIFICATION_URL
    );

    if (!['https:', 'http:'].includes(verificationUrl.protocol)) {
      throw new Error('Invalid email verification URL protocol.');
    }

    // Generate a secure verification token.
    const token = await createEmailVerificationToken(userId);

    verificationUrl.searchParams.set('token', token);

    const verificationLink = verificationUrl.toString();
    const safeLink = escapeHtml(verificationLink);

    // Send verification email through Resend.
    const { error } = await resend.emails.send({
      from: 'Croire & Obéir <noreply@mail.croireobeir.org>',
      to: [user.email],
      subject: 'Vérification de votre adresse e-mail - Croire & Obéir',

      html: `
        <div style="
          font-family: Arial, sans-serif;
          color: #333;
          line-height: 1.6;
          max-width: 600px;
        ">

          <p>Bonjour,</p>

          <p>
            Merci d'utiliser <strong>Croire & Obéir</strong>.
          </p>

          <p>
            Pour confirmer que cette adresse e-mail vous appartient,
            veuillez cliquer sur le bouton ci-dessous :
          </p>

          <p style="text-align: center; margin: 30px 0;">
            <a href="${safeLink}"
               style="
                 background-color: #007AFF;
                 color: #ffffff;
                 padding: 12px 25px;
                 text-decoration: none;
                 border-radius: 6px;
                 font-weight: bold;
                 display: inline-block;
               ">
              Vérifier mon adresse e-mail
            </a>
          </p>

          <p>
            Ce lien est valable pendant <strong>24 heures</strong>.
          </p>

          <p>
            Si vous n'avez pas demandé cette vérification,
            vous pouvez simplement ignorer cet e-mail.
          </p>

          <p>
            Cordialement,<br>
            L'équipe Croire & Obéir
          </p>

          <hr style="
            border: 0;
            border-top: 1px solid #eee;
            margin-top: 30px;
          ">

          <p style="font-size: 11px; color: #999;">
            Si le bouton ne fonctionne pas, copiez ce lien dans
            votre navigateur :<br>
            ${safeLink}
          </p>

        </div>
      `,
    });

    if (error) {
      console.error('Resend Error:', error);

      return res.status(400).json({
        message: 'Impossible d’envoyer l’e-mail de vérification.',
      });
    }

    return res.status(200).json({
      message: 'Un e-mail de vérification vous a été envoyé.',
    });

  } catch (err) {
    console.error('Send Verification Error:', err);

    return res.status(500).json({
      message: 'Une erreur est survenue.',
    });
  }
};


/**
 * Verify email using the token from the email link.
 */
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== 'string') {
      return res
        .status(400)
        .type('html')
        .send(
          verificationPage(
            false,
            'Le lien de vérification est invalide ou incomplet.'
          )
        );
    }

    const result = await verifyEmailToken(token);

    if (!result.success) {
      return res
        .status(400)
        .type('html')
        .send(verificationPage(false, result.message));
    }

    return res
      .status(200)
      .type('html')
      .send(
        verificationPage(
          true,
          'Votre adresse e-mail a été vérifiée avec succès. Vous pouvez maintenant profiter de votre compte Croire & Obéir.'
        )
      );

  } catch (err) {
    console.error('Email Verification Error:', err);

    return res
      .status(500)
      .type('html')
      .send(
        verificationPage(
          false,
          'Une erreur est survenue lors de la vérification. Veuillez réessayer plus tard.'
        )
      );
  }
};
