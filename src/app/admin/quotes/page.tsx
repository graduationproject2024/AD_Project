'use client';

import React, { useState } from 'react';
import { ShieldCheck, Download, RefreshCw, LogOut } from 'lucide-react';
import { useApp } from '@/lib/i18n';

interface AdminQuoteRow {
  id: string;
  customer_name: string;
  company_name: string;
  customer_type: string;
  phone: string;
  email: string;
  project_name: string;
  delivery_city: string;
  status: string;
  admin_notes: string;
  created_at: string;
  items: { sku: string; nameAr: string; nameEn: string; sizeLabel: string; quantity: number }[];
}

function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '').replace(/[\r\n]+/g, ' ');
  if (/^[=+\-@\t\r]/.test(str.trimStart())) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export default function AdminQuotesPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  const [token, setToken] = useState('');
  const [authed, setAuthed] = useState(false);
  const [quotes, setQuotes] = useState<AdminQuoteRow[]>([]);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadQuotes = async (tok = token) => {
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/quotes?status=${encodeURIComponent(statusFilter)}&search=${encodeURIComponent(search)}&lang=${locale}`,
        { headers: { 'x-admin-token': tok } }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError((isAr ? data.errorAr : data.errorEn) || data.error || (isAr ? 'رمز الدخول غير صحيح' : 'Unauthorized'));
        if (res.status === 401 || res.status === 403 || res.status === 503) setAuthed(false);
      } else {
        setAuthed(true);
        const rows = (data.quotes || []) as AdminQuoteRow[];
        setQuotes(rows);
        const drafts: Record<string, string> = {};
        for (const r of rows) drafts[r.id] = r.admin_notes || '';
        setNotesDraft(drafts);
      }
    } catch {
      setError(isAr ? 'تعذر الاتصال بالخادم.' : 'Network error loading requests.');
    }
  };

  const updateRow = async (id: string, status: string, adminNotes: string) => {
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch('/api/admin/quotes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
        body: JSON.stringify({ id, status, adminNotes, locale }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError((isAr ? data.errorAr : data.errorEn) || data.error || (isAr ? 'تعذر تحديث الطلب.' : 'Failed to update quote row.'));
      } else {
        await loadQuotes();
      }
    } catch {
      setError(isAr ? 'تعذر حفظ التحديث.' : 'Network error saving update.');
    } finally {
      setBusyId(null);
    }
  };

  const exportCsv = () => {
    const header = 'ID,Customer,Company,Phone,City,Status,Items,AdminNotes,CreatedAt\n';
    const rows = quotes
      .map((q) => {
        const itemsTxt = q.items.map((i) => `${i.sku}x${i.quantity}`).join(';');
        return [
          q.id,
          q.customer_name,
          q.company_name,
          q.phone,
          q.delivery_city,
          q.status,
          itemsTxt,
          q.admin_notes,
          q.created_at,
        ]
          .map(escapeCsvCell)
          .join(',');
      })
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dahlawi-quotes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="bg-[#F3F1EC] min-h-screen pb-16">
      <section className="border-b border-[#CFCAC0] bg-[#FFFFFF] py-10">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="border-s-2 border-[#E0521E] ps-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1E22] flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#A8360E]" aria-hidden="true" />
              <span>{isAr ? 'متابعة وتحديث طلبات التسعير الواردة' : 'Manage Incoming Quotation Requests'}</span>
            </h1>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8">
        {!authed ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadQuotes();
            }}
            className="max-w-md border border-[#CFCAC0] bg-white p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-[#1C1E22]">
              {isAr ? 'التحقق من صلاحية المشرف' : 'Administrator Access Verification'}
            </h2>
            {error && <p role="alert" className="text-xs font-semibold text-[#B42318]">{error}</p>}
            <label className="block text-xs">
              <span className="font-bold text-[#52565E]">{isAr ? 'رمز الدخول الإداري' : 'Admin Access Token'}</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                dir="ltr"
                className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 font-mono-spec"
              />
            </label>
            <button type="submit" className="min-h-[44px] w-full rounded-[4px] bg-[#E85D24] text-sm font-bold text-[#1C1E22] cursor-pointer">
              {isAr ? 'دخول' : 'Sign In'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {error && (
              <div role="alert" className="border border-[#B42318] bg-[#FCECEB] p-3 text-xs font-semibold text-[#B42318]">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border border-[#CFCAC0] bg-white p-4">
              <div className="flex flex-wrap gap-2">
                <input
                  type="search"
                  aria-label={isAr ? 'بحث في الطلبات' : 'Search quotation requests'}
                  placeholder={isAr ? 'بحث بالرقم المرجعي أو الاسم أو الجوال...' : 'Search Ref, Name, Phone...'}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-xs"
                />
                <select
                  aria-label={isAr ? 'تصفية حسب الحالة' : 'Filter by status'}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-xs"
                >
                  <option value="all">{isAr ? 'جميع الحالات' : 'All Statuses'}</option>
                  <option value="New">New</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Quotation Sent">Quotation Sent</option>
                  <option value="Closed">Closed</option>
                </select>
                <button
                  type="button"
                  onClick={() => loadQuotes()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] bg-[#1C1E22] px-4 text-xs font-bold text-[#F3F1EC] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> {isAr ? 'تحديث' : 'Refresh'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={exportCsv}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[#383B40] bg-[#E5E1D8] px-4 text-xs font-bold text-[#1C1E22] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" /> {isAr ? 'تصدير CSV' : 'Export CSV'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthed(false);
                    setToken('');
                    setQuotes([]);
                    setNotesDraft({});
                    setError(null);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[#CFCAC0] bg-[#F3F1EC] px-4 text-xs font-bold text-[#1C1E22] cursor-pointer hover:border-[#B42318] hover:text-[#B42318]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> {isAr ? 'تسجيل الخروج' : 'Sign Out'}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {quotes.length === 0 ? (
                <div className="border border-[#CFCAC0] bg-white p-8 text-center text-sm text-[#52565E]">
                  {isAr ? 'لا توجد طلبات مطابقة حالياً.' : 'No quotation requests match the current filter.'}
                </div>
              ) : (
                quotes.map((q) => (
                  <div key={q.id} className="border border-[#CFCAC0] bg-white p-4 text-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E1D8] pb-2">
                      <div className="font-mono-spec font-bold text-[#A8360E]" dir="ltr">{q.id}</div>
                      <div className="font-mono-spec text-[#52565E]" dir="ltr">{q.created_at}</div>
                    </div>
                    <div className="grid gap-4 lg:grid-cols-3">
                      <div className="space-y-1">
                        <div>
                          <strong>{q.customer_name}</strong> ({q.company_name || q.customer_type})
                        </div>
                        <div className="font-mono-spec text-[#52565E]" dir="ltr">{q.phone} · {q.email}</div>
                        <div className="text-[#52565E]">{q.delivery_city} {q.project_name ? `· ${q.project_name}` : ''}</div>
                      </div>
                      <div className="font-mono-spec space-y-0.5" dir="ltr">
                        {q.items.map((it, idx) => (
                          <div key={`${it.sku}-${idx}`}>{it.sku} ({it.sizeLabel}) × {it.quantity}</div>
                        ))}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`${isAr ? 'حالة الطلب' : 'Status for'} ${q.id}`}
                            value={q.status}
                            disabled={busyId === q.id}
                            onChange={(e) => updateRow(q.id, e.target.value, notesDraft[q.id] ?? q.admin_notes)}
                            className="min-h-[44px] flex-1 rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-2 font-semibold"
                          >
                            <option value="New">New</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Quotation Sent">Quotation Sent</option>
                            <option value="Closed">Closed</option>
                          </select>
                          <button
                            type="button"
                            disabled={busyId === q.id}
                            onClick={() => updateRow(q.id, q.status, notesDraft[q.id] ?? q.admin_notes)}
                            className="min-h-[44px] rounded-[2px] bg-[#E85D24] px-3 font-bold text-[#1C1E22] cursor-pointer"
                          >
                            {isAr ? 'حفظ' : 'Save'}
                          </button>
                        </div>
                        <input
                          type="text"
                          aria-label={`${isAr ? 'ملاحظات المشرف لـ' : 'Admin notes for'} ${q.id}`}
                          placeholder={isAr ? 'ملاحظات المراجعة والتسعير...' : 'Internal review notes...'}
                          value={notesDraft[q.id] ?? ''}
                          onChange={(e) => setNotesDraft((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          className="min-h-[44px] w-full rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-2.5 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
