import crypto from 'node:crypto';
import type { Request, Response } from 'express';

function sanitizeHeaderText(val: string, maxLen = 200): string {
  return val.replace(/[\r\n\t\x00-\x1f\x7f]/g, ' ').trim().slice(0, maxLen);
}

export default async function handler(req: Request, res: Response) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
  if (honeypot.length > 0) {
    return res.status(400).json({ error: 'Submission rejected by spam protection.' });
  }

  const name = typeof body.name === 'string' ? sanitizeHeaderText(body.name, 120) : '';
  const email = typeof body.email === 'string' ? sanitizeHeaderText(body.email, 160) : '';
  const subject = typeof body.subject === 'string' ? sanitizeHeaderText(body.subject, 120) : 'General Inquiry';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 120) {
    return res.status(400).json({ error: 'Please provide a valid name (2–120 characters).' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email) || email.length > 160) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  if (message.length < 10 || message.length > 3000) {
    return res.status(400).json({ error: 'Please provide message details (10–3000 characters).' });
  }

  const relayEndpoint = process.env.FORMSPREE_ENDPOINT?.trim() || '';
  if (!relayEndpoint) {
    return res.status(503).json({
      error: 'Contact relay is not configured. Set FORMSPREE_ENDPOINT in server environment variables.'
    });
  }

  try {
    const parsedRelay = new URL(relayEndpoint);
    if (parsedRelay.protocol !== 'https:') {
      throw new Error('Relay endpoint must use HTTPS');
    }

    const relayRes = await fetch(parsedRelay.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        name,
        email,
        _replyto: email,
        subject,
        _subject: `[Portfolio] ${subject} — ${name}`,
        message
      })
    });

    if (!relayRes.ok) {
      return res.status(502).json({ error: 'Unable to deliver message right now. Please email directly.' });
    }
  } catch {
    return res.status(502).json({ error: 'Unable to deliver message right now. Please email directly.' });
  }

  const referenceId = `SEC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  return res.status(200).json({
    ok: true,
    referenceId,
    timestamp: new Date().toISOString()
  });
}
