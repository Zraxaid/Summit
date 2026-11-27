/**
 * Operator notification email for a lead that has ALREADY been durably saved.
 * Emails are never sent for unsaved submissions.
 */
import {
  COMMISSION_OPTIONS,
  COMMITMENT_OPTIONS,
  DEFAULT_RECRUITER,
  LICENSING_OPTIONS,
  labelForOption,
  labelForPath,
  type ValidLead,
} from "./schema";

export type LeadEmail = {
  subject: string;
  html: string;
  text: string;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function oneLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function buildLeadSubject(lead: ValidLead) {
  const name = oneLine(`${lead.firstName} ${lead.lastName}`);
  const recruiter = lead.recruiter !== DEFAULT_RECRUITER ? ` for ${lead.recruiter}` : "";
  return `New Summit lead${recruiter}: ${name || lead.email}`;
}

function buildRows(lead: ValidLead): Array<[string, string]> {
  const rows: Array<[string, string]> = [
    ["Name", `${lead.firstName} ${lead.lastName}`],
    ["Email", lead.email],
    ["Phone", lead.phone],
    ["State", lead.state],
    ["Age", String(lead.age)],
    ["Licensing", labelForOption(LICENSING_OPTIONS, lead.licensed)],
    ["Income preference", labelForOption(COMMISSION_OPTIONS, lead.commission)],
    ["Time commitment", labelForOption(COMMITMENT_OPTIONS, lead.commitment)],
    ["Referred by", lead.referredBy],
    ["Recruiter link", lead.recruiter],
  ];

  const path = labelForPath(lead.path);
  if (path) rows.push(["Selected path", path]);

  rows.push(["Why now", lead.motivation]);

  const utm = Object.entries(lead.utm)
    .filter(([, value]) => Boolean(value))
    .map(([key, value]) => `${key}=${value}`);
  if (utm.length > 0) rows.push(["UTM", utm.join(" | ")]);

  return rows;
}

export function renderLeadEmail(lead: ValidLead, leadId: string | null, now: Date): LeadEmail {
  const rows = buildRows(lead);
  const stamp = now.toISOString();
  const saved = leadId ? `Saved to database. Lead id ${leadId}` : "Saved to database.";

  const rowMarkup = rows
    .map(
      ([label, value]) =>
        `<tr>
          <td style="padding:12px 28px;border-bottom:1px solid rgba(255,255,255,0.06);color:#9ea5b8;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;width:180px;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:12px 28px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:15px;color:#f5f1e8;white-space:pre-wrap;">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html><html><body style="margin:0;padding:32px;background:#0a0b10;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#f5f1e8;">
    <div style="max-width:600px;margin:auto;background:#11131b;border:1px solid rgba(255,255,255,0.12);border-radius:18px;overflow:hidden;">
      <div style="padding:24px 28px;border-bottom:1px solid rgba(255,255,255,0.08);">
        <div style="font-size:11px;letter-spacing:0.4em;color:#21b6ff;font-weight:700;">SUMMIT</div>
        <h1 style="margin:8px 0 0;font-size:22px;line-height:1.2;">New application received</h1>
        <p style="margin:8px 0 0;color:#9ea5b8;font-size:13px;">${escapeHtml(stamp)}</p>
      </div>
      <table style="width:100%;border-collapse:collapse;">${rowMarkup}</table>
      <div style="padding:16px 28px;color:#9ea5b8;font-size:12px;background:rgba(255,255,255,0.02);">${escapeHtml(saved)}</div>
    </div>
  </body></html>`;

  const text = [
    "SUMMIT: NEW APPLICATION",
    stamp,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    saved,
  ].join("\n");

  return { subject: buildLeadSubject(lead), html, text };
}
