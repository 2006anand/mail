import React, { useState, useMemo, useRef } from 'react';
import {
  Search,
  Sparkles,
  FileText,
  Layers,
  Upload,
  ShieldCheck,
  Inbox,
  RefreshCw,
} from 'lucide-react';
import { parseEmlFile } from '../utils/emlParser.js';

const FILTER_CHIPS = [
  { id: 'all', label: 'All Emails' },
  { id: 'unread', label: 'Unread' },
  { id: 'Academics', label: 'Academics' },
  { id: 'Internships', label: 'Internships' },
  { id: 'Placements', label: 'Placements' },
  { id: 'Events', label: 'Events' },
  { id: 'Clubs', label: 'Clubs' },
  { id: 'Others', label: 'Others' },
];

export function LocalInbox({
  emails,
  onAddImportedEmail,
  onRefreshInbox,
  onExtractFromEmail,
  onExtractFromMultipleEmails,
  onOpenInPasteEditor,
  onNotify,
}) {
  const fileInputRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [checkedIds, setCheckedIds] = useState([]);
  const [showBody, setShowBody] = useState(true);
  const [importError, setImportError] = useState('');

  const filteredEmails = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return emails.filter((mail) => {
      if (activeFilter === 'unread' && !mail.isUnread) return false;
      if (
        activeFilter !== 'all' &&
        activeFilter !== 'unread' &&
        mail.tag !== activeFilter
      ) {
        return false;
      }
      if (q) {
        const hay = `${mail.subject} ${mail.sender} ${mail.body}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [emails, activeFilter, searchQuery]);

  const selectedEmail = emails.find((m) => m.id === selectedId) || null;

  const handleSelectEmail = (mail) => {
    setSelectedId(mail.id);
    onExtractFromEmail(mail);
  };

  const toggleChecked = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const visibleIds = filteredEmails.map((m) => m.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => checkedIds.includes(id));
    if (allSelected) {
      setCheckedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setCheckedIds(Array.from(new Set([...checkedIds, ...visibleIds])));
    }
  };

  const handleScanBatch = () => {
    const targets =
      checkedIds.length > 0
        ? emails.filter((m) => checkedIds.includes(m.id))
        : filteredEmails;
    if (targets.length === 0) return;
    setSelectedId(null);
    onExtractFromMultipleEmails(targets);
  };

  const handleImportFiles = async (e) => {
    setImportError('');
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    let addedCount = 0;
    let firstAdded = null;
    for (const file of files) {
      try {
        const text = await file.text();
        const parsed = parseEmlFile(text, file.name);
        if (parsed && parsed.body) {
          onAddImportedEmail(parsed);
          if (!firstAdded) firstAdded = parsed;
          addedCount += 1;
        }
      } catch {
        setImportError(`Could not read "${file.name}". Please choose a valid .eml or .txt file.`);
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (addedCount > 0) {
      onNotify(
        `Loaded ${addedCount} ${addedCount === 1 ? 'email' : 'emails'} into Inbox`
      );
      if (firstAdded) {
        setSelectedId(firstAdded.id);
        onExtractFromEmail(firstAdded);
      }
    }
  };

  const visibleCheckedCount = filteredEmails.filter((m) =>
    checkedIds.includes(m.id)
  ).length;

  return (
    <div className="converter-composer">
      {importError && (
        <div className="alert-banner alert-danger" role="alert">
          <span>{importError}</span>
        </div>
      )}

      {/* Top Toolbar: Search + Import .eml/.txt */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-box" style={{ flex: 1 }}>
          <Search size={15} className="search-box-icon" />
          <input
            type="text"
            className="input"
            placeholder="Search inbox by subject, sender, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search inbox emails"
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".eml,.txt,message/rfc822,text/plain"
          multiple
          style={{ display: 'none' }}
          onChange={handleImportFiles}
        />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setSelectedId(null);
            setCheckedIds([]);
            onRefreshInbox();
          }}
          title="Load 5 new emails into Student Inbox"
        >
          <RefreshCw size={14} strokeWidth={1.75} />
          <span>New 5 Mails</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => fileInputRef.current?.click()}
          title="Load downloaded .eml or .txt email files locally"
        >
          <Upload size={14} strokeWidth={1.75} />
          <span>Import .eml / .txt</span>
        </button>
      </div>

      {/* Category & Status Filter Chips */}
      <div className="preset-chips">
        {FILTER_CHIPS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            className={`preset-chip ${activeFilter === chip.id ? 'active' : ''}`}
            onClick={() => setActiveFilter(chip.id)}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Batch Actions Bar */}
      {filteredEmails.length > 0 && (
        <div className="gmail-batch-bar">
          <label className="gmail-select-all">
            <input
              type="checkbox"
              checked={
                filteredEmails.length > 0 &&
                visibleCheckedCount === filteredEmails.length
              }
              onChange={toggleSelectAll}
            />
            <span>
              {checkedIds.length > 0
                ? `${checkedIds.length} selected`
                : `${filteredEmails.length} ${
                    filteredEmails.length === 1 ? 'email' : 'emails'
                  } in local inbox`}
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
                : `Scan All (${filteredEmails.length})`}
            </span>
          </button>
        </div>
      )}

      {/* Email List */}
      {filteredEmails.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 16 }}>
          <div className="empty-icon">
            <Inbox size={19} strokeWidth={1.75} />
          </div>
          <div className="empty-title">No matching emails</div>
          <p className="empty-desc" style={{ marginBottom: 0 }}>
            Try clearing your search filter or import a `.eml` / `.txt` email file.
          </p>
        </div>
      ) : (
        <div className="gmail-list" role="list" aria-label="Student Inbox Emails">
          {filteredEmails.map((mail) => {
            const isSelected = selectedId === mail.id;
            const isChecked = checkedIds.includes(mail.id);
            const firstLine =
              mail.body
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean)
                .slice(1)
                .join(' ') || mail.body;

            return (
              <div
                key={mail.id}
                role="listitem"
                className={`gmail-row ${isSelected ? 'selected' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleChecked(mail.id)}
                  aria-label={`Select "${mail.subject}"`}
                  style={{ flexShrink: 0, cursor: 'pointer' }}
                />

                <button
                  type="button"
                  className="gmail-row-main"
                  onClick={() => handleSelectEmail(mail)}
                >
                  <div className="gmail-row-top">
                    <span className="gmail-sender">
                      {mail.isUnread && <span className="unread-dot" title="Unread" />}
                      {mail.sender}
                    </span>
                    <span className="gmail-date tabular-nums">
                      {mail.dateLabel}
                    </span>
                  </div>
                  <div className="gmail-subject">{mail.subject}</div>
                  <div className="gmail-snippet">{firstLine}</div>
                </button>

                <div className="gmail-row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleSelectEmail(mail)}
                    title="Extract tasks locally from this email"
                  >
                    <Sparkles size={13} />
                    <span>Extract</span>
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onOpenInPasteEditor(mail)}
                    title="Open in Paste Editor"
                    aria-label={`Open "${mail.subject}" in Paste Editor`}
                  >
                    <FileText size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Email Reader */}
      {selectedEmail && (
        <div className="gmail-preview-box">
          <div className="gmail-preview-header">
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                {selectedEmail.subject}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                From: {selectedEmail.sender} · {selectedEmail.dateLabel}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowBody((prev) => !prev)}
            >
              {showBody ? 'Hide Email' : 'Read Email'}
            </button>
          </div>
          {showBody && (
            <pre className="gmail-preview-body">{selectedEmail.body}</pre>
          )}
        </div>
      )}

      <div className="privacy-banner">
        <ShieldCheck size={14} strokeWidth={1.75} style={{ flexShrink: 0 }} />
        <span>
          Your email content is processed locally in your browser. No external AI API or Gmail connection is used.
        </span>
      </div>
    </div>
  );
}
