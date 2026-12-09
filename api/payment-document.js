import { createClient } from '@supabase/supabase-js';
import { renderPaymentDocument } from '../src/lib/paymentDocument.js';
import { requestOrigin } from './_lib/origin.js';
import { supabaseUrl, supabaseAnonKey } from './_lib/supabaseConfig.js';

// Renders one invoice or receipt as a standalone HTML page.
//
// Exists so the iOS app doesn't need its own copy of the document layout.
// A second renderer is a second thing to keep in sync, and the failure mode
// — a receipt that looks different depending on which app produced it — is
// exactly the kind of discrepancy a document is supposed to rule out. iOS
// loads this in a web view and prints from it; the web app renders the same
// module locally.
//
// Authorization is deliberately RLS and nothing else: the request is made
// with the caller's own access token, so the two policies from migration 024
// ("the guest it belongs to" / "the organizer who issued it") decide, and
// there is no second copy of that rule here to drift from them.

function getText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }

  // Public config shared with the web app and the other API functions; the
  // anon key only ever acts as `anon` or `authenticated` under RLS.
  if (!supabaseUrl || !supabaseAnonKey) {
    return res.status(503).json({ error: 'SUPABASE_NOT_CONFIGURED' });
  }

  // Header only: iOS sets the caller's access token on the web view's own
  // initial request. Never accept it from the query string, where it would
  // outlive the session in history, logs or a shared link.
  const token = getText((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  if (!token) return res.status(401).json({ error: 'AUTH_REQUIRED' });

  const id = getText(req.query?.id);
  if (!UUID_PATTERN.test(id)) return res.status(400).json({ error: 'VALID_DOCUMENT_REQUIRED' });

  const lang = getText(req.query?.lang) === 'en' ? 'en' : 'vi';

  const client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  try {
    const { data: doc, error } = await client
      .from('payment_documents')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    // Indistinguishable from "exists but isn't yours" on purpose — a 403
    // here would confirm the id of somebody else's receipt.
    if (!doc) return res.status(404).json({ error: 'DOCUMENT_NOT_FOUND' });

    const origin = requestOrigin(req);
    const html = renderPaymentDocument(doc, { lang, origin });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // Keep the document id out of any referrer this page could send.
    res.setHeader('Referrer-Policy', 'no-referrer');
    // It carries someone's name, address and tax code — never let a shared
    // cache hold on to it.
    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).send(html);
  } catch (e) {
    console.warn('payment-document failed:', e);
    return res.status(500).json({ error: 'DOCUMENT_RENDER_FAILED' });
  }
}
