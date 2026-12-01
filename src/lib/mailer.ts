/**
 * Transactional email transport.
 *
 * Server-only. Wraps nodemailer over plain SMTP so the same code works for Gmail
 * (smtp.gmail.com with an App Password) and any other SMTP provider.
 *
 * Everything is driven by env, and the helpers never throw: if mail is not
 * configured or the provider rejects a message we log a warning and return
 * `{ sent: false }` so a signup / password reset / certificate issuance can
 * never fail because of email.
 *
 * Env:
 *   SMTP_HOST   default smtp.gmail.com
 *   SMTP_PORT   default 465 (use 587 with SMTP_SECURE=false for STARTTLS)
 *   SMTP_SECURE default true when the port is 465
 *   SMTP_USER   mailbox login, e.g. mithraj9707@gmail.com
 *   SMTP_PASS   App Password (spaces are stripped, so "abcd efgh ijkl mnop" works)
 *   MAIL_FROM   optional friendly From, e.g. "SYLLAVUE <mithraj9707@gmail.com>"
 */
import nodemailer, { type Transporter } from 'nodemailer';

const HOST = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
const PORT = Number(process.env.SMTP_PORT || 465);
const SECURE =
  process.env.SMTP_SECURE === undefined || process.env.SMTP_SECURE === ''
    ? PORT === 465
    : process.env.SMTP_SECURE !== 'false';
const USER = (process.env.SMTP_USER || '').trim();
const PASS = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
const FROM = (process.env.MAIL_FROM || (USER ? `SYLLAVUE <${USER}>` : '')).trim();
const REPLY_TO = (process.env.MAIL_REPLY_TO || '').trim();

let transporter: Transporter | null = null;

export function isMailConfigured(): boolean {
  return Boolean(HOST && USER && PASS && FROM);
}

function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: HOST,
      port: PORT,
      secure: SECURE,
      auth: { user: USER, pass: PASS },
      tls: { minVersion: 'TLSv1.2' },
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 20_000,
    });
  }
  return transporter;
}

export type MailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

export type MailResult = {
  sent: boolean;
  skipped?: boolean;
  error?: string;
  messageId?: string;
};

/** Sends one message. Never throws. */
export async function sendMail({ to, subject, html, text, replyTo }: MailInput): Promise<MailResult> {
  if (!isMailConfigured()) {
    console.warn(`[mail] skipped "${subject}" to ${to}: SMTP credentials are not configured.`);
    return { sent: false, skipped: true, error: 'SMTP is not configured.' };
  }
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    console.warn(`[mail] skipped "${subject}": invalid recipient "${to}".`);
    return { sent: false, skipped: true, error: 'Invalid recipient address.' };
  }

  try {
    const info = await getTransporter().sendMail({
      from: FROM,
      to,
      subject,
      html,
      text,
      ...(replyTo || REPLY_TO ? { replyTo: replyTo || REPLY_TO } : {}),
    });
    return { sent: true, messageId: info.messageId };
  } catch (error: any) {
    console.error(`[mail] failed to send "${subject}" to ${to}:`, error?.message || error);
    return { sent: false, error: error?.message || 'Mail delivery failed.' };
  }
}

/** Diagnostic snapshot for `/api/email` and the self-test script. Secrets stay masked. */
export function mailStatus() {
  const mask = (value: string) =>
    value ? `${value.slice(0, 2)}${'*'.repeat(Math.max(0, Math.min(6, value.length - 2)))}` : '(missing)';
  return {
    configured: isMailConfigured(),
    host: HOST || '(missing)',
    port: PORT,
    secure: SECURE,
    user: USER || '(missing)',
    password: mask(PASS),
    from: FROM || '(missing)',
  };
}

/** Verifies the SMTP handshake + auth without sending anything. */
export async function verifyMailConnection(): Promise<{ ok: boolean; error?: string }> {
  if (!isMailConfigured()) {
    return { ok: false, error: 'SMTP credentials are not configured.' };
  }
  try {
    await getTransporter().verify();
    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error?.message || 'SMTP verification failed.' };
  }
}
