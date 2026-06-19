require('dotenv').config();

const express    = require('express');
const nodemailer = require('nodemailer');
const cors       = require('cors');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

const OWNER_EMAIL = 'rupamthakuroriginal@gmail.com';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  family: 4,
  auth: {
    user: process.env.EMAIL_USER || OWNER_EMAIL,
    pass: process.env.EMAIL_PASS,
  },
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/contact', async (req, res) => {
  const { name, email, project, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  const mailOptions = {
    from   : `"Portfolio Contact" <${process.env.EMAIL_USER || OWNER_EMAIL}>`,
    to     : OWNER_EMAIL,
    replyTo: email,
    subject: `New Enquiry — ${escHtml(project || 'General')} from ${escHtml(name)}`,
    html   : `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;
                  background:#1C1C1F;color:#F0EDE8;border-radius:12px;
                  overflow:hidden;border:1px solid #2A2A2E;">
        <div style="background:#7B2FFF;padding:24px 32px;">
          <h2 style="margin:0;font-size:20px;letter-spacing:.08em;
                     font-family:sans-serif;font-weight:700;">
            NEW PROJECT ENQUIRY
          </h2>
          <p style="margin:6px 0 0;font-size:13px;opacity:.8;">
            Sent via your portfolio contact form
          </p>
        </div>
        <div style="padding:32px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:10px 0;color:#888890;width:110px;
                         font-size:12px;letter-spacing:.08em;text-transform:uppercase;">
                Name
              </td>
              <td style="padding:10px 0;font-weight:600;font-size:15px;">
                ${escHtml(name)}
              </td>
            </tr>
            <tr style="border-top:1px solid #2A2A2E;">
              <td style="padding:10px 0;color:#888890;font-size:12px;
                         letter-spacing:.08em;text-transform:uppercase;">
                Email
              </td>
              <td style="padding:10px 0;font-size:15px;">
                <a href="mailto:${escHtml(email)}"
                   style="color:#9B5FFF;text-decoration:none;">
                  ${escHtml(email)}
                </a>
              </td>
            </tr>
            <tr style="border-top:1px solid #2A2A2E;">
              <td style="padding:10px 0;color:#888890;font-size:12px;
                         letter-spacing:.08em;text-transform:uppercase;">
                Project
              </td>
              <td style="padding:10px 0;font-size:15px;">
                ${escHtml(project || '—')}
              </td>
            </tr>
          </table>
          <div style="margin-top:24px;padding-top:24px;border-top:1px solid #2A2A2E;">
            <p style="color:#888890;font-size:12px;letter-spacing:.08em;
                      text-transform:uppercase;margin-bottom:10px;">
              Message
            </p>
            <p style="line-height:1.8;font-size:15px;color:#F0EDE8;margin:0;">
              ${escHtml(message).replace(/\n/g, '<br>')}
            </p>
          </div>
          <div style="margin-top:32px;padding:16px 20px;background:#111113;
                      border-radius:8px;border-left:3px solid #7B2FFF;">
            <p style="margin:0;font-size:13px;color:#888890;line-height:1.6;">
              Hit <strong style="color:#F0EDE8;">Reply</strong> to respond directly
              to <strong style="color:#9B5FFF;">${escHtml(email)}</strong>
            </p>
          </div>
        </div>
        <div style="padding:16px 32px;border-top:1px solid #2A2A2E;
                    background:#111113;text-align:center;">
          <p style="margin:0;font-size:12px;color:#555560;">
            Delivered to ${OWNER_EMAIL} · Alex Mercer Portfolio
          </p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`[${new Date().toISOString()}] ✓ Enquiry from ${name} <${email}> → ${OWNER_EMAIL}`);
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error(`[${new Date().toISOString()}] ✗ Mailer error:`, err.message);
    return res.status(500).json({ error: 'Failed to send email. Check your .env configuration.' });
  }
});

/* Fallback — serve g.html for any unmatched GET */
app.get('/{*path}', (_req, res) => {
  res.sendFile(path.join(__dirname, 'g.html'));
});

function escHtml(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#039;');
}

app.listen(PORT, () => {
  console.log(`\n🚀  Server running  →  http://localhost:${PORT}`);
  console.log(`📬  Enquiries will be sent to  →  ${OWNER_EMAIL}\n`);
});