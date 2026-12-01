/**
 * Branded transactional email templates.
 *
 * HTML here is deliberately table-based with inline styles: email clients strip
 * <style> blocks and don't support flex/grid. Colours come from the SYLLAVUE
 * palette in tailwind.config.ts (navy-900, brand-blue, brand-purple).
 */
import type { MailInput } from './mailer';

export type EmailContent = Pick<MailInput, 'subject' | 'html' | 'text'>;

const NAVY = '#0b192c';
const NAVY_SOFT = '#1e3e62';
const BLUE = '#2563eb';
const PURPLE = '#7c3aed';
const TEXT = '#1e293b';
const MUTED = '#64748b';
const BORDER = '#e2e8f0';
const CANVAS = '#f0f4f8';
const EMERALD = '#059669';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

function layout({
  preheader,
  heading,
  intro,
  blocks,
  footnote,
}: {
  preheader: string;
  heading: string;
  intro: string;
  blocks: string;
  footnote: string;
}) {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background:${CANVAS};-webkit-font-smoothing:antialiased;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${CANVAS};padding:32px 16px;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border:1px solid ${BORDER};border-radius:16px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
        <tr>
          <td style="background:${NAVY};padding:22px 32px;">
            <span style="font-size:18px;font-weight:800;letter-spacing:0.08em;color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">SYLLA<span style="color:#60a5fa;">VUE</span></span>
            <div style="font-size:10px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:#a5b4fc;padding-top:4px;">Learn. Speak. Express.</div>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 32px 8px 32px;">
            <h1 style="margin:0 0 12px 0;font-size:21px;line-height:1.35;font-weight:800;color:${NAVY};">${escapeHtml(heading)}</h1>
            <p style="margin:0;font-size:14px;line-height:1.7;color:${TEXT};">${intro}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 32px 32px 32px;font-size:14px;line-height:1.7;color:${TEXT};">
            ${blocks}
          </td>
        </tr>
        <tr>
          <td style="padding:18px 32px;background:#f8fafc;border-top:1px solid ${BORDER};">
            <p style="margin:0;font-size:11px;line-height:1.6;color:${MUTED};">${footnote}</p>
            <p style="margin:8px 0 0 0;font-size:11px;line-height:1.6;color:${MUTED};">
              &copy; ${new Date().getFullYear()} SYLLAVUE Inc. &middot; Learn. Speak. Express.
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

function button(href: string, label: string, color = BLUE) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px 0;">
  <tr>
    <td align="center" style="border-radius:10px;background:${color};">
      <a href="${href}" target="_blank" rel="noopener" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;">${escapeHtml(label)}</a>
    </td>
  </tr>
</table>`;
}

function panel(html: string, background = '#f8fafc', border = BORDER) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${background};border:1px solid ${border};border-radius:12px;margin:0 0 20px 0;">
  <tr><td style="padding:16px 18px;font-size:13px;line-height:1.7;color:${TEXT};">${html}</td></tr>
</table>`;
}

/* ------------------------------------------------------------------ reset ---- */
export function passwordResetEmail({
  name,
  resetUrl,
  expiresMinutes = 30,
}: {
  name?: string;
  resetUrl: string;
  expiresMinutes?: number;
}): EmailContent {
  const greeting = name ? `Hi ${escapeHtml(name)},` : 'Hi there,';
  const html = layout({
    preheader: `Reset your SYLLAVUE password. This link expires in ${expiresMinutes} minutes.`,
    heading: 'Reset your password',
    intro: `${greeting} we received a request to reset the password for your SYLLAVUE account.`,
    blocks: `
      ${button(resetUrl, 'Choose a new password')}
      <p style="margin:0 0 16px 0;font-size:13px;line-height:1.7;color:${MUTED};">
        This link can be used once and expires in <strong style="color:${TEXT};">${expiresMinutes} minutes</strong>.
      </p>
      ${panel(`If the button doesn't work, copy this link into your browser:<br />
        <a href="${resetUrl}" target="_blank" rel="noopener" style="color:${BLUE};word-break:break-all;font-size:12px;">${escapeHtml(resetUrl)}</a>`)}
      ${panel(
        `<strong>Didn't request this?</strong> You can safely ignore this email &mdash; your password stays unchanged.`,
        '#fff7ed',
        '#fed7aa'
      )}
    `,
    footnote:
      'You are receiving this email because a password reset was requested for your SYLLAVUE account. SYLLAVUE will never ask for your password by email.',
  });
  const text = [
    greeting,
    '',
    'We received a request to reset the password for your SYLLAVUE account.',
    `Reset link (valid once, expires in ${expiresMinutes} minutes):`,
    resetUrl,
    '',
    "If you didn't request this, you can ignore this email - your password stays unchanged.",
    '',
    'SYLLAVUE - Learn. Speak. Express.',
  ].join('\n');
  return { subject: 'Reset your SYLLAVUE password', html, text };
}

/* ---------------------------------------------------------------- welcome ---- */
export function welcomeEmail({
  name,
  appUrl,
}: {
  name?: string;
  appUrl: string;
}): EmailContent {
  const first = (name || 'there').trim().split(/\s+/)[0];
  const html = layout({
    preheader: 'Welcome to SYLLAVUE - your AI English learning journey starts now.',
    heading: `Welcome aboard, ${escapeHtml(first)}!`,
    intro:
      'Your SYLLAVUE account is ready. You now have an AI-powered English coach for speaking, listening, reading and writing.',
    blocks: `
      ${panel(
        `<strong>Where to start</strong><br />
         1. Pick your learning mode &mdash; Newbie, Student or Professional.<br />
         2. Work through the 6 stages of each course: learn, understand, practice, apply, AI feedback, test.<br />
         3. Take the final exam to unlock the next mode and earn your certificate.`,
        '#eff6ff',
        '#bfdbfe'
      )}
      ${button(`${appUrl}/select-mode`, 'Start learning')}
      <p style="margin:0;font-size:13px;line-height:1.7;color:${MUTED};">
        Tip: 10 focused minutes a day beats one long session a week. Your streak tracker is on the dashboard.
      </p>
    `,
    footnote: 'You are receiving this email because you created a SYLLAVUE account with this address.',
  });
  const text = [
    `Welcome aboard, ${first}!`,
    '',
    'Your SYLLAVUE account is ready. You now have an AI-powered English coach for speaking, listening, reading and writing.',
    '',
    'Where to start:',
    '1. Pick your learning mode - Newbie, Student or Professional.',
    '2. Work through the 6 stages of each course.',
    '3. Take the final exam to unlock the next mode and earn your certificate.',
    '',
    `Start learning: ${appUrl}/select-mode`,
    '',
    'SYLLAVUE - Learn. Speak. Express.',
  ].join('\n');
  return { subject: 'Welcome to SYLLAVUE - let’s start learning', html, text };
}

/* ------------------------------------------------------------ certificate ---- */
export function certificateEmail({
  name,
  certificateTitle,
  certificateId,
  grade,
  score,
  verifyUrl,
}: {
  name?: string;
  certificateTitle: string;
  certificateId: string;
  grade: string;
  score: number;
  verifyUrl: string;
}): EmailContent {
  const greeting = name ? `Congratulations, ${escapeHtml(name.split(/\s+/)[0])}!` : 'Congratulations!';
  const html = layout({
    preheader: `Your ${certificateTitle} has been issued. Certificate ID ${certificateId}.`,
    heading: greeting,
    intro: `You passed your final assessment and earned the <strong>${escapeHtml(
      certificateTitle
    )}</strong>. Your certificate is now on your SYLLAVUE profile.`,
    blocks: `
      ${panel(
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="padding:2px 0;font-size:12px;color:${MUTED};width:40%;">Certificate ID</td>
            <td style="padding:2px 0;font-size:13px;font-weight:700;color:${TEXT};">${escapeHtml(certificateId)}</td>
          </tr>
          <tr>
            <td style="padding:2px 0;font-size:12px;color:${MUTED};">Final score</td>
            <td style="padding:2px 0;font-size:13px;font-weight:700;color:${TEXT};">${Math.round(score)}%</td>
          </tr>
          <tr>
            <td style="padding:2px 0;font-size:12px;color:${MUTED};">Grade</td>
            <td style="padding:2px 0;font-size:13px;font-weight:700;color:${EMERALD};">${escapeHtml(grade)}</td>
          </tr>
        </table>`
      )}
      ${button(`${verifyUrl}`, 'View & verify certificate', PURPLE)}
      <p style="margin:0;font-size:13px;line-height:1.7;color:${MUTED};">
        Share the verification link with employers &mdash; anyone can confirm the certificate is authentic: <br />
        <a href="${verifyUrl}" target="_blank" rel="noopener" style="color:${BLUE};word-break:break-all;font-size:12px;">${escapeHtml(
          verifyUrl
        )}</a>
      </p>
    `,
    footnote: 'You are receiving this email because a SYLLAVUE certificate was issued to your account.',
  });
  const text = [
    greeting,
    '',
    `You passed your final assessment and earned the ${certificateTitle}.`,
    '',
    `Certificate ID: ${certificateId}`,
    `Final score: ${Math.round(score)}%`,
    `Grade: ${grade}`,
    '',
    `View and verify: ${verifyUrl}`,
    '',
    'SYLLAVUE - Learn. Speak. Express.',
  ].join('\n');
  return { subject: `Your SYLLAVUE certificate is ready (${certificateId})`, html, text };
}

/* ------------------------------------------------------- password changed ---- */
export function passwordChangedEmail({
  name,
  changedAt,
  appUrl,
  wasReset = false,
}: {
  name?: string;
  changedAt: Date;
  appUrl: string;
  wasReset?: boolean;
}): EmailContent {
  const greeting = name ? `Hi ${escapeHtml(name.split(/\s+/)[0])},` : 'Hi there,';
  const when = changedAt.toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  });
  const html = layout({
    preheader: 'Your SYLLAVUE password was changed.',
    heading: 'Your password was changed',
    intro: `${greeting} the password on your SYLLAVUE account was ${
      wasReset ? 'reset using a recovery link' : 'updated from your profile'
    }.`,
    blocks: `
      ${panel(
        `<strong>When:</strong> ${escapeHtml(when)} UTC<br />
         If this was you, there is nothing else to do.`
      )}
      ${panel(
        `<strong>Wasn't you?</strong> Reset your password immediately and contact support &mdash; someone else may have access to your account.`,
        '#fef2f2',
        '#fecaca'
      )}
      ${button(`${appUrl}/forgot-password`, 'Secure my account')}
    `,
    footnote: 'You are receiving this email because the password on your SYLLAVUE account was changed.',
  });
  const text = [
    greeting,
    '',
    `The password on your SYLLAVUE account was ${wasReset ? 'reset using a recovery link' : 'updated from your profile'}.`,
    `When: ${when} UTC`,
    '',
    "If this wasn't you, reset your password immediately and contact support.",
    `${appUrl}/forgot-password`,
    '',
    'SYLLAVUE - Learn. Speak. Express.',
  ].join('\n');
  return { subject: 'Your SYLLAVUE password was changed', html, text };
}
