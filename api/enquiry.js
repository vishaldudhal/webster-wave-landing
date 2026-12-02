const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const clean = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
const escapeHtml = (value) => value.replace(/[&<>'"]/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;",
}[character]));

function getIp(request) {
  return (request.headers["x-forwarded-for"] || request.socket?.remoteAddress || "unknown").split(",")[0].trim();
}

function rateLimited(ip) {
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  attempts.set(ip, recent);
  return recent.length > MAX_ATTEMPTS;
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }

  if (rateLimited(getIp(request))) return response.status(429).json({ error: "Too many enquiries. Please try again later." });

  const name = clean(request.body?.name, 100);
  const email = clean(request.body?.email, 160).toLowerCase();
  const company = clean(request.body?.company, 140);
  const message = clean(request.body?.message, 2000);
  const website = clean(request.body?.website, 200);
  const startedAt = Number(request.body?.startedAt);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (website) return response.status(200).json({ ok: true });
  if (!name || !validEmail || !company || message.length < 10) return response.status(400).json({ error: "Please complete every field with valid details." });
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 1800) return response.status(400).json({ error: "Please take a moment to review your enquiry and try again." });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL || "info@webster.co.in";
  const from = process.env.ENQUIRY_FROM_EMAIL;
  if (!apiKey || !from) return response.status(503).json({ error: "Enquiries are temporarily unavailable." });

  const resend = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email,
      subject: `WAVE enquiry from ${company}`,
      text: `Name: ${name}\nWork email: ${email}\nCompany: ${company}\n\n${message}`,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#163c39"><h2>New WAVE enquiry</h2><p><strong>Name:</strong> ${escapeHtml(name)}<br><strong>Work email:</strong> ${escapeHtml(email)}<br><strong>Company:</strong> ${escapeHtml(company)}</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p></div>`,
    }),
  });

  if (!resend.ok) {
    console.error("WAVE enquiry delivery failed", resend.status);
    return response.status(502).json({ error: "We couldn’t send your enquiry right now." });
  }
  return response.status(200).json({ ok: true });
}
