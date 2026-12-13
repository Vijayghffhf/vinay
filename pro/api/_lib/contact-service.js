const RECIPIENT_EMAIL = process.env.CONTACT_TO_EMAIL || 'vinaygarg2004@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sendViaResend({ name, email, message }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL || 'Vinay Portfolio <onboarding@resend.dev>',
      to: [RECIPIENT_EMAIL],
      reply_to: email,
      subject: `Portfolio Message from ${name}`,
      text: [
        `New portfolio message for Vinay Garg (${RECIPIENT_EMAIL})`,
        `From: ${name} <${email}>`,
        `LinkedIn: https://www.linkedin.com/in/vinay-garg-/`,
        `Instagram: https://www.instagram.com/vgvines_/?__pwa=1`,
        '',
        message
      ].join('\n')
    })
  });
  return res.ok;
}

async function sendViaWeb3Forms({ name, email, message }) {
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      access_key: process.env.WEB3FORMS_ACCESS_KEY,
      name,
      email,
      replyto: email,
      subject: `Portfolio Message from ${name}`,
      message: `${message}\n\n---\nDelivered via Vinay Portfolio (${RECIPIENT_EMAIL} | LinkedIn: in/vinay-garg- | IG: @vgvines_)`
    })
  });
  const data = await res.json().catch(() => ({}));
  return res.ok && Boolean(data.success);
}

/**
 * Shared contact submission validator and relay dispatcher for serverless adapters.
 * Reads provider credentials strictly from environment variables.
 */
async function handleContactSubmission(method, rawBody) {
  if (method === 'OPTIONS') {
    return { status: 204, body: null };
  }
  if (method !== 'POST') {
    return { status: 405, body: { ok: false, error: 'Method not allowed' } };
  }

  let body = rawBody;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body || '{}');
    } catch {
      return { status: 400, body: { ok: false, error: 'Invalid JSON payload' } };
    }
  }

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (!name || name.length > 120) {
    return { status: 400, body: { ok: false, error: 'Valid name is required.' } };
  }
  if (!EMAIL_REGEX.test(email) || email.length > 200) {
    return { status: 400, body: { ok: false, error: 'Valid email is required.' } };
  }
  if (!message || message.length > 5000) {
    return { status: 400, body: { ok: false, error: 'Message is required (max 5000 chars).' } };
  }

  if (process.env.RESEND_API_KEY) {
    const ok = await sendViaResend({ name, email, message });
    if (ok) return { status: 200, body: { ok: true, provider: 'resend' } };
    return { status: 502, body: { ok: false, error: 'Resend delivery failed.' } };
  }

  if (process.env.WEB3FORMS_ACCESS_KEY) {
    const ok = await sendViaWeb3Forms({ name, email, message });
    if (ok) return { status: 200, body: { ok: true, provider: 'web3forms' } };
    return { status: 502, body: { ok: false, error: 'Web3Forms delivery failed.' } };
  }

  return {
    status: 501,
    body: {
      ok: false,
      fallback: true,
      error: 'Configure RESEND_API_KEY or WEB3FORMS_ACCESS_KEY in environment variables.'
    }
  };
}

module.exports = { handleContactSubmission };
