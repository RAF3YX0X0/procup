import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { Resend } from "resend";
import { site } from "@/content/site";

/**
 * Sends email from the society mailbox (CodeCraft.Society@jinnah.edu).
 *
 * Primary: SMTP login to the mailbox (Microsoft 365 / Outlook):
 *   SMTP_HOST=smtp.office365.com  SMTP_PORT=587  SMTP_USER=CodeCraft.Society@jinnah.edu  SMTP_PASS=…
 *   MAIL_FROM="ProCUP 2027 <CodeCraft.Society@jinnah.edu>"   (optional; defaults to SMTP_USER)
 * Backup: Resend (RESEND_API_KEY, RESEND_FROM) if SMTP isn't set up.
 */
export type Mail = {
  to: string | string[];
  cc?: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
  attachments?: { filename: string; content: Buffer; contentType?: string }[];
};

const smtpConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
export const mailConfigured = () => smtpConfigured() || Boolean(process.env.RESEND_API_KEY);

let transport: Transporter | null = null;
function smtp() {
  const port = Number(process.env.SMTP_PORT || 587);
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465, // 587 uses STARTTLS
    requireTLS: port !== 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });
  return transport;
}

const fromAddress = () => process.env.MAIL_FROM || (process.env.SMTP_USER ? `ProCUP 2027 <${process.env.SMTP_USER}>` : `ProCUP 2027 <${site.email}>`);

export async function sendMail(m: Mail): Promise<void> {
  if (smtpConfigured()) {
    await smtp().sendMail({
      from: fromAddress(),
      to: m.to,
      cc: m.cc?.length ? m.cc : undefined,
      replyTo: m.replyTo,
      subject: m.subject,
      text: m.text,
      html: m.html,
      attachments: m.attachments,
    });
    return;
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("Email is not configured");
  const { error } = await new Resend(key).emails.send({
    from: process.env.RESEND_FROM || "ProCUP 2027 <onboarding@resend.dev>",
    to: Array.isArray(m.to) ? m.to : [m.to],
    cc: m.cc?.length ? m.cc : undefined,
    replyTo: m.replyTo,
    subject: m.subject,
    text: m.text,
    html: m.html,
    attachments: m.attachments?.map((a) => ({ filename: a.filename, content: a.content })),
  });
  if (error) throw new Error(error.message);
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Simple label/value table email body. */
export function tableHtml(title: string, rows: [string, string][], intro = "", footer = "Sent from the ProCUP 2027 website.") {
  return `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#15110E;max-width:620px">
<h2 style="margin:0 0 12px;color:#FF6B1A">${esc(title)}</h2>${intro}
<table cellpadding="6" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="vertical-align:top;color:#666;white-space:nowrap">${esc(k)}</td><td style="white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join("")}</table>
<p style="color:#999;font-size:12px;margin-top:20px">${esc(footer)}</p></div>`;
}
