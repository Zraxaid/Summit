import { NextResponse } from 'next/server';

import { createResendNotifier } from '@/lib/lead/adapters';
import { redactForLog } from '@/lib/lead/handler';
import { APPLY_LIMITS, LICENSE_STATUS, parseApplication, socialLink, type ValidApplication } from '@/lib/apply/schema';

export const dynamic = 'force-dynamic';
const APPLY_RECIPIENT = 'recruiting@summitimpactgroup.co';
const NO_STORE = { 'Cache-Control': 'no-store' };

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function render(app: ValidApplication, now: Date) {
  const link = socialLink(app.social);
  const rows: Array<[string, string, string?]> = [
    ['Name', `${app.firstName} ${app.lastName}`],
    ['Email', app.email],
    ['Phone', app.phone],
    ['Social', app.social, link ?? undefined],
    ['Licensing', LICENSE_STATUS.find((o) => o.value === app.licensed)?.label ?? app.licensed],
    ['Reason for joining', app.reason],
  ];
  const html = `<!DOCTYPE html><html><body style="margin:0;padding:32px;background:#04060a;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#f4f6fa;">
  <div style="max-width:600px;margin:auto;background:#0b0f17;border:1px solid rgba(33,182,255,.35);border-radius:14px;overflow:hidden;">
    <div style="padding:24px 28px;border-bottom:1px solid rgba(255,255,255,.08);">
      <div style="font-size:11px;letter-spacing:.4em;color:#21b6ff;font-weight:700;">SUMMIT</div>
      <h1 style="margin:8px 0 0;font-size:22px;">New application: ${esc(app.firstName)} ${esc(app.lastName)}</h1>
      <p style="margin:8px 0 0;color:#9ea5b8;font-size:13px;">${esc(now.toISOString())} · Reach out to them</p>
    </div>
    <table style="width:100%;border-collapse:collapse;">${rows
      .map(([k, v, href]) => `<tr><td style="padding:12px 28px;border-bottom:1px solid rgba(255,255,255,.06);color:#9ea5b8;font-size:12px;letter-spacing:.12em;text-transform:uppercase;width:170px;vertical-align:top;">${esc(k)}</td><td style="padding:12px 28px;border-bottom:1px solid rgba(255,255,255,.06);font-size:15px;white-space:pre-wrap;">${href ? `<a href="${esc(href)}" style="color:#21b6ff;">${esc(v)}</a>` : esc(v)}</td></tr>`)
      .join('')}</table>
  </div></body></html>`;
  const text = ['SUMMIT: NEW APPLICATION', now.toISOString(), '', ...rows.map(([k, v]) => `${k}: ${v}`)].join('\n');
  return { subject: `New Summit application: ${app.firstName} ${app.lastName} (${app.licensed})`, html, text };
}

/**
 * POST /api/apply. Validates the short application and emails it to the
 * operator inbox (same Resend routing as /api/lead). Responds { ok, message }.
 * Summit reaches out after submission; no calendar step.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > APPLY_LIMITS.bodyMaxChars) return NextResponse.json({ ok: false, message: 'That submission is too large.' }, { status: 413, headers: NO_STORE });
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, message: 'Something went wrong reading your application. Please try again.' }, { status: 400, headers: NO_STORE });
  }

  const parsed = parseApplication(body);
  if (!parsed.ok) return NextResponse.json({ ok: false, message: 'Please fix the highlighted fields.', errors: parsed.errors }, { status: 400, headers: NO_STORE });

  // Applications go to the recruiting inbox. APPLY_NOTIFICATION_EMAIL (comma-separated) overrides it.
  // Requires LEAD_NOTIFICATION_FROM on a verified domain (live: leads@summitimpactgroup.co).
  const notifier = createResendNotifier({ ...process.env, LEAD_NOTIFICATION_EMAIL: process.env.APPLY_NOTIFICATION_EMAIL?.trim() || APPLY_RECIPIENT });
  if (!notifier.configured || notifier.routing.recipients.length === 0) {
    console.warn(JSON.stringify({ scope: 'apply', event: 'apply.notify_unconfigured' }));
    return NextResponse.json({ ok: false, message: 'We couldn’t send your application. Please try again in a moment.' }, { status: 503, headers: NO_STORE });
  }

  try {
    const result = await notifier.send({ ...render(parsed.value, new Date()), replyTo: parsed.value.email });
    if (result.status === 'failed') {
      console.error(JSON.stringify({ scope: 'apply', event: 'apply.notify_failed', error: redactForLog(result.error) }));
      return NextResponse.json({ ok: false, message: 'We couldn’t send your application. Please try again in a moment.' }, { status: 502, headers: NO_STORE });
    }
  } catch (error) {
    console.error(JSON.stringify({ scope: 'apply', event: 'apply.notify_failed', error: redactForLog(error instanceof Error ? error.message : 'unknown') }));
    return NextResponse.json({ ok: false, message: 'We couldn’t send your application. Please try again in a moment.' }, { status: 502, headers: NO_STORE });
  }

  return NextResponse.json({ ok: true, message: 'Application received.' }, { headers: NO_STORE });
}
