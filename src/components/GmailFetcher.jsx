import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  RefreshCw,
  LogOut,
  Search,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
  FileText,
  Layers,
} from 'lucide-react';
import {
  createEmptyGmailSession,
  isValidGoogleClientId,
  requestGmailAccessToken,
  revokeGmailAccessToken,
  fetchGmailProfile,
  fetchRecentGmailMessages,
} from '../utils/gmailClient.js';

const PRESET_QUERIES = [
  { id: 'inbox', label: 'Recent Inbox', query: 'in:inbox' },
  { id: 'unread', label: 'Unread', query: 'is:unread' },
  {
    id: 'academics',
    label: 'Assignments & Exams',
    query: '(assignment OR exam OR quiz OR project OR submission)',
  },
  {
    id: 'career',
    label: 'Internships & Placements',
    query: '(internship OR placement OR interview OR resume OR recruitment)',
  },
  {
    id: 'events',
    label: 'Workshops & Events',
    query: '(workshop OR hackathon OR seminar OR webinar OR register)',
  },
];

function formatEmailDate(internalDate, fallbackDate) {
  if (internalDate) {
    const dt = new Date(internalDate);
    if (!Number.isNaN(dt.getTime())) {
      return dt.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  }
  return fallbackDate || '';
}

function formatSenderShort(fromStr) {
  if (!fromStr) return 'Unknown Sender';
  const match = /^"?([^"<]+)"?\s*<.+>$/.exec(fromStr.trim());
  if (match && match[1]) return match[1].trim();
  return fromStr.replace(/[<>]/g, '').trim();
}

export function GmailFetcher({
  settings,
  gmailSession,
  onUpdateSettings,
  onSetGmailSession,
  onExtractFromGmailMessage,
  onExtractFromMultipleGmailMessages,
  onOpenInPasteEditor,
  onNotify,
}) {
  const envClientId = (import.meta.env?.VITE_GOOGLE_CLIENT_ID || '').trim();
  const [gmailInput, setGmailInput] = useState(settings.gmailAddress || '');
  const [clientIdInput, setClientIdInput] = useState(
    settings.googleClientId || envClientId || ''
  );
  const [showGuide, setShowGuide] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('in:inbox');
  const [activePreset, setActivePreset] = useState('inbox');
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [checkedIds, setCheckedIds] = useState([]);
  const [showPreviewBody, setShowPreviewBody] = useState(false);
  const autoFetchedRef = useRef(false);

  const effectiveClientId = (envClientId || clientIdInput || '').trim();
  const isConnected = Boolean(gmailSession?.accessToken);
  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';

  const messages = gmailSession.messages || [];
  const selectedMessage = messages.find((m) => m.id === selectedMessageId) || null;

  const loadMessages = async (token, queryToUse = searchQuery, pageToken = '') => {
    const appending = Boolean(pageToken);
    if (appending) {
      setIsLoadingMore(true);
    } else {
      setIsFetching(true);
      setCheckedIds([]);
    }
    setError('');

    try {
      const page = await fetchRecentGmailMessages(token, {
        query: queryToUse,
        maxResults: 20,
        pageToken,
      });

      onSetGmailSession((prev) => {
        const existing = appending ? prev.messages || [] : [];
        const existingIds = new Set(existing.map((m) => m.id));
        const merged = [
          ...existing,
          ...page.messages.filter((m) => !existingIds.has(m.id)),
        ];
        return {
          ...prev,
          messages: merged,
          nextPageToken: page.nextPageToken,
        };
      });
    } catch (err) {
      if (err.code === 401) {
        onSetGmailSession(createEmptyGmailSession());
      }
      setError(err.message || 'Failed to fetch emails from Gmail.');
    } finally {
      setIsFetching(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    if (
      isConnected &&
      (!gmailSession.messages || gmailSession.messages.length === 0) &&
      !autoFetchedRef.current
    ) {
      autoFetchedRef.current = true;
      loadMessages(gmailSession.accessToken, searchQuery);
    }
    if (!isConnected) {
      autoFetchedRef.current = false;
    }
  }, [isConnected, gmailSession?.accessToken]);

  const handleConnect = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = gmailInput.trim();
    const trimmedClientId = effectiveClientId;

    if (!trimmedClientId) {
      setError(
        'Please enter a Google OAuth Client ID so the browser can securely sign into Gmail.'
      );
      setShowGuide(true);
      return;
    }

    if (!isValidGoogleClientId(trimmedClientId)) {
      setError(
        'The Client ID should end with ".apps.googleusercontent.com". Please double-check your Google Cloud OAuth Web Client ID.'
      );
      return;
    }

    onUpdateSettings({
      gmailAddress: trimmedEmail,
      googleClientId: trimmedClientId,
    });

    setIsConnecting(true);
    try {
      const { accessToken, expiresAt } = await requestGmailAccessToken({
        clientId: trimmedClientId,
        loginHint: trimmedEmail,
      });

      const profile = await fetchGmailProfile(accessToken);
      const connectedEmail = profile.emailAddress || trimmedEmail;

      if (connectedEmail) {
        onUpdateSettings({ gmailAddress: connectedEmail });
        setGmailInput(connectedEmail);
      }

      onSetGmailSession({
        accessToken,
        emailAddress: connectedEmail,
        expiresAt,
        messages: [],
        nextPageToken: null,
      });

      onNotify(`Connected to ${connectedEmail || 'Gmail'}`);
      await loadMessages(accessToken, searchQuery);
    } catch (err) {
      setError(err.message || 'Could not sign in with Google.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    revokeGmailAccessToken(gmailSession?.accessToken);
    onSetGmailSession(createEmptyGmailSession());
    setSelectedMessageId(null);
    setCheckedIds([]);
    setShowPreviewBody(false);
    setError('');
    onNotify('Disconnected from Gmail');
  };

  const handlePresetClick = (preset) => {
    setActivePreset(preset.id);
    setSearchQuery(preset.query);
    if (gmailSession?.accessToken) {
      loadMessages(gmailSession.accessToken, preset.query);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActivePreset('custom');
    if (gmailSession?.accessToken) {
      loadMessages(gmailSession.accessToken, searchQuery);
    }
  };

  const handleSelectMessage = (msg) => {
    setSelectedMessageId(msg.id);
    onExtractFromGmailMessage(msg);
  };

  const toggleChecked = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (checkedIds.length === messages.length) {
      setCheckedIds([]);
    } else {
      setCheckedIds(messages.map((m) => m.id));
    }
  };

  const handleScanBatch = () => {
    const targets =
      checkedIds.length > 0
        ? messages.filter((m) => checkedIds.includes(m.id))
        : messages;
    if (targets.length === 0) return;
    setSelectedMessageId(null);
    onExtractFromMultipleGmailMessages(targets);
  };

  if (!isConnected) {
    return (
      <div className="converter-composer">
        {error && (
          <div className="alert-banner alert-danger" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleConnect}>
          <div className={envClientId ? '' : 'composer-meta-grid'}>
            <div className="field-group">
              <label className="field-label" htmlFor="gmail-address-input">
                Your Gmail Address
              </label>
              <input
                id="gmail-address-input"
                type="email"
                className="input"
                placeholder="you@gmail.com"
                value={gmailInput}
                onChange={(e) => {
                  setGmailInput(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>

            {!envClientId && (
              <div className="field-group">
                <label className="field-label" htmlFor="google-client-id-input">
                  Google OAuth Client ID
                </label>
                <input
                  id="google-client-id-input"
                  type="text"
                  className="input"
                  placeholder="1234567890-abc.apps.googleusercontent.com"
                  value={clientIdInput}
                  onChange={(e) => {
                    setClientIdInput(e.target.value);
                    if (error) setError('');
                  }}
                />
              </div>
            )}
          </div>

          <div className="composer-toolbar" style={{ marginTop: 14 }}>
            {!envClientId ? (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowGuide((prev) => !prev)}
              >
                {showGuide ? (
                  <ChevronDown size={15} />
                ) : (
                  <ChevronRight size={15} />
                )}
                <span>How to get a free Google OAuth Client ID</span>
              </button>
            ) : (
              <span style={{ fontSize: 12.5, color: 'var(--text-tertiary)' }}>
                Sign in once on this device to fetch your inbox automatically.
              </span>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isConnecting}
            >
              {isConnecting ? (
                <>
                  <Loader2 size={15} className="spin-icon" />
                  <span>Connecting to Gmail…</span>
                </>
              ) : (
                <>
                  <Mail size={15} strokeWidth={1.75} />
                  <span>{envClientId ? 'Continue with Google' : 'Connect & Fetch Gmail'}</span>
                </>
              )}
            </button>
          </div>
        </form>

        {showGuide && (
          <div className="setup-guide">
            <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 8 }}>
              Quick 2-minute Google Cloud setup (free, no backend needed)
            </div>
            <ol className="setup-guide-list">
              <li>
                Open Google Cloud Console, create or pick a project, and enable the{' '}
                <strong>Gmail API</strong>.
              </li>
              <li>
                Go to <strong>Google Auth Platform / OAuth consent screen</strong>{' '}
                (External), and add your Gmail address under <strong>Test users</strong>.
              </li>
              <li>
                Under <strong>Clients / Credentials</strong>, create an{' '}
                <strong>OAuth client ID</strong> of type <strong>Web application</strong>.
              </li>
              <li>
                Under <strong>Authorized JavaScript origins</strong>, add{' '}
                <code>{currentOrigin}</code> (and your deployed Vercel URL if deploying).
              </li>
              <li>
                Copy the generated Client ID ending in{' '}
                <code>.apps.googleusercontent.com</code> and paste it above (or in{' '}
                <code>.env</code> as <code>VITE_GOOGLE_CLIENT_ID</code>).
              </li>
            </ol>
          </div>
        )}

        <div className="privacy-banner">
          <ShieldCheck size={14} strokeWidth={1.75} style={{ flexShrink: 0 }} />
          <span>
            Uses read-only Google OAuth directly in your browser. Task extraction runs 100% locally with zero AI/LLM APIs.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="converter-composer">
      {error && (
        <div className="alert-banner alert-danger" role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Connected account bar */}
      <div className="gmail-status-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="status-dot-green" aria-hidden="true" />
          <span style={{ fontSize: 13.5, fontWeight: 500 }}>
            Connected as{' '}
            <strong>{gmailSession.emailAddress || settings.gmailAddress || 'Gmail'}</strong>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => loadMessages(gmailSession.accessToken, searchQuery)}
            disabled={isFetching}
          >
            <RefreshCw
              size={13.5}
              className={isFetching ? 'spin-icon' : ''}
            />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleDisconnect}
          >
            <LogOut size={13.5} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Gmail Search & Presets */}
      <form
        onSubmit={handleSearchSubmit}
        style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}
      >
        <div className="search-box" style={{ flex: 1 }}>
          <Search size={15} className="search-box-icon" />
          <input
            type="text"
            className="input"
            placeholder="Gmail search query (e.g., assignment, internship, from:placement)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search Gmail inbox"
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isFetching}
        >
          {isFetching ? 'Fetching…' : 'Fetch Emails'}
        </button>
      </form>

      <div className="preset-chips">
        {PRESET_QUERIES.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`preset-chip ${activePreset === preset.id ? 'active' : ''}`}
            onClick={() => handlePresetClick(preset)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Batch Toolbar */}
      {messages.length > 0 && (
        <div className="gmail-batch-bar">
          <label className="gmail-select-all">
            <input
              type="checkbox"
              checked={checkedIds.length > 0 && checkedIds.length === messages.length}
              onChange={toggleSelectAll}
            />
            <span>
              {checkedIds.length > 0
                ? `${checkedIds.length} of ${messages.length} selected`
                : `Showing ${messages.length} ${messages.length === 1 ? 'email' : 'emails'}`}
            </span>
          </label>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleScanBatch}
          >
            <Layers size={13.5} />
            <span>
              {checkedIds.length > 0
                ? `Scan Selected (${checkedIds.length})`
                : `Scan All (${messages.length})`}
            </span>
          </button>
        </div>
      )}

      {/* Message List */}
      {isFetching && messages.length === 0 ? (
        <div style={{ padding: '36px 16px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <Loader2 size={20} className="spin-icon" style={{ marginBottom: 8 }} />
          <div style={{ fontSize: 13.5 }}>Fetching emails from Gmail…</div>
        </div>
      ) : messages.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 16 }}>
          <div className="empty-title">No emails matched this query</div>
          <p className="empty-desc" style={{ marginBottom: 0 }}>
            Try another Gmail search query or select &ldquo;Recent Inbox&rdquo; above.
          </p>
        </div>
      ) : (
        <>
          <div className="gmail-list" role="list" aria-label="Fetched Gmail Messages">
            {messages.map((msg) => {
              const isSelected = selectedMessageId === msg.id;
              const isChecked = checkedIds.includes(msg.id);
              return (
                <div
                  key={msg.id}
                  role="listitem"
                  className={`gmail-row ${isSelected ? 'selected' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleChecked(msg.id)}
                    aria-label={`Select "${msg.subject}"`}
                    style={{ flexShrink: 0, cursor: 'pointer' }}
                  />

                  <button
                    type="button"
                    className="gmail-row-main"
                    onClick={() => handleSelectMessage(msg)}
                  >
                    <div className="gmail-row-top">
                      <span className="gmail-sender">
                        {msg.isUnread && <span className="unread-dot" title="Unread" />}
                        {formatSenderShort(msg.sender)}
                      </span>
                      <span className="gmail-date tabular-nums">
                        {formatEmailDate(msg.internalDate, msg.date)}
                      </span>
                    </div>
                    <div className="gmail-subject">{msg.subject}</div>
                    <div className="gmail-snippet">{msg.snippet}</div>
                  </button>

                  <div className="gmail-row-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleSelectMessage(msg)}
                      title="Extract tasks locally from this email"
                    >
                      <Sparkles size={13} />
                      <span>Extract</span>
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onOpenInPasteEditor(msg)}
                      title="Open text in Paste Editor"
                      aria-label={`Open "${msg.subject}" in Paste Editor`}
                    >
                      <FileText size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {gmailSession.nextPageToken && (
            <div style={{ marginTop: 12, textAlign: 'center' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  loadMessages(
                    gmailSession.accessToken,
                    searchQuery,
                    gmailSession.nextPageToken
                  )
                }
                disabled={isLoadingMore}
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 size={13.5} className="spin-icon" />
                    <span>Loading more…</span>
                  </>
                ) : (
                  <span>Load More Emails</span>
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* Selected Email Plain-Text Inspector */}
      {selectedMessage && (
        <div className="gmail-preview-box">
          <div className="gmail-preview-header">
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                {selectedMessage.subject}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                From: {selectedMessage.sender}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowPreviewBody((prev) => !prev)}
            >
              {showPreviewBody ? 'Hide Email Text' : 'View Email Text'}
            </button>
          </div>
          {showPreviewBody && (
            <pre className="gmail-preview-body">{selectedMessage.body}</pre>
          )}
        </div>
      )}

      <div className="privacy-banner">
        <ShieldCheck size={14} strokeWidth={1.75} style={{ flexShrink: 0 }} />
        <span>
          Emails are fetched directly from Gmail to your browser. All task extraction runs locally with zero external AI/LLM APIs.
        </span>
      </div>
    </div>
  );
}
