import React from 'react';
import {
  Plus,
  Trash2,
  CheckCheck,
  AlertTriangle,
  Inbox,
  Calendar,
} from 'lucide-react';
import { CATEGORIES } from '../utils/categoryDetector.js';
import { PRIORITIES } from '../utils/priorityDetector.js';
import { formatDeadline } from '../utils/taskHelpers.js';

export function ExtractionPreview({
  draftTasks,
  warnings,
  hasAnalyzed,
  dateFormat,
  onUpdateDraft,
  onRemoveDraft,
  onAddManualDraft,
  onSaveAll,
  onDiscardAll,
}) {
  if (!hasAnalyzed) return null;

  return (
    <section className="preview-section" aria-label="Extraction Preview">
      <div className="section-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <h2 className="section-title">
            Review Extracted Tasks
            {draftTasks.length > 0 && (
              <span className="badge badge-accent tabular-nums">
                {draftTasks.length} {draftTasks.length === 1 ? 'suggestion' : 'suggestions'}
              </span>
            )}
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 3 }}>
            Nothing is saved yet. Edit any details below, remove false positives, or add tasks manually before saving.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onAddManualDraft}
          >
            <Plus size={14} strokeWidth={1.75} />
            <span>Add Task Manually</span>
          </button>
          {draftTasks.length > 0 && (
            <>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onDiscardAll}
              >
                Discard
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onSaveAll}
              >
                <CheckCheck size={14} strokeWidth={1.75} />
                <span>Confirm &amp; Save All</span>
              </button>
            </>
          )}
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="alert-banner alert-warning" role="status">
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            {warnings.map((w, idx) => (
              <div key={idx}>{w}</div>
            ))}
          </div>
        </div>
      )}

      {draftTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Inbox size={19} strokeWidth={1.75} />
          </div>
          <div className="empty-title">No actionable tasks detected</div>
          <p className="empty-desc">
            This email looks informational or does not contain clear action instructions. You can still add a task manually above if needed.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onAddManualDraft}
          >
            <Plus size={14} strokeWidth={1.75} />
            <span>Add Task Manually</span>
          </button>
        </div>
      ) : (
        <div>
          {draftTasks.map((draft, index) => (
            <div key={draft.tempId} className="preview-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--text-tertiary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  Suggestion {index + 1}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {draft.deadline && (
                    <span
                      style={{
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Calendar size={12} />
                      {formatDeadline(draft.deadline, dateFormat)}
                    </span>
                  )}
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => onRemoveDraft(draft.tempId)}
                    aria-label={`Remove suggestion ${index + 1}`}
                    title="Delete suggestion"
                  >
                    <Trash2 size={15} strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              {draft.dateWarning && (
                <div
                  className="alert-banner alert-warning"
                  style={{ padding: '8px 12px', marginBottom: 12, fontSize: 12.5 }}
                >
                  <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                  <span>{draft.dateWarning}</span>
                </div>
              )}

              <div className="field-group" style={{ marginBottom: 10 }}>
                <label
                  className="field-label"
                  htmlFor={`draft-title-${draft.tempId}`}
                >
                  Task Title
                </label>
                <input
                  id={`draft-title-${draft.tempId}`}
                  type="text"
                  className="input"
                  value={draft.title}
                  placeholder="Enter task title"
                  onChange={(e) =>
                    onUpdateDraft(draft.tempId, { title: e.target.value })
                  }
                />
              </div>

              <div className="field-group">
                <label
                  className="field-label"
                  htmlFor={`draft-desc-${draft.tempId}`}
                >
                  Instructions / Context
                </label>
                <input
                  id={`draft-desc-${draft.tempId}`}
                  type="text"
                  className="input"
                  value={draft.description}
                  placeholder="Additional instructions"
                  onChange={(e) =>
                    onUpdateDraft(draft.tempId, { description: e.target.value })
                  }
                />
              </div>

              <div className="preview-card-grid">
                <div className="field-group">
                  <label
                    className="field-label"
                    htmlFor={`draft-date-${draft.tempId}`}
                  >
                    Deadline
                  </label>
                  <input
                    id={`draft-date-${draft.tempId}`}
                    type="date"
                    className="input"
                    value={draft.deadline || ''}
                    onChange={(e) =>
                      onUpdateDraft(draft.tempId, {
                        deadline: e.target.value || null,
                        dateWarning: null,
                      })
                    }
                  />
                </div>

                <div className="field-group">
                  <label
                    className="field-label"
                    htmlFor={`draft-cat-${draft.tempId}`}
                  >
                    Category
                  </label>
                  <select
                    id={`draft-cat-${draft.tempId}`}
                    className="select"
                    value={draft.category}
                    onChange={(e) =>
                      onUpdateDraft(draft.tempId, { category: e.target.value })
                    }
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label
                    className="field-label"
                    htmlFor={`draft-pri-${draft.tempId}`}
                  >
                    Priority
                  </label>
                  <select
                    id={`draft-pri-${draft.tempId}`}
                    className="select"
                    value={draft.priority}
                    onChange={(e) =>
                      onUpdateDraft(draft.tempId, { priority: e.target.value })
                    }
                  >
                    {PRIORITIES.map((pri) => (
                      <option key={pri} value={pri}>
                        {pri}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label
                    className="field-label"
                    htmlFor={`draft-status-${draft.tempId}`}
                  >
                    Status
                  </label>
                  <select
                    id={`draft-status-${draft.tempId}`}
                    className="select"
                    value={draft.status}
                    onChange={(e) =>
                      onUpdateDraft(draft.tempId, { status: e.target.value })
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
