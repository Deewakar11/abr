import 'dotenv/config';
import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  appendAuditLog,
  BACKUPS_DIR,
  createBackupSnapshot,
  ensureDirectories,
  IMAGE_UPLOADS_DIR,
  listBackupSnapshots,
  loadDb,
  PDF_UPLOADS_DIR,
  saveDb,
  toPublicSiteData,
  type DatabaseSchema,
  type StoredAdminUser,
} from './server/db.ts';
import {
  hashPassword,
  isSafeUrl,
  issuePublicFormCsrfToken,
  ROLE_PERMISSIONS,
  roleHasPermission,
  sanitizeText,
  signSessionToken,
  validateImageBuffer,
  validatePdfBuffer,
  verifyCsrfHeader,
  verifyPassword,
  verifyPublicFormCsrfToken,
  verifySessionToken,
  type PermissionModule,
  type SessionTokenPayload,
} from './server/security.ts';
import type { AdminRole } from './src/types/school.ts';

interface AuthenticatedRequest extends Request {
  adminSession?: SessionTokenPayload;
}

const PORT = 3000;
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '6mb' }));

// Security headers for iframe compatibility without breaking AI Studio preview
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
  },
});

function requireAdmin(requiredPermission?: PermissionModule) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const token = authHeader.slice(7).trim();
    const session = verifySessionToken(token);
    if (!session) {
      res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
      return;
    }

    // Verify CSRF token on all state-changing requests
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      const providedCsrf = req.headers['x-csrf-token'];
      const csrfVal = Array.isArray(providedCsrf) ? providedCsrf[0] : providedCsrf;
      if (!verifyCsrfHeader(session.csrf, csrfVal)) {
        res.status(403).json({ error: 'Invalid or missing CSRF token.' });
        return;
      }
    }

    const db = loadDb();
    if (session.uid !== 'env-super-admin') {
      const user = db.adminUsers.find((u) => u.id === session.uid);
      if (!user || !user.active) {
        res.status(403).json({ error: 'Account is inactive or no longer exists.' });
        return;
      }
      session.role = user.role;
    }

    if (requiredPermission && !roleHasPermission(session.role, requiredPermission)) {
      res.status(403).json({ error: 'Your role does not have permission for this module.' });
      return;
    }

    req.adminSession = session;
    next();
  };
}

function saveUploadedPdfBuffer(buffer: Buffer): { url: string; fileName: string; fileSizeBytes: number } {
  ensureDirectories();
  if (!validatePdfBuffer(buffer)) {
    throw new Error('Uploaded file is not a valid PDF document (%PDF- signature required).');
  }
  const fileName = `doc_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.pdf`;
  const targetPath = path.resolve(PDF_UPLOADS_DIR, fileName);
  if (!targetPath.startsWith(PDF_UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid destination path.');
  }
  fs.writeFileSync(targetPath, buffer);
  return {
    url: `/api/uploads/pdfs/${fileName}`,
    fileName,
    fileSizeBytes: buffer.length,
  };
}

function saveUploadedImageBuffer(buffer: Buffer): { url: string; fileName: string; fileSizeBytes: number } {
  ensureDirectories();
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error('Image file exceeds 5 MB limit.');
  }
  const ext = validateImageBuffer(buffer);
  if (!ext) {
    throw new Error('Only valid JPG, PNG, or WEBP image files are permitted.');
  }
  const fileName = `img_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const targetPath = path.resolve(IMAGE_UPLOADS_DIR, fileName);
  if (!targetPath.startsWith(IMAGE_UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid destination path.');
  }
  fs.writeFileSync(targetPath, buffer);
  return {
    url: `/api/uploads/images/${fileName}`,
    fileName,
    fileSizeBytes: buffer.length,
  };
}

// ============================================================================
// PUBLIC ROUTES
// ============================================================================

app.get('/api/public/site-data', (_req, res) => {
  const db = loadDb();
  res.json(toPublicSiteData(db));
});

app.get('/api/public/csrf', (_req, res) => {
  res.json({ csrfToken: issuePublicFormCsrfToken() });
});

app.post('/api/public/enquiries', (req, res) => {
  const csrfToken = sanitizeText(req.headers['x-public-csrf'] || req.body?.csrfToken, 300);
  if (!verifyPublicFormCsrfToken(csrfToken)) {
    res.status(403).json({ error: 'Security token expired. Please refresh and submit again.' });
    return;
  }

  const studentName = sanitizeText(req.body?.studentName, 120);
  const parentName = sanitizeText(req.body?.parentName, 120);
  const applyingForClass = sanitizeText(req.body?.applyingForClass, 60);
  const academicSession = sanitizeText(req.body?.academicSession, 40);
  const phone = sanitizeText(req.body?.phone, 24);
  const email = sanitizeText(req.body?.email, 120);
  const previousSchool = sanitizeText(req.body?.previousSchool, 160);
  const message = sanitizeText(req.body?.message, 1500);

  if (studentName.length < 2 || parentName.length < 2 || !applyingForClass) {
    res.status(400).json({ error: 'Student name, parent name, and target class are required.' });
    return;
  }
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) {
    res.status(400).json({ error: 'Please provide a valid 10-digit mobile number.' });
    return;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }

  const db = loadDb();
  const entry = {
    id: `ENQ-${Date.now().toString(36).toUpperCase()}`,
    studentName,
    parentName,
    applyingForClass,
    academicSession: academicSession || db.settings.currentSession,
    phone,
    email,
    previousSchool,
    message,
    status: 'New' as const,
    internalNotes: '',
    submittedAt: new Date().toISOString(),
  };

  db.enquiries.unshift(entry);
  saveDb(db);
  res.status(201).json({ ok: true, referenceId: entry.id });
});

app.post('/api/public/contact', (req, res) => {
  const csrfToken = sanitizeText(req.headers['x-public-csrf'] || req.body?.csrfToken, 300);
  if (!verifyPublicFormCsrfToken(csrfToken)) {
    res.status(403).json({ error: 'Security token expired. Please refresh and submit again.' });
    return;
  }

  const name = sanitizeText(req.body?.name, 120);
  const phone = sanitizeText(req.body?.phone, 24);
  const email = sanitizeText(req.body?.email, 120);
  const subject = sanitizeText(req.body?.subject, 160);
  const message = sanitizeText(req.body?.message, 1500);

  if (name.length < 2 || subject.length < 3 || message.length < 5) {
    res.status(400).json({ error: 'Please complete your name, subject, and message.' });
    return;
  }
  if (!phone && !email) {
    res.status(400).json({ error: 'Please provide a phone number or email address.' });
    return;
  }

  const db = loadDb();
  const msg = {
    id: `MSG-${Date.now().toString(36).toUpperCase()}`,
    name,
    phone,
    email,
    subject,
    message,
    status: 'Unread' as const,
    submittedAt: new Date().toISOString(),
  };
  db.contactMessages.unshift(msg);
  saveDb(db);
  res.status(201).json({ ok: true, referenceId: msg.id });
});

// Safe confined file delivery route for uploaded PDFs and images
app.get('/api/uploads/:type/:filename', (req, res) => {
  const type = req.params.type;
  const rawName = req.params.filename;
  if (!['pdfs', 'images'].includes(type)) {
    res.status(404).end();
    return;
  }
  const safeBase = path.basename(rawName);
  if (safeBase !== rawName || !/^[a-zA-Z0-9_.-]+$/.test(safeBase)) {
    res.status(400).json({ error: 'Invalid filename.' });
    return;
  }

  const baseDir = type === 'pdfs' ? PDF_UPLOADS_DIR : IMAGE_UPLOADS_DIR;
  const resolved = path.resolve(baseDir, safeBase);
  if (!resolved.startsWith(baseDir + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }

  if (type === 'pdfs') {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${safeBase}"`);
  } else {
    const ext = path.extname(safeBase).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    res.setHeader('Content-Type', mime);
  }
  res.sendFile(resolved);
});

// ============================================================================
// ADMIN AUTH & BOOTSTRAP ROUTES
// ============================================================================

app.get('/api/admin/auth-status', (_req, res) => {
  const db = loadDb();
  const envPasscodeActive = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const hasSuperAdmin = db.adminUsers.some((u) => u.role === 'super_admin' && Boolean(u.passwordHash));
  res.json({
    setupRequired: !hasSuperAdmin && !envPasscodeActive,
    envPasscodeActive,
  });
});

app.post('/api/admin/bootstrap', (req, res) => {
  const db = loadDb();
  const envPasscodeActive = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const hasSuperAdmin = db.adminUsers.some((u) => u.role === 'super_admin' && Boolean(u.passwordHash));

  if (hasSuperAdmin || envPasscodeActive) {
    res.status(403).json({ error: 'Admin setup is already completed. Please sign in.' });
    return;
  }

  const name = sanitizeText(req.body?.name, 80) || 'School Administrator';
  const email = sanitizeText(req.body?.email, 120).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Enter a valid administrator email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }

  const newUser: StoredAdminUser = {
    id: `adm-${crypto.randomUUID().slice(0, 8)}`,
    name,
    email,
    role: 'super_admin',
    active: true,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
    passwordHash: hashPassword(password),
  };

  db.adminUsers.push(newUser);
  appendAuditLog(db, email, 'super_admin', 'Initial Super Admin Setup', email);
  saveDb(db);

  const session = signSessionToken({
    uid: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role,
  });

  res.status(201).json({
    token: session.token,
    csrfToken: session.csrfToken,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      permissions: ROLE_PERMISSIONS[newUser.role],
    },
  });
});

app.post('/api/admin/login', (req, res) => {
  const email = sanitizeText(req.body?.email, 120).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }

  const db = loadDb();
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();

  // Optional environment override for Super Admin
  if (envPasscode) {
    const a = Buffer.from(password, 'utf8');
    const b = Buffer.from(envPasscode, 'utf8');
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      const actorEmail = email || 'admin@stabrpublicschool.in';
      appendAuditLog(db, actorEmail, 'super_admin', 'Admin Sign-In (Env Passcode)', 'Dashboard');
      saveDb(db);
      const session = signSessionToken({
        uid: 'env-super-admin',
        email: actorEmail,
        name: 'Super Administrator',
        role: 'super_admin',
      });
      res.json({
        token: session.token,
        csrfToken: session.csrfToken,
        user: {
          id: 'env-super-admin',
          name: 'Super Administrator',
          email: actorEmail,
          role: 'super_admin',
          permissions: ROLE_PERMISSIONS.super_admin,
        },
      });
      return;
    }
  }

  const user = db.adminUsers.find((u) => u.email.toLowerCase() === email);
  if (!user || !user.active || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid administrator email or password.' });
    return;
  }

  user.lastLoginAt = new Date().toISOString();
  appendAuditLog(db, user.email, user.role, 'Admin Sign-In', 'Dashboard');
  saveDb(db);

  const session = signSessionToken({
    uid: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  res.json({
    token: session.token,
    csrfToken: session.csrfToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: ROLE_PERMISSIONS[user.role],
    },
  });
});

app.get('/api/admin/me', requireAdmin(), (req: AuthenticatedRequest, res) => {
  const s = req.adminSession!;
  res.json({
    user: {
      id: s.uid,
      name: s.name,
      email: s.email,
      role: s.role,
      permissions: ROLE_PERMISSIONS[s.role],
    },
    csrfToken: s.csrf,
  });
});

// ============================================================================
// ADMIN PROTECTED CRUD & UPLOAD ROUTES
// ============================================================================

app.get('/api/admin/dashboard', requireAdmin('overview'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const s = req.adminSession!;
  const permissions = ROLE_PERMISSIONS[s.role];

  res.json({
    permissions,
    siteData: {
      settings: db.settings,
      menus: [...db.menus].sort((a, b) => a.order - b.order),
      pages: db.pages,
      teachers: db.teachers,
      academics: [...db.academics].sort((a, b) => a.order - b.order),
      cocurricular: db.cocurricular,
      newsEvents: db.newsEvents,
      gallery: db.gallery,
      toppers: db.toppers,
      cbse: db.cbse,
      committees: db.committees,
      facilities: [...db.facilities].sort((a, b) => a.order - b.order),
    },
    enquiries: permissions.includes('enquiries') ? db.enquiries : [],
    contactMessages: permissions.includes('enquiries') ? db.contactMessages : [],
    adminUsers: permissions.includes('users_rbac')
      ? db.adminUsers.map(({ passwordHash: _ph, ...pub }) => pub)
      : [],
    auditLogs: db.auditLogs.slice(0, 40),
    backups: permissions.includes('backup_restore') ? listBackupSnapshots() : [],
  });
});

// File upload endpoints
app.post(
  '/api/admin/upload/pdf',
  requireAdmin(),
  uploadMiddleware.single('file'),
  (req: AuthenticatedRequest, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No PDF file uploaded.' });
        return;
      }
      const saved = saveUploadedPdfBuffer(req.file.buffer);
      res.status(201).json(saved);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'PDF upload failed.' });
    }
  }
);

app.post(
  '/api/admin/upload/image',
  requireAdmin(),
  uploadMiddleware.single('file'),
  (req: AuthenticatedRequest, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No image file uploaded.' });
        return;
      }
      const saved = saveUploadedImageBuffer(req.file.buffer);
      res.status(201).json(saved);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Image upload failed.' });
    }
  }
);

// Website Settings & SEO
app.put('/api/admin/settings', requireAdmin('settings_seo'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const incoming = req.body;
  if (!incoming || typeof incoming !== 'object') {
    res.status(400).json({ error: 'Invalid settings payload.' });
    return;
  }

  const nextSocial = incoming.socialLinks || db.settings.socialLinks;
  for (const key of ['facebook', 'instagram', 'youtube', 'x', 'linkedin'] as const) {
    if (nextSocial[key] && !isSafeUrl(String(nextSocial[key]))) {
      res.status(400).json({ error: `Invalid social URL for ${key}.` });
      return;
    }
  }

  db.settings = {
    ...db.settings,
    schoolName: sanitizeText(incoming.schoolName, 120) || db.settings.schoolName,
    shortName: sanitizeText(incoming.shortName, 80) || db.settings.shortName,
    domain: sanitizeText(incoming.domain, 120) || db.settings.domain,
    locationLine: sanitizeText(incoming.locationLine, 160),
    fullAddress: sanitizeText(incoming.fullAddress, 300),
    phonePrimary: sanitizeText(incoming.phonePrimary, 40),
    phoneSecondary: sanitizeText(incoming.phoneSecondary, 40),
    emailPrimary: sanitizeText(incoming.emailPrimary, 120),
    emailSecondary: sanitizeText(incoming.emailSecondary, 120),
    officeHours: sanitizeText(incoming.officeHours, 120),
    affiliationNo: sanitizeText(incoming.affiliationNo, 80),
    schoolCode: sanitizeText(incoming.schoolCode, 80),
    udiseCode: sanitizeText(incoming.udiseCode, 80),
    affiliatedBoard: sanitizeText(incoming.affiliatedBoard, 120),
    currentSession: sanitizeText(incoming.currentSession, 40),
    admissionsOpen: Boolean(incoming.admissionsOpen),
    admissionsBannerText: sanitizeText(incoming.admissionsBannerText, 300),
    heroTitle: sanitizeText(incoming.heroTitle, 140),
    heroHighlight: sanitizeText(incoming.heroHighlight, 140),
    heroSubtitle: sanitizeText(incoming.heroSubtitle, 220),
    heroTagline: sanitizeText(incoming.heroTagline, 120),
    aboutHeading: sanitizeText(incoming.aboutHeading, 180),
    aboutSummary: sanitizeText(incoming.aboutSummary, 1000),
    visionText: sanitizeText(incoming.visionText, 400),
    missionText: sanitizeText(incoming.missionText, 400),
    valuesText: sanitizeText(incoming.valuesText, 400),
    principalName: sanitizeText(incoming.principalName, 120),
    principalQualification: sanitizeText(incoming.principalQualification, 120),
    principalMessage: sanitizeText(incoming.principalMessage, 2000),
    seoTitle: sanitizeText(incoming.seoTitle, 160),
    seoDescription: sanitizeText(incoming.seoDescription, 320),
    seoKeywords: sanitizeText(incoming.seoKeywords, 320),
    socialLinks: {
      facebook: sanitizeText(nextSocial.facebook, 240),
      instagram: sanitizeText(nextSocial.instagram, 240),
      youtube: sanitizeText(nextSocial.youtube, 240),
      x: sanitizeText(nextSocial.x, 240),
      linkedin: sanitizeText(nextSocial.linkedin, 240),
    },
    stats: Array.isArray(incoming.stats)
      ? incoming.stats.slice(0, 4).map((st: { id?: string; label?: string; value?: string; isPlaceholder?: boolean }, i: number) => ({
          id: sanitizeText(st.id, 40) || `stat-${i + 1}`,
          label: sanitizeText(st.label, 80),
          value: sanitizeText(st.value, 60),
          isPlaceholder: Boolean(st.isPlaceholder),
        }))
      : db.settings.stats,
  };

  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Settings & SEO', db.settings.schoolName);
  saveDb(db);
  res.json(db.settings);
});

// Menus
app.put('/api/admin/menus', requireAdmin('pages_menus'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  if (!Array.isArray(req.body?.menus)) {
    res.status(400).json({ error: 'Invalid menus list.' });
    return;
  }
  db.menus = req.body.menus.map((m: Record<string, unknown>, idx: number) => ({
    id: sanitizeText(m.id, 60) || `menu-${idx + 1}`,
    label: sanitizeText(m.label, 50),
    slug: sanitizeText(m.slug, 120),
    order: Number(m.order) || idx + 1,
    visible: Boolean(m.visible),
    subItems: Array.isArray(m.subItems)
      ? m.subItems.map((sub: Record<string, unknown>, sIdx: number) => ({
          id: sanitizeText(sub.id, 60) || `sub-${idx}-${sIdx}`,
          label: sanitizeText(sub.label, 80),
          slug: sanitizeText(sub.slug, 140),
          visible: Boolean(sub.visible),
        }))
      : [],
  }));
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Navigation Menus', `${db.menus.length} items`);
  saveDb(db);
  res.json(db.menus);
});

// Custom Pages
app.post('/api/admin/pages', requireAdmin('pages_menus'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const title = sanitizeText(req.body?.title, 160);
  const slug = sanitizeText(req.body?.slug, 120).toLowerCase().replace(/[^a-z0-9/-]/g, '-');
  if (!title || !slug) {
    res.status(400).json({ error: 'Page title and slug are required.' });
    return;
  }
  const page = {
    id: `page-${crypto.randomUUID().slice(0, 8)}`,
    slug,
    title,
    sectionCategory: (['about', 'academics', 'cocurricular', 'admission', 'general'].includes(req.body?.sectionCategory)
      ? req.body.sectionCategory
      : 'general') as DatabaseSchema['pages'][number]['sectionCategory'],
    subtitle: sanitizeText(req.body?.subtitle, 240),
    bodyParagraphs: Array.isArray(req.body?.bodyParagraphs)
      ? req.body.bodyParagraphs.map((p: unknown) => sanitizeText(p, 2000)).filter(Boolean)
      : [sanitizeText(req.body?.bodyText, 4000)].filter(Boolean),
    highlights: Array.isArray(req.body?.highlights)
      ? req.body.highlights.map((h: unknown) => sanitizeText(h, 240)).filter(Boolean)
      : [],
    published: Boolean(req.body?.published ?? true),
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
    updatedAt: new Date().toISOString(),
  };
  db.pages.push(page);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Created Custom Page', page.title);
  saveDb(db);
  res.status(201).json(page);
});

app.put('/api/admin/pages/:id', requireAdmin('pages_menus'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const idx = db.pages.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }
  const existing = db.pages[idx];
  db.pages[idx] = {
    ...existing,
    title: sanitizeText(req.body?.title, 160) || existing.title,
    slug: sanitizeText(req.body?.slug, 120).toLowerCase().replace(/[^a-z0-9/-]/g, '-') || existing.slug,
    subtitle: sanitizeText(req.body?.subtitle, 240),
    bodyParagraphs: Array.isArray(req.body?.bodyParagraphs)
      ? req.body.bodyParagraphs.map((p: unknown) => sanitizeText(p, 2000)).filter(Boolean)
      : existing.bodyParagraphs,
    highlights: Array.isArray(req.body?.highlights)
      ? req.body.highlights.map((h: unknown) => sanitizeText(h, 240)).filter(Boolean)
      : existing.highlights,
    published: Boolean(req.body?.published ?? existing.published),
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
    updatedAt: new Date().toISOString(),
  };
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Custom Page', db.pages[idx].title);
  saveDb(db);
  res.json(db.pages[idx]);
});

app.delete('/api/admin/pages/:id', requireAdmin('pages_menus'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const before = db.pages.length;
  db.pages = db.pages.filter((p) => p.id !== req.params.id);
  if (db.pages.length === before) {
    res.status(404).json({ error: 'Page not found.' });
    return;
  }
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Deleted Custom Page', req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// Teachers
app.post('/api/admin/teachers', requireAdmin('teachers'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const name = sanitizeText(req.body?.name, 120);
  const designation = sanitizeText(req.body?.designation, 120);
  if (!name || !designation) {
    res.status(400).json({ error: 'Teacher name and designation are required.' });
    return;
  }
  const photoUrl = sanitizeText(req.body?.photoUrl, 300);
  if (!isSafeUrl(photoUrl)) {
    res.status(400).json({ error: 'Invalid photo URL.' });
    return;
  }
  const record = {
    id: `tch-${crypto.randomUUID().slice(0, 8)}`,
    name,
    designation,
    category: (req.body?.category || 'TGT') as DatabaseSchema['teachers'][number]['category'],
    qualification: sanitizeText(req.body?.qualification, 120),
    subjects: sanitizeText(req.body?.subjects, 160),
    experience: sanitizeText(req.body?.experience, 60),
    photoUrl,
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
    visible: Boolean(req.body?.visible ?? true),
  };
  db.teachers.push(record);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Added Faculty Member', record.name);
  saveDb(db);
  res.status(201).json(record);
});

app.put('/api/admin/teachers/:id', requireAdmin('teachers'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const idx = db.teachers.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Faculty record not found.' });
    return;
  }
  const photoUrl = sanitizeText(req.body?.photoUrl, 300);
  if (!isSafeUrl(photoUrl)) {
    res.status(400).json({ error: 'Invalid photo URL.' });
    return;
  }
  db.teachers[idx] = {
    ...db.teachers[idx],
    name: sanitizeText(req.body?.name, 120) || db.teachers[idx].name,
    designation: sanitizeText(req.body?.designation, 120) || db.teachers[idx].designation,
    category: (req.body?.category || db.teachers[idx].category) as DatabaseSchema['teachers'][number]['category'],
    qualification: sanitizeText(req.body?.qualification, 120),
    subjects: sanitizeText(req.body?.subjects, 160),
    experience: sanitizeText(req.body?.experience, 60),
    photoUrl,
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
    visible: Boolean(req.body?.visible ?? true),
  };
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Faculty Member', db.teachers[idx].name);
  saveDb(db);
  res.json(db.teachers[idx]);
});

app.delete('/api/admin/teachers/:id', requireAdmin('teachers'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.teachers = db.teachers.filter((t) => t.id !== req.params.id);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Removed Faculty Member', req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// Academics
app.put('/api/admin/academics', requireAdmin('academics'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  if (!Array.isArray(req.body?.academics)) {
    res.status(400).json({ error: 'Invalid academics payload.' });
    return;
  }
  db.academics = req.body.academics.map((w: Record<string, unknown>, idx: number) => ({
    id: sanitizeText(w.id, 60) || `acad-${idx + 1}`,
    title: sanitizeText(w.title, 100),
    gradeRange: sanitizeText(w.gradeRange, 60),
    description: sanitizeText(w.description, 500),
    subjects: Array.isArray(w.subjects) ? w.subjects.map((s) => sanitizeText(s, 80)).filter(Boolean) : [],
    pedagogyNote: sanitizeText(w.pedagogyNote, 300),
    curriculumPdfUrl: isSafeUrl(sanitizeText(w.curriculumPdfUrl, 300)) ? sanitizeText(w.curriculumPdfUrl, 300) : '',
    order: Number(w.order) || idx + 1,
    isPlaceholder: Boolean(w.isPlaceholder),
  }));
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Academic Wings', `${db.academics.length} wings`);
  saveDb(db);
  res.json(db.academics);
});

// Co-curricular
app.post('/api/admin/cocurricular', requireAdmin('cocurricular'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const title = sanitizeText(req.body?.title, 140);
  if (!title) {
    res.status(400).json({ error: 'Activity title is required.' });
    return;
  }
  const item = {
    id: `cc-${crypto.randomUUID().slice(0, 8)}`,
    title,
    category: (req.body?.category || 'Clubs & Societies') as DatabaseSchema['cocurricular'][number]['category'],
    schedule: sanitizeText(req.body?.schedule, 120),
    description: sanitizeText(req.body?.description, 500),
    coordinator: sanitizeText(req.body?.coordinator, 120),
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  db.cocurricular.push(item);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Added Co-Curricular Activity', item.title);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/cocurricular/:id', requireAdmin('cocurricular'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const idx = db.cocurricular.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Activity not found.' });
    return;
  }
  db.cocurricular[idx] = {
    ...db.cocurricular[idx],
    title: sanitizeText(req.body?.title, 140) || db.cocurricular[idx].title,
    category: (req.body?.category || db.cocurricular[idx].category) as DatabaseSchema['cocurricular'][number]['category'],
    schedule: sanitizeText(req.body?.schedule, 120),
    description: sanitizeText(req.body?.description, 500),
    coordinator: sanitizeText(req.body?.coordinator, 120),
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Co-Curricular Activity', db.cocurricular[idx].title);
  saveDb(db);
  res.json(db.cocurricular[idx]);
});

app.delete('/api/admin/cocurricular/:id', requireAdmin('cocurricular'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.cocurricular = db.cocurricular.filter((c) => c.id !== req.params.id);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Deleted Co-Curricular Activity', req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// News & Events
app.post('/api/admin/news-events', requireAdmin('news_events'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const title = sanitizeText(req.body?.title, 180);
  if (!title) {
    res.status(400).json({ error: 'Title is required.' });
    return;
  }
  const attachmentPdfUrl = sanitizeText(req.body?.attachmentPdfUrl, 300);
  if (!isSafeUrl(attachmentPdfUrl)) {
    res.status(400).json({ error: 'Invalid attachment URL.' });
    return;
  }
  const item = {
    id: `news-${crypto.randomUUID().slice(0, 8)}`,
    title,
    type: (req.body?.type || 'News') as DatabaseSchema['newsEvents'][number]['type'],
    date: sanitizeText(req.body?.date, 20) || new Date().toISOString().slice(0, 10),
    summary: sanitizeText(req.body?.summary, 400),
    content: sanitizeText(req.body?.content, 3000),
    attachmentPdfUrl,
    published: Boolean(req.body?.published ?? true),
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  db.newsEvents.unshift(item);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Published News/Event', item.title);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/news-events/:id', requireAdmin('news_events'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const idx = db.newsEvents.findIndex((n) => n.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Item not found.' });
    return;
  }
  const attachmentPdfUrl = sanitizeText(req.body?.attachmentPdfUrl, 300);
  if (!isSafeUrl(attachmentPdfUrl)) {
    res.status(400).json({ error: 'Invalid attachment URL.' });
    return;
  }
  db.newsEvents[idx] = {
    ...db.newsEvents[idx],
    title: sanitizeText(req.body?.title, 180) || db.newsEvents[idx].title,
    type: (req.body?.type || db.newsEvents[idx].type) as DatabaseSchema['newsEvents'][number]['type'],
    date: sanitizeText(req.body?.date, 20) || db.newsEvents[idx].date,
    summary: sanitizeText(req.body?.summary, 400),
    content: sanitizeText(req.body?.content, 3000),
    attachmentPdfUrl,
    published: Boolean(req.body?.published ?? db.newsEvents[idx].published),
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated News/Event', db.newsEvents[idx].title);
  saveDb(db);
  res.json(db.newsEvents[idx]);
});

app.delete('/api/admin/news-events/:id', requireAdmin('news_events'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.newsEvents = db.newsEvents.filter((n) => n.id !== req.params.id);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Deleted News/Event', req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// Gallery
app.post('/api/admin/gallery', requireAdmin('gallery'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const title = sanitizeText(req.body?.title, 140);
  const mediaUrl = sanitizeText(req.body?.mediaUrl, 400);
  if (!title || !isSafeUrl(mediaUrl)) {
    res.status(400).json({ error: 'Valid title and media URL are required.' });
    return;
  }
  const item = {
    id: `gal-${crypto.randomUUID().slice(0, 8)}`,
    title,
    mediaType: (req.body?.mediaType === 'video' ? 'video' : 'photo') as 'photo' | 'video',
    category: (req.body?.category || 'Campus') as DatabaseSchema['gallery'][number]['category'],
    mediaUrl,
    caption: sanitizeText(req.body?.caption, 300),
    date: sanitizeText(req.body?.date, 20) || new Date().toISOString().slice(0, 10),
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  db.gallery.unshift(item);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Added Gallery Item', item.title);
  saveDb(db);
  res.status(201).json(item);
});

app.delete('/api/admin/gallery/:id', requireAdmin('gallery'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.gallery = db.gallery.filter((g) => g.id !== req.params.id);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Deleted Gallery Item', req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// Toppers & Achievements
app.post('/api/admin/toppers', requireAdmin('toppers'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const studentName = sanitizeText(req.body?.studentName, 120);
  if (!studentName) {
    res.status(400).json({ error: 'Student or award title is required.' });
    return;
  }
  const photoUrl = sanitizeText(req.body?.photoUrl, 300);
  if (!isSafeUrl(photoUrl)) {
    res.status(400).json({ error: 'Invalid photo URL.' });
    return;
  }
  const item = {
    id: `top-${crypto.randomUUID().slice(0, 8)}`,
    studentName,
    examClass: (req.body?.examClass || 'Class X') as DatabaseSchema['toppers'][number]['examClass'],
    academicYear: sanitizeText(req.body?.academicYear, 30),
    scoreOrRank: sanitizeText(req.body?.scoreOrRank, 60),
    streamOrSubject: sanitizeText(req.body?.streamOrSubject, 140),
    photoUrl,
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  db.toppers.unshift(item);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Added Achievement/Topper', item.studentName);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/toppers/:id', requireAdmin('toppers'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const idx = db.toppers.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Record not found.' });
    return;
  }
  const photoUrl = sanitizeText(req.body?.photoUrl, 300);
  if (!isSafeUrl(photoUrl)) {
    res.status(400).json({ error: 'Invalid photo URL.' });
    return;
  }
  db.toppers[idx] = {
    ...db.toppers[idx],
    studentName: sanitizeText(req.body?.studentName, 120) || db.toppers[idx].studentName,
    examClass: (req.body?.examClass || db.toppers[idx].examClass) as DatabaseSchema['toppers'][number]['examClass'],
    academicYear: sanitizeText(req.body?.academicYear, 30),
    scoreOrRank: sanitizeText(req.body?.scoreOrRank, 60),
    streamOrSubject: sanitizeText(req.body?.streamOrSubject, 140),
    photoUrl,
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Achievement/Topper', db.toppers[idx].studentName);
  saveDb(db);
  res.json(db.toppers[idx]);
});

app.delete('/api/admin/toppers/:id', requireAdmin('toppers'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.toppers = db.toppers.filter((t) => t.id !== req.params.id);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Deleted Achievement/Topper', req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// Admission Enquiries & Contact Messages
app.patch('/api/admin/enquiries/:id', requireAdmin('enquiries'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const item = db.enquiries.find((e) => e.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  const validStatuses = ['New', 'Contacted', 'Scheduled', 'Admitted', 'Archived'];
  if (req.body?.status && validStatuses.includes(req.body.status)) {
    item.status = req.body.status;
  }
  if (typeof req.body?.internalNotes === 'string') {
    item.internalNotes = sanitizeText(req.body.internalNotes, 1000);
  }
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Enquiry Status', `${item.id} -> ${item.status}`);
  saveDb(db);
  res.json(item);
});

app.delete('/api/admin/enquiries/:id', requireAdmin('enquiries'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.enquiries = db.enquiries.filter((e) => e.id !== req.params.id);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Deleted Enquiry', req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

app.patch('/api/admin/contact-messages/:id', requireAdmin('enquiries'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const item = db.contactMessages.find((m) => m.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  if (['Unread', 'Replied', 'Archived'].includes(req.body?.status)) {
    item.status = req.body.status;
  }
  saveDb(db);
  res.json(item);
});

// CBSE Mandatory Public Disclosure Management
app.put('/api/admin/cbse/general', requireAdmin('cbse'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  if (!Array.isArray(req.body?.rows)) {
    res.status(400).json({ error: 'Invalid CBSE general rows.' });
    return;
  }
  db.cbse.generalInfo = req.body.rows.map((r: Record<string, unknown>, i: number) => ({
    id: sanitizeText(r.id, 40) || `gi-${i + 1}`,
    slNo: Number(r.slNo) || i + 1,
    information: sanitizeText(r.information, 200),
    details: sanitizeText(r.details, 400),
    isPlaceholder: Boolean(r.isPlaceholder),
  }));
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated CBSE General Info', 'Section A');
  saveDb(db);
  res.json(db.cbse.generalInfo);
});

app.post(
  '/api/admin/cbse/documents/:id/upload',
  requireAdmin('cbse'),
  uploadMiddleware.single('file'),
  (req: AuthenticatedRequest, res) => {
    try {
      const db = loadDb();
      const doc = db.cbse.documents.find((d) => d.id === req.params.id);
      if (!doc) {
        res.status(404).json({ error: 'CBSE document slot not found.' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'Please select a PDF file to upload.' });
        return;
      }
      const saved = saveUploadedPdfBuffer(req.file.buffer);
      doc.pdfUrl = saved.url;
      doc.fileName = sanitizeText(req.file.originalname, 120) || saved.fileName;
      doc.fileSizeBytes = saved.fileSizeBytes;
      doc.uploadedAt = new Date().toISOString();
      doc.verifiedStatus = 'Uploaded & Verified';

      appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Uploaded CBSE PDF', doc.documentCode);
      saveDb(db);
      res.json(doc);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'PDF upload failed.' });
    }
  }
);

app.delete('/api/admin/cbse/documents/:id/file', requireAdmin('cbse'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const doc = db.cbse.documents.find((d) => d.id === req.params.id);
  if (!doc) {
    res.status(404).json({ error: 'Document slot not found.' });
    return;
  }
  doc.pdfUrl = '';
  doc.fileName = '';
  doc.fileSizeBytes = 0;
  doc.uploadedAt = '';
  doc.verifiedStatus = 'Pending Upload';
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Removed CBSE PDF', doc.documentCode);
  saveDb(db);
  res.json(doc);
});

app.put('/api/admin/cbse/results', requireAdmin('cbse'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  if (!Array.isArray(req.body?.rows)) {
    res.status(400).json({ error: 'Invalid board result rows.' });
    return;
  }
  db.cbse.boardResults = req.body.rows.map((r: Record<string, unknown>, i: number) => ({
    id: sanitizeText(r.id, 40) || `br-${i + 1}`,
    examClass: r.examClass === 'Class XII' ? 'Class XII' : 'Class X',
    slNo: Number(r.slNo) || i + 1,
    year: sanitizeText(r.year, 30),
    registeredStudents: sanitizeText(r.registeredStudents, 40),
    passedStudents: sanitizeText(r.passedStudents, 40),
    passPercentage: sanitizeText(r.passPercentage, 40),
    remarks: sanitizeText(r.remarks, 160),
    isPlaceholder: Boolean(r.isPlaceholder),
  }));
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated CBSE Results', 'Section C');
  saveDb(db);
  res.json(db.cbse.boardResults);
});

app.put('/api/admin/cbse/staff', requireAdmin('cbse'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  if (!Array.isArray(req.body?.rows)) {
    res.status(400).json({ error: 'Invalid staff summary rows.' });
    return;
  }
  db.cbse.staffSummary = req.body.rows.map((r: Record<string, unknown>, i: number) => ({
    id: sanitizeText(r.id, 40) || `st-${i + 1}`,
    slNo: Number(r.slNo) || i + 1,
    information: sanitizeText(r.information, 200),
    details: sanitizeText(r.details, 300),
    isPlaceholder: Boolean(r.isPlaceholder),
  }));
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated CBSE Staff Summary', 'Section D');
  saveDb(db);
  res.json(db.cbse.staffSummary);
});

app.put('/api/admin/cbse/infrastructure', requireAdmin('cbse'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  if (!Array.isArray(req.body?.rows)) {
    res.status(400).json({ error: 'Invalid infrastructure rows.' });
    return;
  }
  db.cbse.infrastructureSummary = req.body.rows.map((r: Record<string, unknown>, i: number) => ({
    id: sanitizeText(r.id, 40) || `inf-${i + 1}`,
    slNo: Number(r.slNo) || i + 1,
    information: sanitizeText(r.information, 240),
    details: sanitizeText(r.details, 360),
    isPlaceholder: Boolean(r.isPlaceholder),
  }));
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated CBSE Infrastructure', 'Section E');
  saveDb(db);
  res.json(db.cbse.infrastructureSummary);
});

// Committees (SMC & PTA)
app.post('/api/admin/committees', requireAdmin('committees'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const name = sanitizeText(req.body?.name, 120);
  if (!name) {
    res.status(400).json({ error: 'Member name is required.' });
    return;
  }
  const member = {
    id: `com-${crypto.randomUUID().slice(0, 8)}`,
    committeeType: (req.body?.committeeType === 'PTA' ? 'PTA' : 'SMC') as 'SMC' | 'PTA',
    name,
    designation: sanitizeText(req.body?.designation, 100),
    representation: sanitizeText(req.body?.representation, 120),
    contactOrNotes: sanitizeText(req.body?.contactOrNotes, 200),
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  db.committees.push(member);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Added Committee Member', `${member.committeeType}: ${member.name}`);
  saveDb(db);
  res.status(201).json(member);
});

app.put('/api/admin/committees/:id', requireAdmin('committees'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const idx = db.committees.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Member not found.' });
    return;
  }
  db.committees[idx] = {
    ...db.committees[idx],
    committeeType: req.body?.committeeType === 'PTA' ? 'PTA' : 'SMC',
    name: sanitizeText(req.body?.name, 120) || db.committees[idx].name,
    designation: sanitizeText(req.body?.designation, 100),
    representation: sanitizeText(req.body?.representation, 120),
    contactOrNotes: sanitizeText(req.body?.contactOrNotes, 200),
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Committee Member', db.committees[idx].name);
  saveDb(db);
  res.json(db.committees[idx]);
});

app.delete('/api/admin/committees/:id', requireAdmin('committees'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.committees = db.committees.filter((c) => c.id !== req.params.id);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Removed Committee Member', req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// Infrastructure Facilities
app.post('/api/admin/facilities', requireAdmin('infrastructure'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const title = sanitizeText(req.body?.title, 120);
  if (!title) {
    res.status(400).json({ error: 'Facility title is required.' });
    return;
  }
  const imageUrl = sanitizeText(req.body?.imageUrl, 300);
  if (!isSafeUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid image URL.' });
    return;
  }
  const item = {
    id: `fac-${crypto.randomUUID().slice(0, 8)}`,
    title,
    iconKey: (req.body?.iconKey || 'smart_class') as DatabaseSchema['facilities'][number]['iconKey'],
    description: sanitizeText(req.body?.description, 400),
    capacityOrSpecs: sanitizeText(req.body?.capacityOrSpecs, 160),
    imageUrl,
    order: db.facilities.length + 1,
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  db.facilities.push(item);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Added Facility', item.title);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/facilities/:id', requireAdmin('infrastructure'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const idx = db.facilities.findIndex((f) => f.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Facility not found.' });
    return;
  }
  const imageUrl = sanitizeText(req.body?.imageUrl, 300);
  if (!isSafeUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid image URL.' });
    return;
  }
  db.facilities[idx] = {
    ...db.facilities[idx],
    title: sanitizeText(req.body?.title, 120) || db.facilities[idx].title,
    iconKey: (req.body?.iconKey || db.facilities[idx].iconKey) as DatabaseSchema['facilities'][number]['iconKey'],
    description: sanitizeText(req.body?.description, 400),
    capacityOrSpecs: sanitizeText(req.body?.capacityOrSpecs, 160),
    imageUrl,
    isPlaceholder: Boolean(req.body?.isPlaceholder ?? false),
  };
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Facility', db.facilities[idx].title);
  saveDb(db);
  res.json(db.facilities[idx]);
});

app.delete('/api/admin/facilities/:id', requireAdmin('infrastructure'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.facilities = db.facilities.filter((f) => f.id !== req.params.id);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Deleted Facility', req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// Role-Based Admin Users Management
app.post('/api/admin/users', requireAdmin('users_rbac'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const name = sanitizeText(req.body?.name, 80);
  const email = sanitizeText(req.body?.email, 120).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const role = req.body?.role as AdminRole;

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Valid name and email are required.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' });
    return;
  }
  if (!['super_admin', 'content_editor', 'admission_officer', 'compliance_officer'].includes(role)) {
    res.status(400).json({ error: 'Invalid role selected.' });
    return;
  }
  if (db.adminUsers.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ error: 'An administrator with this email already exists.' });
    return;
  }

  const newUser: StoredAdminUser = {
    id: `adm-${crypto.randomUUID().slice(0, 8)}`,
    name,
    email,
    role,
    active: true,
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(password),
  };
  db.adminUsers.push(newUser);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Created Staff Account', `${email} (${role})`);
  saveDb(db);
  const { passwordHash: _ph, ...pub } = newUser;
  res.status(201).json(pub);
});

app.patch('/api/admin/users/:id', requireAdmin('users_rbac'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const user = db.adminUsers.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ error: 'Admin user not found.' });
    return;
  }
  if (req.body?.role && ['super_admin', 'content_editor', 'admission_officer', 'compliance_officer'].includes(req.body.role)) {
    user.role = req.body.role;
  }
  if (typeof req.body?.active === 'boolean') {
    user.active = req.body.active;
  }
  if (typeof req.body?.newPassword === 'string' && req.body.newPassword.length >= 8) {
    user.passwordHash = hashPassword(req.body.newPassword);
  }
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Updated Staff Permissions', user.email);
  saveDb(db);
  const { passwordHash: _ph, ...pub } = user;
  res.json(pub);
});

app.delete('/api/admin/users/:id', requireAdmin('users_rbac'), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  if (req.params.id === req.adminSession!.uid) {
    res.status(400).json({ error: 'You cannot delete your own active session account.' });
    return;
  }
  db.adminUsers = db.adminUsers.filter((u) => u.id !== req.params.id);
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Removed Staff Account', req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// Backup & Recovery
app.post('/api/admin/backups/create', requireAdmin('backup_restore'), (req: AuthenticatedRequest, res) => {
  const snapshot = createBackupSnapshot('manual');
  const db = loadDb();
  appendAuditLog(db, req.adminSession!.email, req.adminSession!.role, 'Created Database Backup', snapshot.filename);
  saveDb(db);
  res.status(201).json({ snapshot, backups: listBackupSnapshots() });
});

app.get('/api/admin/backups/download/:filename', requireAdmin('backup_restore'), (req, res) => {
  const safeName = path.basename(req.params.filename);
  if (safeName !== req.params.filename || !/^[a-zA-Z0-9_.-]+\.json$/.test(safeName)) {
    res.status(400).json({ error: 'Invalid backup filename.' });
    return;
  }
  const resolved = path.resolve(BACKUPS_DIR, safeName);
  if (!resolved.startsWith(BACKUPS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Backup file not found.' });
    return;
  }
  res.download(resolved, safeName);
});

app.post('/api/admin/backups/restore', requireAdmin('backup_restore'), (req: AuthenticatedRequest, res) => {
  const snapshotName = sanitizeText(req.body?.filename, 160);
  if (snapshotName) {
    const safeName = path.basename(snapshotName);
    const resolved = path.resolve(BACKUPS_DIR, safeName);
    if (!resolved.startsWith(BACKUPS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Selected snapshot not found.' });
      return;
    }
    createBackupSnapshot('pre-restore');
    const parsed = JSON.parse(fs.readFileSync(resolved, 'utf8')) as DatabaseSchema;
    if (!parsed.settings || !parsed.cbse || !Array.isArray(parsed.menus)) {
      res.status(400).json({ error: 'Backup file structure is invalid.' });
      return;
    }
    appendAuditLog(parsed, req.adminSession!.email, req.adminSession!.role, 'Restored Snapshot', safeName);
    saveDb(parsed);
    res.json({ ok: true, restoredFrom: safeName });
    return;
  }

  const uploadedDb = req.body?.backupData as DatabaseSchema | undefined;
  if (!uploadedDb || !uploadedDb.settings || !uploadedDb.cbse || !Array.isArray(uploadedDb.menus)) {
    res.status(400).json({ error: 'Invalid backup JSON payload.' });
    return;
  }
  createBackupSnapshot('pre-upload-restore');
  appendAuditLog(uploadedDb, req.adminSession!.email, req.adminSession!.role, 'Restored Uploaded Backup', 'JSON Import');
  saveDb(uploadedDb);
  res.json({ ok: true, restoredFrom: 'uploaded-json' });
});

// PHP 8+ / MySQL Deployment Bundle Inspector
app.get('/api/admin/php-package-files', requireAdmin('overview'), (_req, res) => {
  const phpRoot = path.resolve(process.cwd(), 'php-mysql-edition');
  if (!fs.existsSync(phpRoot)) {
    res.json({ files: [] });
    return;
  }
  const results: Array<{ path: string; content: string }> = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const rel = path.relative(phpRoot, full).replace(/\\/g, '/');
        results.push({ path: rel, content: fs.readFileSync(full, 'utf8') });
      }
    }
  }
  walk(phpRoot);
  res.json({ files: results });
});

// ============================================================================
// SERVER STARTUP (VITE DEV MIDDLEWARE OR PRODUCTION DIST)
// ============================================================================

async function startServer() {
  ensureDirectories();
  loadDb();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ST. A.B.R. Public School portal running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
