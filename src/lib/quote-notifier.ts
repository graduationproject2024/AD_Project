import type { QuoteRecord, NotificationStatus } from './quotes-db';

function safeParseItems(itemsJson: string): Array<{ sku: string; nameAr: string; nameEn: string; sizeLabel: string; quantity: number }> {
  try {
    const parsed = JSON.parse(itemsJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Optional non-blocking sales notification dispatcher.
 * Never fabricates email delivery when no outbound transport is configured:
 * returns honest status 'portal_only' unless RESEND_API_KEY + QUOTE_NOTIFY_EMAIL
 * or QUOTE_WEBHOOK_URL succeeds within 4000ms.
 */
export async function notifyNewQuote(record: QuoteRecord): Promise<NotificationStatus> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const notifyEmail = process.env.QUOTE_NOTIFY_EMAIL?.trim() || 'Info@Dahlawi.sa';
  const fromEmail = process.env.QUOTE_FROM_EMAIL?.trim() || 'onboarding@resend.dev';
  const webhookUrl = process.env.QUOTE_WEBHOOK_URL?.trim();

  const items = safeParseItems(record.items_json);

  if (resendKey && notifyEmail) {
    try {
      const itemsText = items
        .map((it) => `- ${it.sku} (${it.sizeLabel}): ${it.quantity} — ${it.nameAr}`)
        .join('\n');
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [notifyEmail],
          subject: `New Quotation Request ${record.id} — ${record.delivery_city}`,
          text: [
            `Reference: ${record.id}`,
            `Customer: ${record.customer_name}`,
            `Company: ${record.company_name || '-'}`,
            `City: ${record.delivery_city}`,
            `Phone: ${record.phone_normalized || record.phone}`,
            `Delivery: ${record.expected_date || record.delivery_window || '-'}`,
            '',
            'Items:',
            itemsText,
          ].join('\n'),
        }),
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        return 'email_dispatched';
      }
      console.error(`[quote-notifier] Resend HTTP ${res.status} for ${record.id}`);
    } catch (err) {
      console.error('[quote-notifier] Resend dispatch error:', err instanceof Error ? err.message : 'unknown');
    }
  }

  if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'quote.created',
          referenceId: record.id,
          deliveryCity: record.delivery_city,
          itemCount: items.length,
          createdAt: record.created_at,
        }),
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        return 'webhook_dispatched';
      }
      console.error(`[quote-notifier] Webhook HTTP ${res.status} for ${record.id}`);
    } catch (err) {
      console.error('[quote-notifier] Webhook dispatch error:', err instanceof Error ? err.message : 'unknown');
    }
  }

  return 'portal_only';
}
