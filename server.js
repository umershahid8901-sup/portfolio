require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

const app = express();
const E = process.env;
const USER = E.GITHUB_USER || 'umershahid8901-sup';
const TTL = (+E.CACHE_MINUTES || 10) * 60000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const CONTACT_TO = E.CONTACT_TO || 'umershahid8901@gmail.com';
const ON_VERCEL = Boolean(E.VERCEL);

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      styleSrc: ["'self'"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
    },
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use(express.json({ limit: '20kb' }));

// On Vercel the CDN serves public/ first; express.static keeps local dev and
// self-hosted Node exactly the same.
app.use(express.static(PUBLIC_DIR, {
  maxAge: '1h',
  setHeaders(res, filePath) {
    if (['.html', '.js', '.css'].includes(path.extname(filePath))) res.setHeader('Cache-Control', 'no-cache');
  },
}));

// ---- contact storage (SQLite when available, optional on serverless) ----
// Serverless filesystems are read-only except /tmp, and /tmp is per-instance,
// so storage is best effort there. Email is the durable delivery path.
const dataDir = E.DATA_DIR || (ON_VERCEL ? path.join('/tmp', 'portfolio-data') : path.join(__dirname, 'data'));
let saveContact = null;
let updateDelivery = null;
try {
  fs.mkdirSync(dataDir, { recursive: true });
  const Database = require('better-sqlite3');
  const db = new Database(path.join(dataDir, 'contact-messages.sqlite'));
  db.pragma('journal_mode = WAL');
  db.exec(`CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    delivery_status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  saveContact = db.prepare('INSERT INTO contact_messages (name,email,subject,message,delivery_status) VALUES (?,?,?,?,?)');
  updateDelivery = db.prepare('UPDATE contact_messages SET delivery_status=? WHERE id=?');
} catch (e) {
  console.warn('Contact storage disabled:', e.message);
}

// ---- health ----
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, storage: Boolean(saveContact), mail: Boolean(E.SMTP_USER && E.SMTP_PASS) });
});

// ---- GitHub (server-side, cached, stale-on-error) ----
let cache = { at: 0, data: null };
app.get('/api/repos', async (_req, res) => {
  if (cache.data && Date.now() - cache.at < TTL) return res.json(cache.data);
  try {
    const headers = { 'User-Agent': 'portfolio', Accept: 'application/vnd.github+json' };
    if (E.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + E.GITHUB_TOKEN;
    const r = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated&type=owner`, { headers });
    if (!r.ok) throw new Error('GitHub ' + r.status);
    const data = (await r.json())
      .filter((x) => !x.private && !x.fork)
      .map((x) => ({
        name: x.name,
        description: x.description,
        url: x.html_url,
        language: x.language,
        topics: x.topics || [],
        stars: x.stargazers_count,
        forks: x.forks_count,
        updated: x.pushed_at || x.updated_at,
        demo: x.homepage || null,
      }));
    cache = { at: Date.now(), data };
    res.json(data);
  } catch (e) {
    if (cache.data) return res.json(cache.data);
    res.status(502).json({ error: 'GitHub unavailable' });
  }
});

// ---- Contact form ----
const limiter = rateLimit({
  windowMs: 15 * 60000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages. Try again later.' },
});
const mailConfigured = Boolean(E.SMTP_USER && E.SMTP_PASS);
const transport = mailConfigured
  ? nodemailer.createTransport({ service: 'gmail', auth: { user: E.SMTP_USER, pass: E.SMTP_PASS } })
  : null;
if (!mailConfigured) console.warn('Contact email is disabled. Set SMTP_USER and SMTP_PASS in .env.');

const clean = (s, n) => String(s || '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);

app.post('/api/contact', limiter, async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot

  const name = clean(b.name, 100);
  const email = clean(b.email, 150);
  const subject = clean(b.subject, 150);
  const message = String(b.message || '').trim().slice(0, 4000);
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || subject.length < 3 || message.length < 10) {
    return res.status(400).json({ error: 'Please complete all fields correctly.' });
  }

  let id = null;
  if (saveContact) {
    try {
      id = saveContact.run(name, email, subject, message, 'pending').lastInsertRowid;
    } catch (e) {
      console.error('contact database error', e.message);
    }
  }

  const savedNote = id ? `Your message was saved, but email is not configured yet. Please email ${CONTACT_TO} directly.` : `Email is not configured on this deployment yet. Please email ${CONTACT_TO} directly.`;

  if (!transport) {
    if (id && updateDelivery) {
      try { updateDelivery.run('not_configured', id); } catch (e) { console.error('contact status update error', e.message); }
    }
    return res.status(202).json({ ok: true, delivery: id ? 'saved' : 'not_saved', message: savedNote });
  }

  try {
    const info = await transport.sendMail({
      from: `"Portfolio Contact" <${E.SMTP_USER}>`,
      to: CONTACT_TO,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject: `[Portfolio] ${subject}`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
    });
    if (!info.accepted || !info.accepted.length) throw new Error('Mail server did not accept the recipient');
  } catch (e) {
    console.error('mail error', e.message);
    if (id && updateDelivery) {
      try { updateDelivery.run('failed', id); } catch (dbError) { console.error('contact status update error', dbError.message); }
    }
    return res.status(202).json({
      ok: true,
      delivery: id ? 'saved' : 'not_saved',
      message: id
        ? `Your message was saved, but email delivery failed. Please email ${CONTACT_TO} directly.`
        : `Your message could not be delivered. Please email ${CONTACT_TO} directly.`,
    });
  }

  if (id && updateDelivery) {
    try { updateDelivery.run('emailed', id); } catch (e) { console.error('contact status update error', e.message); }
  }
  res.json({ ok: true, delivery: 'emailed', message: 'Thanks! Your message was sent.' });
});

// ---- fallbacks ----
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
app.get('*', (req, res, next) => {
  if (ON_VERCEL) return next(); // CDN already had its chance to serve the file
  if (path.extname(req.path)) return res.status(404).type('text').send('Not found');
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});
app.use((err, _req, res, _next) => {
  console.error('unhandled error', err && err.message);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;

// Local / self-hosted Node only. Vercel imports the app instead of listening.
if (require.main === module) {
  const port = E.PORT || 3000;
  app.listen(port, () => console.log('Running on http://localhost:' + port));
}
