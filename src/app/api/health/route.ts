import { NextResponse } from 'next/server';
import { PRODUCT_FAMILIES, getAllVariants } from '@/data/products';
import { pingQuotesDb } from '@/lib/quotes-db';

export async function GET() {
  try {
    const dbOk = pingQuotesDb();
    if (!dbOk) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }
    return NextResponse.json({
      ok: true,
      families: PRODUCT_FAMILIES.length,
      variants: getAllVariants().length,
    });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
