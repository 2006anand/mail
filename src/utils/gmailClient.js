const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
const GMAIL_API_BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';
const GMAIL_READONLY_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';
const GMAIL_SESSION_KEY = 'mailtask_gmail_session_v1';

let gisLoadPromise = null;

export function createEmptyGmailSession() {
  return {
    accessToken: '',
    emailAddress: '',
    expiresAt: 0,
    messages: [],
    nextPageToken: null,
  };
}

export function loadGmailSession() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createEmptyGmailSession();
  }
  try {
    const raw = window.localStorage.getItem(GMAIL_SESSION_KEY);
    if (!raw) return createEmptyGmailSession();
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.accessToken !== 'string' ||
      !parsed.accessToken ||
      typeof parsed.expiresAt !== 'number' ||
      parsed.expiresAt <= Date.now() + 30000
    ) {
      window.localStorage.removeItem(GMAIL_SESSION_KEY);
      return createEmptyGmailSession();
    }
    return {
      ...createEmptyGmailSession(),
      accessToken: parsed.accessToken,
      emailAddress: typeof parsed.emailAddress === 'string' ? parsed.emailAddress : '',
      expiresAt: parsed.expiresAt,
    };
  } catch {
    return createEmptyGmailSession();
  }
}

export function saveGmailSession({ accessToken, emailAddress, expiresAt }) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    if (!accessToken) {
      window.localStorage.removeItem(GMAIL_SESSION_KEY);
      return;
    }
    window.localStorage.setItem(
      GMAIL_SESSION_KEY,
      JSON.stringify({
        accessToken,
        emailAddress: emailAddress || '',
        expiresAt: expiresAt || Date.now() + 3500 * 1000,
      })
    );
  } catch {
    // Ignore storage quota issues
  }
}

export function clearGmailSession() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(GMAIL_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In requires a browser environment.'));
  }
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (gisLoadPromise) {
    return gisLoadPromise;
  }

  gisLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SCRIPT_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => {
        gisLoadPromise = null;
        reject(new Error('Failed to load Google Sign-In script. Check your internet connection.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisLoadPromise = null;
      reject(new Error('Failed to load Google Sign-In script. Check your internet connection.'));
    };
    document.head.appendChild(script);
  });

  return gisLoadPromise;
}

export function isValidGoogleClientId(clientId) {
  if (!clientId || typeof clientId !== 'string') return false;
  const trimmed = clientId.trim();
  return trimmed.length > 15 && trimmed.endsWith('.apps.googleusercontent.com');
}

export async function requestGmailAccessToken({
  clientId,
  loginHint = '',
  silent = false,
}) {
  const trimmedId = (clientId || '').trim();
  if (!trimmedId) {
    throw new Error('Please enter your Google OAuth Client ID first.');
  }

  await loadGoogleIdentityScript();
  if (!window.google?.accounts?.oauth2) {
    throw new Error('Google Identity Services failed to initialize.');
  }

  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: trimmedId,
      scope: GMAIL_READONLY_SCOPE,
      hint: loginHint.trim() || undefined,
      callback: (response) => {
        if (response.error) {
          reject(
            new Error(
              response.error_description ||
                `Google Sign-In failed (${response.error}).`
            )
          );
          return;
        }
        if (!response.access_token) {
          reject(new Error('No access token returned by Google.'));
          return;
        }
        const expiresIn = Number(response.expires_in) || 3600;
        resolve({
          accessToken: response.access_token,
          expiresIn,
          expiresAt: Date.now() + expiresIn * 1000,
        });
      },
      error_callback: (err) => {
        reject(
          new Error(
            err?.message ||
              'Google Sign-In popup was closed or blocked by the browser.'
          )
        );
      },
    });

    const promptMode = silent ? 'none' : loginHint.trim() ? '' : 'select_account';
    client.requestAccessToken({ prompt: promptMode });
  });
}

export function revokeGmailAccessToken(accessToken) {
  if (!accessToken || typeof window === 'undefined') return;
  try {
    window.google?.accounts?.oauth2?.revoke?.(accessToken, () => {});
  } catch {
    // Ignore revoke errors
  }
}

export function decodeBase64Url(base64Url) {
  if (!base64Url || typeof base64Url !== 'string') return '';
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);

  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return '';
  }
}

// Convert HTML email content to plain text without rendering or executing markup.
export function htmlToPlainText(html) {
  if (!html || typeof html !== 'string') return '';

  const withoutBlocks = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<head[\s\S]*?<\/head>/gi, ' ')
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/\s*(?:p|div|li|tr|h[1-6]|blockquote)\s*>/gi, '\n')
    .replace(/<\s*li[^>]*>/gi, '- ');

  // Keep spaces clean around inline tags before punctuation
  const withoutInline = withoutBlocks.replace(
    /<\/?(?:strong|b|em|i|u|s|span|a|font|small|sub|sup|code)\b[^>]*>/gi,
    ''
  );

  return withoutInline
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function extractBodyFromGmailPayload(payload) {
  if (!payload || typeof payload !== 'object') return '';

  const plainParts = [];
  const htmlParts = [];

  function walk(part) {
    if (!part) return;
    const mime = (part.mimeType || '').toLowerCase();

    if (part.body?.data) {
      const decoded = decodeBase64Url(part.body.data);
      if (mime === 'text/plain' || (!mime && !part.parts)) {
        plainParts.push(decoded);
      } else if (mime === 'text/html') {
        htmlParts.push(decoded);
      }
    }

    if (Array.isArray(part.parts)) {
      part.parts.forEach(walk);
    }
  }

  walk(payload);

  const plainText = plainParts.join('\n\n').trim();
  const htmlText = htmlParts.length > 0 ? htmlToPlainText(htmlParts.join('\n\n')) : '';

  // Some newsletters put a tiny "View in browser" stub in text/plain and the real body in text/html
  if (plainText.length >= 30) return plainText;
  if (htmlText.length > plainText.length) return htmlText;
  return plainText || htmlText;
}

function getHeaderValue(headers, name) {
  if (!Array.isArray(headers)) return '';
  const target = name.toLowerCase();
  const found = headers.find((h) => (h.name || '').toLowerCase() === target);
  return found?.value || '';
}

export function parseGmailMessage(msg) {
  if (!msg || typeof msg !== 'object') return null;
  const headers = msg.payload?.headers || [];

  return {
    id: msg.id,
    threadId: msg.threadId,
    subject: getHeaderValue(headers, 'Subject') || '(No Subject)',
    sender: getHeaderValue(headers, 'From') || 'Unknown Sender',
    date: getHeaderValue(headers, 'Date'),
    internalDate: msg.internalDate ? Number(msg.internalDate) : null,
    snippet: msg.snippet || '',
    body: extractBodyFromGmailPayload(msg.payload) || msg.snippet || '',
    isUnread: Array.isArray(msg.labelIds) && msg.labelIds.includes('UNREAD'),
  };
}

async function gmailFetchJson(path, accessToken) {
  const res = await fetch(`${GMAIL_API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 401) {
    const err = new Error('Gmail session expired. Please reconnect your Gmail account.');
    err.code = 401;
    throw err;
  }

  if (!res.ok) {
    let detail = '';
    try {
      const json = await res.json();
      detail = json?.error?.message || '';
    } catch {
      detail = '';
    }
    if (res.status === 403 && detail.toLowerCase().includes('gmail api')) {
      throw new Error(
        'Gmail API is not enabled in your Google Cloud project yet. Enable "Gmail API" under APIs & Services → Library and retry.'
      );
    }
    throw new Error(detail || `Gmail API request failed (${res.status}).`);
  }

  return res.json();
}

export async function fetchGmailProfile(accessToken) {
  const data = await gmailFetchJson('/profile', accessToken);
  return { emailAddress: data.emailAddress || '' };
}

export async function fetchRecentGmailMessages(
  accessToken,
  { query = '', maxResults = 20, pageToken = '' } = {}
) {
  const params = new URLSearchParams({ maxResults: String(maxResults) });
  if (query && query.trim()) params.set('q', query.trim());
  if (pageToken) params.set('pageToken', pageToken);

  const listData = await gmailFetchJson(`/messages?${params.toString()}`, accessToken);
  const refs = listData.messages || [];
  if (refs.length === 0) {
    return {
      messages: [],
      nextPageToken: listData.nextPageToken || null,
    };
  }

  // Batch in groups of 6 to stay well under Gmail's per-second burst limits
  const CHUNK_SIZE = 6;
  const fullMessages = [];
  for (let i = 0; i < refs.length; i += CHUNK_SIZE) {
    const chunk = refs.slice(i, i + CHUNK_SIZE);
    const chunkResults = await Promise.all(
      chunk.map((ref) =>
        gmailFetchJson(`/messages/${encodeURIComponent(ref.id)}?format=full`, accessToken)
          .then(parseGmailMessage)
          .catch(() => null)
      )
    );
    fullMessages.push(...chunkResults.filter(Boolean));
  }

  return {
    messages: fullMessages,
    nextPageToken: listData.nextPageToken || null,
  };
}
