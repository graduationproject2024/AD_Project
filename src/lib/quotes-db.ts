import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export type QuoteStatus = 'New' | 'Under Review' | 'Contacted' | 'Quotation Sent' | 'Closed';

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
  email: string;
  project_name: string;
  project_location: string;
  delivery_city: string;
  expected_date: string;
  notes: string;
  items_json: string;
  status: QuoteStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

const dataDir = path.join(process.cwd(), '.data');
const dbPath = path.join(dataDir, 'quotes.sqlite');

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(dataDir, { recursive: true });
  const db = new DatabaseSync(dbPath);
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
  dbInstance = db;
  return db;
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
  const clean = raw.replace(/[\s\-()]/g, '');
  // Saudi formats: 05XXXXXXXX, +9665XXXXXXXX, 009665XXXXXXXX, or general E.164 (8..15 digits)
  return /^(?:\+?9665\d{8}|05\d{8}|009665\d{8}|\+?[1-9]\d{7,14})$/.test(clean);
}

export function createQuoteRequest(input: {
  customerName: string;
  companyName?: string;
  customerType?: string;
  phone: string;
  email?: string;
  projectName?: string;
  projectLocation?: string;
  deliveryCity?: string;
  expectedDate?: string;
  notes?: string;
  items: QuoteItemInput[];
}): QuoteRecord {
  const db = getDb();
  const id = generateQuoteRef();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO quotation_requests (
      id, customer_name, company_name, customer_type, phone, email,
      project_name, project_location, delivery_city, expected_date,
      notes, items_json, status, admin_notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?, ?)
  `);
  stmt.run(
    id,
    String(input.customerName ?? '').trim().slice(0, 120),
    String(input.companyName ?? '').trim().slice(0, 140),
    String(input.customerType ?? 'contractor').trim().slice(0, 50),
    String(input.phone ?? '').trim().slice(0, 32),
    String(input.email ?? '').trim().slice(0, 120),
    String(input.projectName ?? '').trim().slice(0, 140),
    String(input.projectLocation ?? '').trim().slice(0, 160),
    String(input.deliveryCity ?? '').trim().slice(0, 80),
    String(input.expectedDate ?? '').trim().slice(0, 32),
    String(input.notes ?? '').trim().slice(0, 1000),
    JSON.stringify(input.items),
    now,
    now
  );
  return db.prepare('SELECT * FROM quotation_requests WHERE id = ?').get(id) as unknown as QuoteRecord;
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
    const q = `%${filter.search.trim().toLowerCase()}%`;
    clauses.push(
      '(LOWER(id) LIKE ? OR LOWER(customer_name) LIKE ? OR LOWER(company_name) LIKE ? OR LOWER(phone) LIKE ? OR LOWER(delivery_city) LIKE ? OR LOWER(project_name) LIKE ?)'
    );
    params.push(q, q, q, q, q, q);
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
  const row = db.prepare('SELECT * FROM quotation_requests WHERE id = ?').get(id) as unknown as QuoteRecord | undefined;
  return row ?? null;
}
