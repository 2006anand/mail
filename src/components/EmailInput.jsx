import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  ChevronDown,
  RotateCcw,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { SAMPLE_EMAILS } from '../utils/sampleEmails.js';

export function EmailInput({
  subject,
  sender,
  body,
  isAnalyzing,
  error,
  onSubjectChange,
  onSenderChange,
  onBodyChange,
  onAnalyze,
  onClear,
  onSelectSample,
}) {
  const [sampleMenuOpen, setSampleMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setSampleMenuOpen(false);
      }
    }
    if (sampleMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [sampleMenuOpen]);

  return (
    <div className="converter-composer">
      {error && (
        <div className="alert-banner alert-danger" role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      <div className="composer-meta-grid">
        <div className="field-group">
          <label className="field-label" htmlFor="email-subject-input">
            Email Subject (Optional)
          </label>
          <input
            id="email-subject-input"
            type="text"
            className="input"
            placeholder="e.g., DBMS Assignment Submission"
            value={subject}
            onChange={(e) => onSubjectChange(e.target.value)}
          />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="email-sender-input">
            Sender Name (Optional)
          </label>
          <input
            id="email-sender-input"
            type="text"
            className="input"
            placeholder="e.g., Placement Cell or Professor"
            value={sender}
            onChange={(e) => onSenderChange(e.target.value)}
          />
        </div>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="email-body-textarea">
          Email Content
        </label>
        <textarea
          id="email-body-textarea"
          className="textarea composer-textarea"
          placeholder="Paste your assignment, internship, workshop, or college announcement email here..."
          value={body}
          onChange={(e) => onBodyChange(e.target.value)}
        />
      </div>

      <div className="composer-toolbar">
        <div className="composer-left-actions">
          <div className="dropdown-wrapper" ref={menuRef}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSampleMenuOpen((prev) => !prev)}
              aria-expanded={sampleMenuOpen}
            >
              <span>Sample Email</span>
              <ChevronDown size={15} strokeWidth={1.75} />
            </button>

            {sampleMenuOpen && (
              <div className="dropdown-menu" role="menu">
                {SAMPLE_EMAILS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      onSelectSample(sample);
                      setSampleMenuOpen(false);
                    }}
                  >
                    <span className="dropdown-item-title">{sample.label}</span>
                    <span className="dropdown-item-sub">{sample.subject}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClear}
            disabled={!subject && !sender && !body}
          >
            <RotateCcw size={14} strokeWidth={1.75} />
            <span>Clear</span>
          </button>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onAnalyze}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? (
            <>
              <Loader2 size={15} className="spin-icon" />
              <span>Analyzing Email…</span>
            </>
          ) : (
            <>
              <Sparkles size={15} strokeWidth={1.75} />
              <span>Analyze Email</span>
            </>
          )}
        </button>
      </div>

      <div className="privacy-banner">
        <ShieldCheck size={14} strokeWidth={1.75} style={{ flexShrink: 0 }} />
        <span>
          Your email content is processed locally in your browser. No external AI API or Gmail connection is used.
        </span>
      </div>
    </div>
  );
}
