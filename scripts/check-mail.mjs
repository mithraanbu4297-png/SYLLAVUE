/**
 * SMTP / Gmail self-test.
 *
 *   npm run mail:check                      # handshake + auth only, sends nothing
 *   npm run mail:check -- --send you@mail    # also delivers a real test message
 *
 * Reads the same SMTP_* / MAIL_FROM env vars as src/lib/mailer.ts.
 * With Gmail you must use a 16-character App Password (2-Step Verification on),
 * not the account password: myaccount.google.com/apppasswords
 */
import nodemailer from 'nodemailer';

const HOST = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
const PORT = Number(process.env.SMTP_PORT || 465);
const SECURE =
  process.env.SMTP_SECURE === undefined || process.env.SMTP_SECURE === ''
    ? PORT === 465
    : process.env.SMTP_SECURE !== 'false';
const USER = (process.env.SMTP_USER || '').trim();
const PASS = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
const FROM = (process.env.MAIL_FROM || (USER ? `SYLLAVUE <${USER}>` : '')).trim();

const argIndex = process.argv.indexOf('--send');
const recipient = argIndex > -1 ? process.argv[argIndex + 1] || USER : null;

function mask(value) {
  if (!value) return '(missing)';
  return `${value.slice(0, 2)}${'*'.repeat(Math.max(0, Math.min(6, value.length - 2)))}`;
}

async function main() {
  console.log('Mail configuration');
  console.log(`  host     : ${HOST || '(missing)'}`);
  console.log(`  port     : ${PORT} (secure=${SECURE})`);
  console.log(`  user     : ${USER || '(missing)'}`);
  console.log(`  password : ${mask(PASS)}${PASS.length === 16 ? ' (16 chars, looks like an App Password)' : ''}`);
  console.log(`  from     : ${FROM || '(missing)'}`);

  if (!USER || !PASS) {
    console.error('\nMissing credentials. Set SMTP_USER and SMTP_PASS in .env.local, then re-run.');
    process.exit(1);
  }

  const transporter = nodemailer.createTransport({
    host: HOST,
    port: PORT,
    secure: SECURE,
    auth: { user: USER, pass: PASS },
    tls: { minVersion: 'TLSv1.2' },
  });

  console.log('\n1. SMTP handshake + authentication...');
  try {
    await transporter.verify();
    console.log('   OK  server reachable and credentials accepted');
  } catch (err) {
    console.error(`   FAILED  ${err?.message || err}`);
    if (/Invalid login|Username and Password not accepted|EAUTH/i.test(String(err?.message))) {
      console.error('   Gmail rejects normal passwords. Generate an App Password and use that.');
    }
    process.exit(1);
  }

  if (!recipient) {
    console.log('\nSMTP is configured and reachable. Pass --send <address> to deliver a test email.');
    process.exit(0);
  }

  console.log(`\n2. Sending a test email to ${recipient}...`);
  try {
    const info = await transporter.sendMail({
      from: FROM,
      to: recipient,
      subject: 'SYLLAVUE mail test',
      text: 'This is a test message from the SYLLAVUE app. If you can read this, SMTP delivery works.',
      html: `<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;padding:24px;background:#f0f4f8;">
        <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
          <div style="background:#0b192c;padding:18px 24px;color:#fff;font-weight:800;letter-spacing:.08em;">SYLLA<span style="color:#60a5fa;">VUE</span></div>
          <div style="padding:24px;color:#1e293b;font-size:14px;line-height:1.7;">
            <strong>Mail delivery works.</strong><br />
            This test message was sent by the SYLLAVUE app using the SMTP credentials in <code>.env.local</code>.
          </div>
        </div>
      </div>`,
    });
    console.log(`   OK  delivered, messageId=${info.messageId}`);
    console.log(`       accepted: ${JSON.stringify(info.accepted)}`);
    console.log(`       rejected: ${JSON.stringify(info.rejected)}`);
  } catch (err) {
    console.error(`   FAILED  ${err?.message || err}`);
    process.exit(1);
  }

  console.log('\nMail is fully working.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Mail check failed:', err?.message || err);
  process.exit(1);
});
