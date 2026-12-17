import fs from "node:fs";
import path from "node:path";
import nodemailer, { type Transporter } from "nodemailer";

/*
 * Sends email through the first configured option:
 *   1. Resend (RESEND_API_KEY)        – simplest, just an API key
 *   2. Any SMTP server (SMTP_HOST…)   – Gmail, Zoho, your host's mail, etc.
 *   3. Nothing configured             – the email is saved to data/outbox/ so
 *                                        you can open it in a browser while developing.
 */

export interface Email {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

const from = () => process.env.EMAIL_FROM || "Nature Studio <orders@example.com>";

let smtp: Transporter | null = null;
function smtpTransport(): Transporter {
  if (!smtp) {
    const port = Number(process.env.SMTP_PORT || 587);
    smtp = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return smtp;
}

export function emailMode(): "resend" | "smtp" | "outbox" {
  if (process.env.RESEND_API_KEY) return "resend";
  if (process.env.SMTP_HOST) return "smtp";
  return "outbox";
}

export async function sendEmail(email: Email): Promise<void> {
  const mode = emailMode();

  if (mode === "resend") {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: from(), to: [email.to], subject: email.subject, html: email.html, text: email.text,
        reply_to: email.replyTo,
      }),
    });
    if (!res.ok) throw new Error(`Resend failed: ${res.status} ${await res.text()}`);
    return;
  }

  if (mode === "smtp") {
    await smtpTransport().sendMail({ from: from(), to: email.to, subject: email.subject, html: email.html, text: email.text, replyTo: email.replyTo });
    return;
  }

  // On Vercel the disk is read-only: just log that an email would have gone out.
  if (process.env.VERCEL) {
    console.log(`[email] No email provider configured. Would send "${email.subject}" to ${email.to}`);
    return;
  }
  const dir = path.join(process.cwd(), "data", "outbox");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const slug = email.subject.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50);
  const file = path.join(dir, `${stamp}_${slug}.html`);
  const header = `<!-- To: ${email.to}\n     Subject: ${email.subject} -->\n`;
  fs.writeFileSync(file, header + email.html, "utf8");
  console.log(`[email] No email provider configured. Saved "${email.subject}" for ${email.to} to ${file}`);
}
