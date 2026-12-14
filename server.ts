import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST?.trim() || '0.0.0.0';
const publicDir = path.join(__dirname, 'public');
const dataDir = path.join(__dirname, 'data');
const kathaConfigPath = path.join(dataDir, 'live-katha.json');
const adminAuthPath = path.join(dataDir, 'admin-auth.json');

const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const DEFAULT_ADMIN_USERNAME = 'admin@surbhikripapariwar.com';

type KathaMode = 'live' | 'upcoming' | 'off';

interface KathaLocaleContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  dates: string;
  timings: string;
  venue: string;
  ctaPrimaryLabel: string;
  ctaSecondaryLabel: string;
}

interface LiveKathaConfig {
  mode: KathaMode;
  youtubeUrl: string;
  youtubeVideoId: string;
  en: KathaLocaleContent;
  hi: KathaLocaleContent;
  updatedAt: string;
}

interface AdminAuthRecord {
  username: string;
  salt: string;
  passwordHash: string;
  claimedAt: string;
}

interface SessionPayload {
  sub: string;
  iat: number;
  exp: number;
}

const DEFAULT_CONFIG: LiveKathaConfig = {
  mode: 'live',
  youtubeUrl: 'https://www.youtube.com/live/oAj72FVWEsM',
  youtubeVideoId: 'oAj72FVWEsM',
  en: {
    eyebrow: 'Shrimad Bhagwat Katha · Live Broadcast',
    title: 'Shrimad Bhagwat Katha',
    subtitle: 'Live from Shree Krishna Mandir',
    description:
      'Join Gopremi Acharya Manish Hari Ji live for seven days of katha, bhakti, and satsang — streaming directly from Sector 10A, Gurugram.',
    dates: '12 – 18 December 2026',
    timings: '2:00 PM – 5:00 PM daily',
    venue: 'Shree Krishna Mandir, Sector 10A, Gurugram',
    ctaPrimaryLabel: 'Support Gau Seva',
    ctaSecondaryLabel: 'Watch on YouTube',
  },
  hi: {
    eyebrow: 'श्रीमद् भागवत कथा · सीधा प्रसारण',
    title: 'श्रीमद् भागवत कथा',
    subtitle: 'श्री कृष्ण मंदिर से सीधा प्रसारण',
    description:
      'गोप्रेमी आचार्य मनीष हरि जी के सान्निध्य में सात दिवसीय कथा, भक्ति और सत्संग का सीधा प्रसारण — सेक्टर-10ए, गुरुग्राम से।',
    dates: '12 – 18 दिसंबर 2026',
    timings: 'प्रतिदिन दोपहर 2:00 – सायं 5:00',
    venue: 'श्री कृष्ण मंदिर, सेक्टर-10ए, गुरुग्राम',
    ctaPrimaryLabel: 'गौ सेवा में सहयोग करें',
    ctaSecondaryLabel: 'यूट्यूब पर देखें',
  },
  updatedAt: new Date().toISOString(),
};

function ensureDataDir(): void {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureDataDir();
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, filePath);
}

function extractYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

  const host = parsed.hostname.toLowerCase();
  const allowedHosts = new Set([
    'youtube.com',
    'www.youtube.com',
    'm.youtube.com',
    'youtu.be',
    'youtube-nocookie.com',
    'www.youtube-nocookie.com',
  ]);
  if (!allowedHosts.has(host)) return null;

  let candidate = '';
  const segments = parsed.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be') {
    candidate = segments[0] ?? '';
  } else if (segments[0] === 'live' || segments[0] === 'embed' || segments[0] === 'shorts') {
    candidate = segments[1] ?? '';
  } else if (parsed.pathname === '/watch') {
    candidate = parsed.searchParams.get('v') ?? '';
  } else if (parsed.searchParams.get('v')) {
    candidate = parsed.searchParams.get('v') ?? '';
  }

  return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
}

function sanitizeText(value: unknown, fallback: string, maxLen: number): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.trim().replace(/\s+/g, ' ');
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLen);
}

function getLiveKathaConfig(): LiveKathaConfig {
  ensureDataDir();
  const stored = readJsonFile<Partial<LiveKathaConfig>>(kathaConfigPath);
  if (!stored) {
    writeJsonAtomic(kathaConfigPath, DEFAULT_CONFIG);
    return DEFAULT_CONFIG;
  }

  const mode: KathaMode =
    stored.mode === 'live' || stored.mode === 'upcoming' || stored.mode === 'off' ? stored.mode : DEFAULT_CONFIG.mode;
  const videoId =
    typeof stored.youtubeUrl === 'string' ? extractYouTubeVideoId(stored.youtubeUrl) : null;

  return {
    mode,
    youtubeUrl: videoId ? stored.youtubeUrl!.trim() : DEFAULT_CONFIG.youtubeUrl,
    youtubeVideoId: videoId ?? DEFAULT_CONFIG.youtubeVideoId,
    en: {
      eyebrow: sanitizeText(stored.en?.eyebrow, DEFAULT_CONFIG.en.eyebrow, 90),
      title: sanitizeText(stored.en?.title, DEFAULT_CONFIG.en.title, 100),
      subtitle: sanitizeText(stored.en?.subtitle, DEFAULT_CONFIG.en.subtitle, 100),
      description: sanitizeText(stored.en?.description, DEFAULT_CONFIG.en.description, 320),
      dates: sanitizeText(stored.en?.dates, DEFAULT_CONFIG.en.dates, 80),
      timings: sanitizeText(stored.en?.timings, DEFAULT_CONFIG.en.timings, 80),
      venue: sanitizeText(stored.en?.venue, DEFAULT_CONFIG.en.venue, 140),
      ctaPrimaryLabel: sanitizeText(stored.en?.ctaPrimaryLabel, DEFAULT_CONFIG.en.ctaPrimaryLabel, 48),
      ctaSecondaryLabel: sanitizeText(stored.en?.ctaSecondaryLabel, DEFAULT_CONFIG.en.ctaSecondaryLabel, 48),
    },
    hi: {
      eyebrow: sanitizeText(stored.hi?.eyebrow, DEFAULT_CONFIG.hi.eyebrow, 90),
      title: sanitizeText(stored.hi?.title, DEFAULT_CONFIG.hi.title, 100),
      subtitle: sanitizeText(stored.hi?.subtitle, DEFAULT_CONFIG.hi.subtitle, 100),
      description: sanitizeText(stored.hi?.description, DEFAULT_CONFIG.hi.description, 320),
      dates: sanitizeText(stored.hi?.dates, DEFAULT_CONFIG.hi.dates, 80),
      timings: sanitizeText(stored.hi?.timings, DEFAULT_CONFIG.hi.timings, 80),
      venue: sanitizeText(stored.hi?.venue, DEFAULT_CONFIG.hi.venue, 140),
      ctaPrimaryLabel: sanitizeText(stored.hi?.ctaPrimaryLabel, DEFAULT_CONFIG.hi.ctaPrimaryLabel, 48),
      ctaSecondaryLabel: sanitizeText(stored.hi?.ctaSecondaryLabel, DEFAULT_CONFIG.hi.ctaSecondaryLabel, 48),
    },
    updatedAt: typeof stored.updatedAt === 'string' ? stored.updatedAt : DEFAULT_CONFIG.updatedAt,
  };
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password) return null;
  const username = process.env.ADMIN_USERNAME?.trim() || DEFAULT_ADMIN_USERNAME;
  return { username, password };
}

function getAuthStatus(): {
  authSource: 'env' | 'file' | 'unclaimed';
  usernameHint: string;
} {
  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    return { authSource: 'env', usernameHint: envCreds.username };
  }
  const fileRecord = readJsonFile<AdminAuthRecord>(adminAuthPath);
  if (fileRecord?.username && fileRecord?.passwordHash && fileRecord?.salt) {
    return { authSource: 'file', usernameHint: fileRecord.username };
  }
  return { authSource: 'unclaimed', usernameHint: DEFAULT_ADMIN_USERNAME };
}

function constantTimeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function isStrongPassword(password: string): { ok: boolean; message?: string } {
  if (password.length < 12 || password.length > 128) {
    return { ok: false, message: 'Password must be between 12 and 128 characters.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { ok: false, message: 'Password must include at least one uppercase letter.' };
  }
  if (!/[a-z]/.test(password)) {
    return { ok: false, message: 'Password must include at least one lowercase letter.' };
  }
  if (!/[0-9]/.test(password)) {
    return { ok: false, message: 'Password must include at least one number.' };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { ok: false, message: 'Password must include at least one symbol.' };
  }
  return { ok: true };
}

function hashPassword(password: string): { salt: string; passwordHash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, passwordHash: derived };
}

function verifyPasswordHash(password: string, salt: string, expectedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signSessionToken(username: string): { token: string; expiresAt: number } {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: username,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  return { token: `${payloadB64}.${sig}`, expiresAt: payload.exp };
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as SessionPayload;
    if (!payload.sub || typeof payload.exp !== 'number' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

const authAttempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(req: Request): boolean {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = authAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    return true;
  }
  return entry.count < 15;
}

function recordFailedAuth(req: Request): void {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = authAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    authAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

function clearAuthFailures(req: Request): void {
  const key = req.ip || 'unknown';
  authAttempts.delete(key);
}

interface AuthenticatedRequest extends Request {
  adminUser?: string;
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.adminUser = payload.sub;
  next();
}

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '32kb' }));

// Initialize config file on startup so it is ready immediately
getLiveKathaConfig();

// Public Live Katha configuration endpoint
app.get('/api/live-katha', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(getLiveKathaConfig());
});

// Admin auth status endpoint (exposes only auth mode and default username hint, never secrets)
app.get('/api/admin/status', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(getAuthStatus());
});

// One-time first-run admin setup endpoint (locked as soon as claimed or env credentials exist)
app.post('/api/admin/setup', (req, res) => {
  if (!checkRateLimit(req)) {
    res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes.' });
    return;
  }

  const status = getAuthStatus();
  if (status.authSource !== 'unclaimed') {
    res.status(409).json({ error: 'Admin account is already configured.' });
    return;
  }

  const username = sanitizeText(req.body?.username, DEFAULT_ADMIN_USERNAME, 120).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (username.length < 3) {
    res.status(400).json({ error: 'Please enter a valid admin username or email.' });
    return;
  }

  const strength = isStrongPassword(password);
  if (!strength.ok) {
    res.status(400).json({ error: strength.message });
    return;
  }

  const { salt, passwordHash } = hashPassword(password);
  const record: AdminAuthRecord = {
    username,
    salt,
    passwordHash,
    claimedAt: new Date().toISOString(),
  };
  writeJsonAtomic(adminAuthPath, record);
  clearAuthFailures(req);

  const session = signSessionToken(username);
  res.status(201).json({
    token: session.token,
    expiresAt: session.expiresAt,
    username,
    authSource: 'file',
  });
});

// Admin login endpoint
app.post('/api/admin/login', (req, res) => {
  if (!checkRateLimit(req)) {
    res.status(429).json({ error: 'Too many sign-in attempts. Please wait 15 minutes.' });
    return;
  }

  const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    const userOk = constantTimeStringMatch(username, envCreds.username.toLowerCase());
    const passOk = constantTimeStringMatch(password, envCreds.password);
    if (!userOk || !passOk) {
      recordFailedAuth(req);
      res.status(401).json({ error: 'Invalid admin username or password.' });
      return;
    }
    clearAuthFailures(req);
    const session = signSessionToken(envCreds.username);
    res.json({ token: session.token, expiresAt: session.expiresAt, username: envCreds.username, authSource: 'env' });
    return;
  }

  const fileRecord = readJsonFile<AdminAuthRecord>(adminAuthPath);
  if (!fileRecord) {
    res.status(409).json({ error: 'Admin account has not been set up yet.' });
    return;
  }

  const userOk = constantTimeStringMatch(username, fileRecord.username.toLowerCase());
  const passOk = verifyPasswordHash(password, fileRecord.salt, fileRecord.passwordHash);
  if (!userOk || !passOk) {
    recordFailedAuth(req);
    res.status(401).json({ error: 'Invalid admin username or password.' });
    return;
  }

  clearAuthFailures(req);
  const session = signSessionToken(fileRecord.username);
  res.json({ token: session.token, expiresAt: session.expiresAt, username: fileRecord.username, authSource: 'file' });
});

app.get('/api/admin/session', requireAdmin, (req: AuthenticatedRequest, res) => {
  const status = getAuthStatus();
  res.json({ username: req.adminUser, authSource: status.authSource });
});

app.post('/api/admin/change-password', requireAdmin, (req: AuthenticatedRequest, res) => {
  if (getEnvAdminCredentials()) {
    res.status(400).json({ error: 'Credentials are managed via server environment secrets.' });
    return;
  }

  const fileRecord = readJsonFile<AdminAuthRecord>(adminAuthPath);
  if (!fileRecord) {
    res.status(404).json({ error: 'Admin account record not found.' });
    return;
  }

  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!verifyPasswordHash(currentPassword, fileRecord.salt, fileRecord.passwordHash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }

  const strength = isStrongPassword(newPassword);
  if (!strength.ok) {
    res.status(400).json({ error: strength.message });
    return;
  }

  const { salt, passwordHash } = hashPassword(newPassword);
  writeJsonAtomic(adminAuthPath, {
    ...fileRecord,
    salt,
    passwordHash,
    claimedAt: new Date().toISOString(),
  });

  res.json({ ok: true });
});

app.put('/api/admin/live-katha', requireAdmin, (req, res) => {
  const body = req.body as Partial<LiveKathaConfig> | undefined;
  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Invalid request body.' });
    return;
  }

  const mode = body.mode;
  if (mode !== 'live' && mode !== 'upcoming' && mode !== 'off') {
    res.status(400).json({ error: 'Mode must be live, upcoming, or off.' });
    return;
  }

  const youtubeUrl = typeof body.youtubeUrl === 'string' ? body.youtubeUrl.trim() : '';
  const youtubeVideoId = extractYouTubeVideoId(youtubeUrl);
  if (!youtubeVideoId) {
    res.status(400).json({
      error: 'Please enter a valid YouTube livestream or video URL (e.g. https://www.youtube.com/live/oAj72FVWEsM).',
    });
    return;
  }

  const current = getLiveKathaConfig();
  const nextConfig: LiveKathaConfig = {
    mode,
    youtubeUrl,
    youtubeVideoId,
    en: {
      eyebrow: sanitizeText(body.en?.eyebrow, current.en.eyebrow, 90),
      title: sanitizeText(body.en?.title, current.en.title, 100),
      subtitle: sanitizeText(body.en?.subtitle, current.en.subtitle, 100),
      description: sanitizeText(body.en?.description, current.en.description, 320),
      dates: sanitizeText(body.en?.dates, current.en.dates, 80),
      timings: sanitizeText(body.en?.timings, current.en.timings, 80),
      venue: sanitizeText(body.en?.venue, current.en.venue, 140),
      ctaPrimaryLabel: sanitizeText(body.en?.ctaPrimaryLabel, current.en.ctaPrimaryLabel, 48),
      ctaSecondaryLabel: sanitizeText(body.en?.ctaSecondaryLabel, current.en.ctaSecondaryLabel, 48),
    },
    hi: {
      eyebrow: sanitizeText(body.hi?.eyebrow, current.hi.eyebrow, 90),
      title: sanitizeText(body.hi?.title, current.hi.title, 100),
      subtitle: sanitizeText(body.hi?.subtitle, current.hi.subtitle, 100),
      description: sanitizeText(body.hi?.description, current.hi.description, 320),
      dates: sanitizeText(body.hi?.dates, current.hi.dates, 80),
      timings: sanitizeText(body.hi?.timings, current.hi.timings, 80),
      venue: sanitizeText(body.hi?.venue, current.hi.venue, 140),
      ctaPrimaryLabel: sanitizeText(body.hi?.ctaPrimaryLabel, current.hi.ctaPrimaryLabel, 48),
      ctaSecondaryLabel: sanitizeText(body.hi?.ctaSecondaryLabel, current.hi.ctaSecondaryLabel, 48),
    },
    updatedAt: new Date().toISOString(),
  };

  writeJsonAtomic(kathaConfigPath, nextConfig);
  res.json(nextConfig);
});

// Serve Admin Portal cleanly at /admin and /admin/
app.get(['/admin', '/admin/'], (_req, res) => {
  res.sendFile(path.join(publicDir, 'admin.html'));
});

app.use(
  express.static(publicDir, {
    extensions: ['html'],
    index: 'index.html',
  }),
);

// Redirect /hi to /hi/ so relative links in hi/index.html resolve cleanly
app.get('/hi', (_req, res) => {
  res.redirect(301, '/hi/');
});

// Fallback to index.html for unmatched routes
app.use((_req, res) => {
  res.status(404).sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Shree Surbhi Kripa Pariwar serving on http://${HOST}:${PORT}`);
});
