import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';

const requiredEnv = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'JWT_SECRET',
  'FRONTEND_URL',
];

const missingEnv = requiredEnv.filter((name) => !process.env[name]);
if (missingEnv.length > 0) {
  console.error(`Missing required environment variables: ${missingEnv.join(', ')}`);
  process.exit(1);
}

const PORT = Number(process.env.PORT || 10000);
const FRONTEND_URL = process.env.FRONTEND_URL;
const CORS_ORIGINS = (process.env.CORS_ALLOWED_ORIGINS || FRONTEND_URL)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const FXBOT_URL = process.env.FXBOT_SUPABASE_URL || process.env.VITE_FXBOT_SUPABASE_URL;
const FXBOT_KEY = process.env.FXBOT_SUPABASE_ANON_KEY || process.env.VITE_FXBOT_SUPABASE_ANON_KEY;

const supabaseAdmin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const app = express();
app.disable('x-powered-by');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https://static.cloudflareinsights.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      imgSrc: ["'self'", 'data:', 'https:'],
      fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
      connectSrc: IS_PRODUCTION ? ["'self'", 'https:'] : ["'self'", 'https:', 'http://localhost:*', 'ws://localhost:*'],
      frameSrc: ["'self'", 'https://heyzine.com', 'https://drive.google.com', 'https://docs.google.com'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || !IS_PRODUCTION || CORS_ORIGINS.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
}));

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

const healthPayload = () => ({
  status: 'ok',
  service: 'feedx-api',
  timestamp: new Date().toISOString(),
});

const mapAdminUser = (row) => ({
  id: row.user_id,
  user_id: row.user_id,
  username: row.username || row.email?.split('@')[0] || 'admin',
  name: row.name || row.email?.split('@')[0] || 'Admin',
  email: row.email,
  phone: row.phone || '',
  pin: row.pin || '',
  role: row.role || 'admin',
  created_at: row.created_at,
});

const logLoginEvent = async ({ email, success, ip_address, user_agent, details = null }) => {
  try {
    await supabaseAdmin.from('login_logs').insert([{
      email,
      success,
      ip_address,
      user_agent,
      details,
    }]);
  } catch (error) {
    console.warn('Failed to persist login log:', error.message);
  }
};

const verifyInternalJwt = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
};

const requireAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authorization token required' });
    }

    const internalToken = verifyInternalJwt(token);
    if (internalToken?.sub === 'feedx-admin-service') {
      req.user = internalToken;
      return next();
    }

    const { data: userData, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !userData?.user) {
      return res.status(401).json({ error: 'Invalid session token' });
    }

    const { data: adminRows, error: adminError } = await supabaseAdmin
      .from('admin_users')
      .select('*')
      .eq('user_id', userData.user.id)
      .eq('is_active', true)
      .limit(1);

    if (adminError) {
      return res.status(500).json({ error: 'Failed to validate admin access' });
    }
    if (!adminRows || adminRows.length === 0) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    req.user = {
      ...userData.user,
      profile: adminRows[0],
    };
    return next();
  } catch (error) {
    return res.status(500).json({ error: 'Failed to validate admin access' });
  }
};

app.get('/health', (req, res) => {
  res.status(200).json(healthPayload());
});

app.get('/api/health', (req, res) => {
  res.status(200).json(healthPayload());
});

app.get('/api/admin/users', requireAdmin, async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  return res.json((data || []).map(mapAdminUser));
});

app.post('/api/admin/users', requireAdmin, async (req, res) => {
  const { email, password, name, username, phone, pin } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Email, password, and name are required' });
  }

  const { data: createdUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: name,
      username: username || email.split('@')[0],
      phone: phone || '',
      pin: pin || '',
    },
  });

  if (createError || !createdUser.user) {
    return res.status(400).json({ error: createError?.message || 'Failed to create user' });
  }

  const profilePayload = {
    user_id: createdUser.user.id,
    email: createdUser.user.email,
    username: username || createdUser.user.email?.split('@')[0] || 'admin',
    name,
    phone: phone || '',
    pin: pin || '',
    role: 'admin',
    is_active: true,
  };

  const { data: profileRow, error: profileError } = await supabaseAdmin
    .from('admin_users')
    .upsert(profilePayload, { onConflict: 'user_id' })
    .select('*')
    .single();

  if (profileError) {
    await supabaseAdmin.auth.admin.deleteUser(createdUser.user.id);
    return res.status(500).json({ error: profileError.message });
  }

  return res.status(201).json(mapAdminUser(profileRow));
});

app.delete('/api/admin/users/:id', requireAdmin, async (req, res) => {
  const userId = req.params.id;
  const profileDelete = await supabaseAdmin.from('admin_users').delete().eq('user_id', userId);
  if (profileDelete.error) {
    return res.status(500).json({ error: profileDelete.error.message });
  }

  const authDelete = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (authDelete.error) {
    return res.status(500).json({ error: authDelete.error.message });
  }

  return res.json({ success: true });
});

app.post('/api/auth/log-session', requireAdmin, async (req, res) => {
  const { email, success = true } = req.body;
  await logLoginEvent({
    email: email || req.user.email || req.user.profile?.email,
    success,
    ip_address: req.ip,
    user_agent: req.headers['user-agent'] || '',
  });
  return res.status(201).json({ success: true });
});

app.get('/api/admin/activity-logs', requireAdmin, async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('admin_activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  return res.json(data || []);
});

app.post('/api/admin/activity-logs', requireAdmin, async (req, res) => {
  const { type, action, resource, details } = req.body;
  const payload = {
    actor_id: req.user.id || req.user.sub || req.user.profile?.user_id,
    actor_email: req.user.email || req.user.profile?.email || null,
    actor_name: req.user.profile?.name || req.user.user_metadata?.full_name || req.user.email || 'Admin',
    type,
    action,
    resource,
    details: details || {},
  };

  const { data, error } = await supabaseAdmin
    .from('admin_activity_logs')
    .insert([payload])
    .select('*')
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  return res.status(201).json(data);
});

app.get('/api/admin/backup', requireAdmin, async (req, res) => {
  const tables = [
    'notifications',
    'updates',
    'resources',
    'events',
    'spotlight',
    'testimonials',
    'projects',
    'gallery',
    'institutes',
    'platform_settings',
    'subscriptions',
    'contact_messages',
    'admin_users',
    'admin_activity_logs',
    'login_logs',
  ];

  const snapshot = {};
  for (const table of tables) {
    const { data, error } = await supabaseAdmin.from(table).select('*');
    if (error) {
      return res.status(500).json({ error: `Failed to export ${table}: ${error.message}` });
    }
    snapshot[table] = data || [];
  }

  return res.json({
    generated_at: new Date().toISOString(),
    data: snapshot,
  });
});

app.get('/api/crawler/gioe', requireAdmin, async (req, res) => {
  res.json({
    url: 'https://gioe.netlify.app/',
    title: 'GIOE - Global Institute of Excellence',
    fetched_at: new Date().toISOString(),
    sections: {
      announcements: [
        {
          title: 'Welcome to GIOE',
          description: 'Global Institute of Excellence - Transforming Education',
          date: new Date().toISOString(),
        },
      ],
      opportunities: [
        {
          title: 'Internship Opportunities',
          company: 'GIOE',
          description: 'Join our team and grow your skills',
        },
      ],
      events: [
        {
          title: 'Monthly Webinar',
          date: new Date().toISOString(),
          location: 'Online',
        },
      ],
    },
  });
});

app.get('/api/image-proxy', async (req, res) => {
  const { url } = req.query;
  if (!url || typeof url !== 'string') {
    return res.status(400).send('url required');
  }
  if (!url.includes('.supabase.co/storage/')) {
    return res.status(403).send('only supabase storage urls allowed');
  }

  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!upstream.ok) {
      return res.status(upstream.status).send('upstream error');
    }

    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/octet-stream');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const body = await upstream.arrayBuffer();
    return res.send(Buffer.from(body));
  } catch (error) {
    return res.status(500).send(`proxy error: ${error.message}`);
  }
});

const SBTET_SCHEMES = { C16: '8', C18: '9', C24: '11' };

async function fetchSBTET(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json, text/plain, */*',
      'User-Agent': 'Mozilla/5.0',
      Referer: 'https://www.sbtet.telangana.gov.in/',
    },
    signal: AbortSignal.timeout(15000),
  });
  const text = await response.text();
  if (!text.trim()) {
    return null;
  }
  const json = JSON.parse(text);
  if (json && typeof json === 'object' && !Array.isArray(json) && json.Message) {
    return null;
  }
  return json;
}

app.get('/api/attendance', async (req, res) => {
  try {
    const { pin } = req.query;
    if (!pin) {
      return res.status(400).json({ success: false, error: 'PIN parameter is required' });
    }

    const normalized = String(pin).trim().toUpperCase();
    const apiUrl = `https://www.sbtet.telangana.gov.in/api/api/PreExamination/getAttendanceReport?Pin=${encodeURIComponent(normalized)}`;
    const data = await fetchSBTET(apiUrl);

    if (!data) {
      return res.json({ success: true, attendanceSummary: null });
    }

    return res.json({
      success: true,
      attendanceSummary: {
        attendancePercentage: data.AttendancePercentage ?? data.overallAttendance ?? null,
        totalDays: data.TotalDays ?? data.totalDays ?? null,
        presentDays: data.PresentDays ?? data.presentDays ?? null,
        absentDays: data.AbsentDays ?? data.absentDays ?? null,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.get('/api/exam-sessions', async (req, res) => {
  try {
    const raw = await fetchSBTET('https://www.sbtet.telangana.gov.in/api/api/Results/GetExamMonthYear');
    let data = raw;
    if (typeof data === 'string') {
      data = JSON.parse(data);
    }
    const table = data?.Table || data?.table || (Array.isArray(data) ? data : []);
    const sessions = table
      .sort((a, b) => (b.Id || 0) - (a.Id || 0))
      .map((row) => ({ label: String(row.ExamYearMonth || '').trim(), value: String(row.Id) }))
      .filter((row) => row.label && row.value);
    return res.json({ success: true, sessions, cached: false });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch exam sessions from SBTET' });
  }
});

app.get('/api/results', async (req, res) => {
  try {
    const { pin, schemeId, semYearId, examTypeId, examMonthYearId } = req.query;
    if (!pin) {
      return res.status(400).json({ success: false, error: 'PIN parameter is required' });
    }

    const normalized = String(pin).trim().toUpperCase();
    const resolvedScheme = String(schemeId || SBTET_SCHEMES.C24);
    const resolvedSem = String(semYearId || '2');
    const resolvedExamMonthYearId = String(examMonthYearId || '91');
    const isSemesterFinal = examTypeId === 'semester';

    let data = null;
    let source = 'mid';

    if (isSemesterFinal) {
      const semUrl = `https://www.sbtet.telangana.gov.in/api/api/Results/GetStudentWiseReport?ExamMonthYearId=${resolvedExamMonthYearId}&ExamTypeId=5&Pin=${encodeURIComponent(normalized)}&SchemeId=${resolvedScheme}&SemYearId=${resolvedSem}&StudentTypeId=1`;
      data = await fetchSBTET(semUrl);
      source = 'semester';
    } else {
      const resolvedExam = String(examTypeId || '1');
      const midUrl = `https://www.sbtet.telangana.gov.in/api/api/Results/GetC18MidStudentWiseReport?ExamTypeId=${resolvedExam}&Pin=${encodeURIComponent(normalized)}&SchemeId=${resolvedScheme}&SemYearId=${resolvedSem}`;
      data = await fetchSBTET(midUrl);
      source = 'mid';
      if (!data || (Array.isArray(data) && data.length === 0)) {
        const finalUrl = `https://www.sbtet.telangana.gov.in/api/api/PreExamination/GetStudentResult?Pin=${encodeURIComponent(normalized)}`;
        data = await fetchSBTET(finalUrl);
        source = 'final';
      }
    }

    if (!data || (Array.isArray(data) && data.length === 0)) {
      return res.status(404).json({
        success: false,
        error: isSemesterFinal
          ? 'Semester results not found. Try a different Exam Month/Year.'
          : 'No results found. Try a different Scheme, Semester, or Exam Type.',
      });
    }

    return res.json({ success: true, data, source });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error while fetching results data' });
  }
});

app.get('/api/sbtet/verify-pin', async (req, res) => {
  try {
    const { pin } = req.query;
    if (!pin) {
      return res.status(400).json({ success: false, error: 'PIN parameter is required' });
    }

    const normalized = String(pin).trim().toUpperCase();
    const schemes = ['11', '9', '8'];
    const sems = ['1', '2', '3', '4', '5', '6'];
    const examMonthKeys = ['91', '90', '88'];

    for (const scheme of schemes) {
      for (const sem of sems) {
        for (const month of examMonthKeys) {
          const url = `https://www.sbtet.telangana.gov.in/api/api/Results/GetStudentWiseReport?ExamMonthYearId=${month}&ExamTypeId=5&Pin=${encodeURIComponent(normalized)}&SchemeId=${scheme}&SemYearId=${sem}&StudentTypeId=1`;
          const data = await fetchSBTET(url);
          const table = data?.Table || data?.table || (Array.isArray(data) ? data : []);
          if (table.length && table[0].studentInfo?.length) {
            const info = table[0].studentInfo[0];
            const name = (info.StudentName || '').trim();
            const branch = (info.BranchName || info.BranchCode || '').trim();
            if (name) {
              return res.json({ success: true, student: { name, branch } });
            }
          }
        }
      }
    }

    return res.status(404).json({ success: false, error: 'Invalid PIN or SBTET data unavailable.' });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error while verifying PIN.' });
  }
});

const fxbotRequest = async (method, path, body = null, authHeader = null) => {
  if (!FXBOT_URL || !FXBOT_KEY) {
    throw new Error('FXBot Supabase not configured');
  }

  const safeAuth = authHeader && authHeader !== 'Bearer undefined' && authHeader !== 'Bearer null'
    ? authHeader
    : `Bearer ${FXBOT_KEY}`;

  const response = await fetch(`${FXBOT_URL}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: FXBOT_KEY,
      Authorization: safeAuth,
      'Content-Type': 'application/json',
      Prefer: method === 'POST' ? 'return=representation' : 'return=minimal',
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });

  const text = await response.text();
  return {
    ok: response.ok,
    status: response.status,
    data: text ? JSON.parse(text) : null,
  };
};

app.get('/api/fxbot/student', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ error: 'email required' });
    }
    const result = await fxbotRequest('GET', `students?email=eq.${encodeURIComponent(String(email).toLowerCase())}&select=*&limit=1`, null, req.headers.authorization);
    return res.json(result.data?.[0] || null);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/fxbot/student/:id', async (req, res) => {
  try {
    const result = await fxbotRequest('GET', `students?id=eq.${req.params.id}&select=*&limit=1`, null, req.headers.authorization);
    return res.json(result.data?.[0] || null);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post('/api/fxbot/student', async (req, res) => {
  try {
    const result = await fxbotRequest('POST', 'students', req.body, req.headers.authorization);
    if (!result.ok) {
      return res.status(result.status).json(result.data);
    }
    return res.json(result.data?.[0] || null);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/fxbot/admin-codes', async (req, res) => {
  try {
    const { code, designation } = req.query;
    const result = await fxbotRequest('GET', `fxbot_admin_codes?code=eq.${encodeURIComponent(code)}&designation=eq.${encodeURIComponent(designation)}&is_active=eq.true&select=id&limit=1`);
    return res.json({ valid: !!(result.data && result.data.length > 0) });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post('/api/fxbot/issues', async (req, res) => {
  try {
    const result = await fxbotRequest('POST', 'fxbot_issues', { ...req.body, status: 'Pending' }, req.headers.authorization);
    if (!result.ok) {
      return res.status(result.status).json(result.data);
    }
    return res.json(result.data?.[0] || null);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/fxbot/issues/student/:id', async (req, res) => {
  try {
    const result = await fxbotRequest('GET', `fxbot_issues?student_id=eq.${req.params.id}&select=*,issue_attachments(url)&order=created_at.desc`, null, req.headers.authorization);
    if (!result.ok) {
      return res.status(result.status).json(result.data);
    }
    return res.json(result.data || []);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/fxbot/issues', async (req, res) => {
  try {
    const { department, designation } = req.query;
    let path = 'fxbot_issues?select=*,issue_attachments(url)&order=created_at.desc';
    if (designation === 'Faculty' || designation === 'HOD') {
      path += `&department=eq.${encodeURIComponent(department)}`;
    }
    const result = await fxbotRequest('GET', path, null, req.headers.authorization);
    if (!result.ok) {
      return res.status(result.status).json(result.data);
    }
    return res.json(result.data || []);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.patch('/api/fxbot/issues/:id', async (req, res) => {
  try {
    const result = await fxbotRequest('PATCH', `fxbot_issues?id=eq.${req.params.id}`, {
      ...req.body,
      updated_at: new Date().toISOString(),
    }, req.headers.authorization);
    if (!result.ok) {
      return res.status(result.status).json(result.data);
    }
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/fxbot/check-email', async (req, res) => {
  try {
    const { email } = req.query;
    const result = await fxbotRequest('GET', `students?email=eq.${encodeURIComponent(String(email || '').toLowerCase())}&select=id&limit=1`, null, req.headers.authorization);
    return res.json({ exists: !!(result.data && result.data.length > 0) });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post('/api/fxbot/send-otp', async (req, res) => {
  if (!FXBOT_URL || !FXBOT_KEY) {
    return res.status(503).json({ error: 'FXBot not configured' });
  }

  const { email, shouldCreateUser = false } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'email required' });
  }

  try {
    let createUser = shouldCreateUser;
    if (shouldCreateUser) {
      const checkResult = await fxbotRequest('GET', `students?email=eq.${encodeURIComponent(String(email).toLowerCase())}&select=id&limit=1`);
      if (checkResult.data?.length) {
        createUser = false;
      }
    }

    const response = await fetch(`${FXBOT_URL}/auth/v1/otp`, {
      method: 'POST',
      headers: {
        apikey: FXBOT_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, create_user: createUser }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      const error = await response.json();
      return res.status(response.status).json({ error: error.error_description || error.msg || 'OTP send failed' });
    }

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post('/api/fxbot/sign-out', async (req, res) => {
  if (!FXBOT_URL || !FXBOT_KEY) {
    return res.status(503).json({ error: 'FXBot not configured' });
  }

  try {
    await fetch(`${FXBOT_URL}/auth/v1/logout`, {
      method: 'POST',
      headers: {
        apikey: FXBOT_KEY,
        Authorization: req.headers.authorization || `Bearer ${FXBOT_KEY}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(15000),
    });
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post('/api/fxbot/verify-otp', async (req, res) => {
  if (!FXBOT_URL || !FXBOT_KEY) {
    return res.status(503).json({ error: 'FXBot not configured' });
  }

  const { email, token } = req.body;
  if (!email || !token) {
    return res.status(400).json({ error: 'email and token required' });
  }

  const tryVerify = async (type) => {
    const response = await fetch(`${FXBOT_URL}/auth/v1/verify`, {
      method: 'POST',
      headers: {
        apikey: FXBOT_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, token, type }),
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  };

  try {
    let verification = await tryVerify('email');
    if (!verification.ok && verification.status === 409) {
      verification = await tryVerify('magiclink');
    }
    if (!verification.ok) {
      return res.status(verification.status).json({
        error: verification.data.error_description || verification.data.msg || 'Verification failed',
      });
    }
    return res.json({
      success: true,
      access_token: verification.data.access_token,
      refresh_token: verification.data.refresh_token,
      user: verification.data.user,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.use((error, req, res, next) => {
  if (error.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ error: error.message });
  }
  return next(error);
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`feedx-api listening on 0.0.0.0:${PORT}`);
});
