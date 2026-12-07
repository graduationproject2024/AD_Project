import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { normalizeAndValidatePhone, normalizeDigits } from './quote-validation';

export type QuoteStatus = 'New' | 'Under Review' | 'Contacted' | 'Quotation Sent' | 'Closed';
export type NotificationStatus = 'email_dispatched' | 'webhook_dispatched' | 'portal_only';

export interface QuoteItemInput {
  sku: string;
  nameAr: string;
  nameEn: string;
  sizeLabel: string;
  quantity: number;
}

export interface QuoteRecord {
  id: string;
  customer_name: string;
  company_name: string;
  customer_type: string;
  phone: string;
  phone_normalized: string;
  email: string;
  project_name: string;
  project_location: string;
  delivery_city: string;
  expected_date: string;
  delivery_window: string;
  notes: string;
  items_json: string;
  status: QuoteStatus;
  admin_notes: string;
  idempotency_key: string | null;
  notification_status: NotificationStatus;
  created_at: string;
  updated_at: string;
}

let dbInstance: DatabaseSync | null = null;
let cachedDbPath = '';

function resolveDbPath(): string {
  const envPath = process.env.DATABASE_PATH?.trim();
  if (envPath) return path.resolve(envPath);
  return path.join(process.cwd(), '.data', 'quotes.sqlite');
}

function ensureColumn(
  db: DatabaseSync,
  existingCols: Set<string>,
  colName: string,
  definitionSql: string
): void {
  if (!existingCols.has(colName)) {
    db.exec(`ALTER TABLE quotation_requests ADD COLUMN ${colName} ${definitionSql};`);
    existingCols.add(colName);
  }
}

function getDb(): DatabaseSync {
  const targetPath = resolveDbPath();
  if (dbInstance && cachedDbPath === targetPath) return dbInstance;

  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // Ignore close failure when rebinding test DATABASE_PATH
    }
    dbInstance = null;
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const db = new DatabaseSync(targetPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS quotation_requests (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      company_name TEXT NOT NULL DEFAULT '',
      customer_type TEXT NOT NULL DEFAULT 'contractor',
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      project_name TEXT NOT NULL DEFAULT '',
      project_location TEXT NOT NULL DEFAULT '',
      delivery_city TEXT NOT NULL DEFAULT '',
      expected_date TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      items_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const tableInfo = db.prepare('PRAGMA table_info(quotation_requests)').all() as { name: string }[];
  const cols = new Set(tableInfo.map((c) => c.name));

  // Idempotent non-destructive migration preserving any pre-existing production rows
  ensureColumn(db, cols, 'idempotency_key', 'TEXT');
  ensureColumn(db, cols, 'phone_normalized', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, cols, 'delivery_window', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, cols, 'notification_status', "TEXT NOT NULL DEFAULT 'portal_only'");

  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_quotes_idempotency_key
      ON quotation_requests(idempotency_key)
      WHERE idempotency_key IS NOT NULL AND idempotency_key != '';
  `);

  dbInstance = db;
  cachedDbPath = targetPath;
  return db;
}

export function closeQuotesDb(): void {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore
    }
    dbInstance = null;
    cachedDbPath = '';
  }
}

export function generateQuoteRef(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const rand = crypto.randomBytes(5).toString('hex').toUpperCase();
  return `ADQ-${y}${m}${d}-${rand}`;
}

export function pingQuotesDb(): boolean {
  const db = getDb();
  const row = db.prepare('SELECT 1 AS ok').get() as { ok?: number } | undefined;
  return row?.ok === 1;
}

export function validateSaudiOrIntlPhone(raw: string): boolean {
  return normalizeAndValidatePhone(raw).valid;
}

function sanitizeIdempotencyKey(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().slice(0, 80);
  if (!trimmed || !/^[A-Za-z0-9_.:-]{8,80}$/.test(trimmed)) return null;
  return trimmed;
}

export interface CreateQuoteInput {
  customerName: string;
  companyName?: string;
  customerType?: string;
  phone: string;
  email?: string;
  projectName?: string;
  projectLocation?: string;
  deliveryCity?: string;
  expectedDate?: string;
  deliveryWindow?: string;
  notes?: string;
  idempotencyKey?: string;
  notificationStatus?: NotificationStatus;
  items: QuoteItemInput[];
}

export function createQuoteRequestIdempotent(input: CreateQuoteInput): {
  record: QuoteRecord;
  deduplicated: boolean;
} {
  const db = getDb();
  const id = generateQuoteRef();
  const now = new Date().toISOString();
  const phoneRaw = normalizeDigits(String(input.phone ?? '')).trim().slice(0, 32);
  const parsedPhone = normalizeAndValidatePhone(phoneRaw);
  const phoneNormalized = parsedPhone.valid ? parsedPhone.normalized : phoneRaw;
  const cleanKey = sanitizeIdempotencyKey(input.idempotencyKey);
  const notificationStatus: NotificationStatus = input.notificationStatus ?? 'portal_only';

  db.exec('BEGIN IMMEDIATE;');
  try {
    if (cleanKey) {
      const existing = db
        .prepare('SELECT * FROM quotation_requests WHERE idempotency_key = ?')
        .get(cleanKey) as unknown as QuoteRecord | undefined;
      if (existing) {
        db.exec('COMMIT;');
        return { record: existing, deduplicated: true };
      }
    }

    const stmt = db.prepare(`
      INSERT INTO quotation_requests (
        id, customer_name, company_name, customer_type, phone, phone_normalized, email,
        project_name, project_location, delivery_city, expected_date, delivery_window,
        notes, items_json, status, admin_notes, idempotency_key, notification_status,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      String(input.customerName ?? '').trim().slice(0, 120),
      String(input.companyName ?? '').trim().slice(0, 140),
      String(input.customerType ?? 'contractor').trim().slice(0, 50),
      phoneRaw,
      phoneNormalized.slice(0, 32),
      String(input.email ?? '').trim().slice(0, 120),
      String(input.projectName ?? '').trim().slice(0, 140),
      String(input.projectLocation ?? '').trim().slice(0, 160),
      String(input.deliveryCity ?? '').trim().slice(0, 80),
      normalizeDigits(String(input.expectedDate ?? '')).trim().slice(0, 32),
      String(input.deliveryWindow ?? '').trim().slice(0, 40),
      String(input.notes ?? '').trim().slice(0, 1000),
      JSON.stringify(input.items),
      cleanKey,
      notificationStatus,
      now,
      now
    );

    const inserted = db
      .prepare('SELECT * FROM quotation_requests WHERE id = ?')
      .get(id) as unknown as QuoteRecord;

    db.exec('COMMIT;');
    return { record: inserted, deduplicated: false };
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      // Ignore rollback error if transaction wasn't open
    }
    if (cleanKey) {
      const raceExisting = db
        .prepare('SELECT * FROM quotation_requests WHERE idempotency_key = ?')
        .get(cleanKey) as unknown as QuoteRecord | undefined;
      if (raceExisting) {
        return { record: raceExisting, deduplicated: true };
      }
    }
    throw err;
  }
}

export function createQuoteRequest(input: CreateQuoteInput): QuoteRecord {
  return createQuoteRequestIdempotent(input).record;
}

export function updateQuoteNotificationStatus(id: string, status: NotificationStatus): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('UPDATE quotation_requests SET notification_status = ?, updated_at = ? WHERE id = ?').run(
    status,
    now,
    id
  );
}

export function listQuoteRequests(filter?: { status?: string; search?: string }): QuoteRecord[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: string[] = [];

  if (filter?.status && filter.status !== 'all') {
    clauses.push('status = ?');
    params.push(filter.status);
  }
  if (filter?.search && filter.search.trim().length > 0) {
    const normalizedSearch = normalizeDigits(filter.search.trim()).toLowerCase();
    const q = `%${normalizedSearch}%`;
    clauses.push(
      '(LOWER(id) LIKE ? OR LOWER(customer_name) LIKE ? OR LOWER(company_name) LIKE ? OR LOWER(phone) LIKE ? OR LOWER(phone_normalized) LIKE ? OR LOWER(delivery_city) LIKE ? OR LOWER(project_name) LIKE ?)'
    );
    params.push(q, q, q, q, q, q, q);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const sql = `SELECT * FROM quotation_requests ${whereSql} ORDER BY created_at DESC LIMIT 200`;
  return db.prepare(sql).all(...params) as unknown as QuoteRecord[];
}

export function updateQuoteStatus(id: string, status: QuoteStatus, adminNotes?: string): QuoteRecord | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM quotation_requests WHERE id = ?').get(id) as unknown as QuoteRecord | undefined;
  if (!existing) return null;
  const now = new Date().toISOString();
  db.prepare('UPDATE quotation_requests SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?').run(
    status,
    adminNotes !== undefined ? adminNotes.slice(0, 1000) : existing.admin_notes,
    now,
    id
  );
  return db.prepare('SELECT * FROM quotation_requests WHERE id = ?').get(id) as unknown as QuoteRecord;
}

export function getQuoteByRef(id: string): QuoteRecord | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM quotation_requests WHERE id = ?')
    .get(normalizeDigits(id).trim().toUpperCase()) as unknown as QuoteRecord | undefined;
  return row ?? null;
}
