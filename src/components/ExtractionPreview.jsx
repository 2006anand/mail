import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  CheckCheck,
  AlertTriangle,
  Inbox,
  Calendar,
  Pencil,
  Check,
  ListChecks,
} from 'lucide-react';
import { CATEGORIES } from '../utils/categoryDetector.js';
import { PRIORITIES } from '../utils/priorityDetector.js';
import { formatDeadline } from '../utils/taskHelpers.js';
import { PriorityBadge, CategoryBadge } from './Badges.jsx';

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
  const [editingIds, setEditingIds] = useState([]);

  if (!hasAnalyzed) return null;

  const toggleEdit = (tempId) => {
    setEditingIds((prev) =>
      prev.includes(tempId) ? prev.filter((id) => id !== tempId) : [...prev, tempId]
    );
  };

  const handleAddManual = () => {
    onAddManualDraft();
  };

  const highCount = draftTasks.filter((d) => d.priority === 'High').length;
  const dated = draftTasks
    .map((d) => d.deadline)
    .filter(Boolean)
    .sort();
  const earliestDeadline = dated[0] || null;
  const uniqueCategories = Array.from(new Set(draftTasks.map((d) => d.category)));

  return (
    <section className="preview-section" aria-label="Extracted Key Points">
      <div className="section-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <h2 className="section-title">
            <ListChecks size={18} strokeWidth={1.85} style={{ color: 'var(--accent)' }} />
            <span>Extracted Key Points</span>
            {draftTasks.length > 0 && (
              <span className="badge badge-accent tabular-nums">
                {draftTasks.length} {draftTasks.length === 1 ? 'action item' : 'action items'}
              </span>
            )}
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 3 }}>
            Review the extracted key points below. Edit any item if needed, then save to your task list.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleAddManual}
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

      {/* High-level Key Points Summary Strip */}
      {draftTasks.length > 0 && (
        <div className="keypoints-summary-bar">
          <div className="keypoints-summary-item">
            <span className="keypoints-summary-label">Actions Found</span>
            <strong className="tabular-nums">{draftTasks.length}</strong>
          </div>
          <div className="keypoints-summary-item">
            <span className="keypoints-summary-label">Earliest Deadline</span>
            <strong className="tabular-nums">
              {earliestDeadline ? formatDeadline(earliestDeadline, dateFormat) : 'None specified'}
            </strong>
          </div>
          <div className="keypoints-summary-item">
            <span className="keypoints-summary-label">High Priority</span>
            <strong
              className="tabular-nums"
              style={{ color: highCount > 0 ? 'var(--danger)' : 'var(--text-primary)' }}
            >
              {highCount}
            </strong>
          </div>
          <div className="keypoints-summary-item">
            <span className="keypoints-summary-label">Categories</span>
            <strong>{uniqueCategories.join(', ')}</strong>
          </div>
        </div>
      )}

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
            onClick={handleAddManual}
          >
            <Plus size={14} strokeWidth={1.75} />
            <span>Add Task Manually</span>
          </button>
        </div>
      ) : (
        <div>
          {draftTasks.map((draft, index) => {
            const isEditing = editingIds.includes(draft.tempId) || !draft.title.trim();

            // Build clean display bullet points from structured keyPoints or fallback description
            const bulletPoints = [
              {
                label: 'Deadline',
                text: draft.deadline
                  ? formatDeadline(draft.deadline, dateFormat)
                  : 'No deadline mentioned',
              },
              ...(Array.isArray(draft.keyPoints) && draft.keyPoints.length > 0
                ? draft.keyPoints
                : draft.description
                ? [{ label: 'Details', text: draft.description }]
                : []),
            ];

            return (
              <div key={draft.tempId} className="preview-card">
                <div className="preview-card-header">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="preview-card-eyebrow">
                      Key Point {index + 1}
                    </div>
                    <h3 className="preview-card-title">
                      {draft.title || 'Untitled Task'}
                    </h3>
                    <div className="task-row-meta" style={{ marginTop: 6 }}>
                      <CategoryBadge category={draft.category} />
                      <span className="meta-dot" aria-hidden="true" />
                      <PriorityBadge priority={draft.priority} />
                      <span className="meta-dot" aria-hidden="true" />
                      <span
                        className="tabular-nums"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          color: draft.deadline ? 'var(--accent)' : 'var(--text-tertiary)',
                          fontWeight: draft.deadline ? 500 : 400,
                        }}
                      >
                        <Calendar size={12} strokeWidth={1.75} />
                        {formatDeadline(draft.deadline, dateFormat)}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => toggleEdit(draft.tempId)}
                    >
                      {isEditing ? (
                        <>
                          <Check size={13.5} />
                          <span>Done</span>
                        </>
                      ) : (
                        <>
                          <Pencil size={13} />
                          <span>Edit</span>
                        </>
                      )}
                    </button>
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
                    style={{ padding: '8px 12px', marginTop: 12, marginBottom: 4, fontSize: 12.5 }}
                  >
                    <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                    <span>{draft.dateWarning}</span>
                  </div>
                )}

                {!isEditing ? (
                  <ul className="keypoints-list">
                    {bulletPoints.map((pt, ptIdx) => (
                      <li key={ptIdx} className="keypoint-item">
                        <span className="keypoint-label">{pt.label}:</span>{' '}
                        <span className="keypoint-text">{pt.text}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="preview-edit-panel">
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
                        Instructions / Notes
                      </label>
                      <input
                        id={`draft-desc-${draft.tempId}`}
                        type="text"
                        className="input"
                        value={draft.description}
                        placeholder="Additional instructions"
                        onChange={(e) =>
                          onUpdateDraft(draft.tempId, {
                            description: e.target.value,
                            keyPoints: e.target.value
                              ? [{ label: 'Details', text: e.target.value }]
                              : [],
                          })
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
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
