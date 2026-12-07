import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { env } from './env';
import { logger } from './logger';

const isResendConfigured =
  Boolean(env.RESEND_API_KEY) && !env.RESEND_API_KEY.includes('TODO_user');

const isSmtpConfigured = Boolean(env.EMAIL_USER && env.EMAIL_APP_PASSWORD);

const resendClient = isResendConfigured ? new Resend(env.RESEND_API_KEY) : null;

export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<{ sent: boolean; id?: string }> {
  if (env.NODE_ENV === 'test') {
    return { sent: false };
  }

  if (resendClient) {
    const { data, error } = await resendClient.emails.send({
      from: env.EMAIL_FROM,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });
    if (error) {
      logger.error({ error, to: input.to }, 'Resend email failed');
      return { sent: false };
    }
    return { sent: true, id: data?.id };
  }

  if (isSmtpConfigured) {
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: env.EMAIL_USER, pass: env.EMAIL_APP_PASSWORD },
        connectionTimeout: 10000,
      });
      const info = await transporter.sendMail({
        from: env.EMAIL_FROM || env.EMAIL_USER,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
      });
      return { sent: true, id: info.messageId };
    } catch (error) {
      logger.error({ error, to: input.to }, 'Gmail SMTP fallback email failed');
      return { sent: false };
    }
  }

  logger.debug(
    { to: input.to, subject: input.subject },
    'No email provider configured (RESEND_API_KEY or SMTP); skipping outbound email',
  );
  return { sent: false };
}
