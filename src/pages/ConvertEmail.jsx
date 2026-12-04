import React, { useState, useEffect } from 'react';
import { EmailInput } from '../components/EmailInput.jsx';
import { LocalInbox } from '../components/LocalInbox.jsx';
import { ExtractionPreview } from '../components/ExtractionPreview.jsx';
import { extractTasksFromEmail } from '../utils/taskExtractor.js';
import { getRotatingInboxEmails } from '../utils/sampleEmails.js';

export function ConvertEmail({
  initialMode = 'inbox',
  settings,
  onSaveTasks,
  onNotify,
  onNavigate,
}) {
  const [sourceMode, setSourceMode] = useState(initialMode); // 'inbox' | 'paste'
  const [inboxEmails, setInboxEmails] = useState(() => getRotatingInboxEmails(5));
  const [subject, setSubject] = useState('');
  const [sender, setSender] = useState('');
  const [body, setBody] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [draftTasks, setDraftTasks] = useState([]);
  const [warnings, setWarnings] = useState([]);

  useEffect(() => {
    setSourceMode(initialMode);
  }, [initialMode]);

  const runExtraction = (targetSubject, targetSender, targetBody) => {
    setError('');
    setIsAnalyzing(true);

    setTimeout(() => {
      try {
        const result = extractTasksFromEmail({
          subject: targetSubject,
          sender: targetSender,
          body: targetBody,
        });

        if (!targetSubject.trim() && result.detectedSubject) {
          setSubject(result.detectedSubject);
        }
        if (!targetSender.trim() && result.detectedSender) {
          setSender(result.detectedSender);
        }

        setDraftTasks(result.tasks);
        setWarnings(result.warnings);
        setHasAnalyzed(true);
      } catch {
        setError('Unable to parse this email cleanly. Please check the text and try again.');
      } finally {
        setIsAnalyzing(false);
      }
    }, 150);
  };

  const handleAnalyze = () => {
    if (!body.trim()) {
      setError('Please paste an email or load a sample email before analyzing.');
      return;
    }
    runExtraction(subject, sender, body);
  };

  const handleClear = () => {
    setSubject('');
    setSender('');
    setBody('');
    setError('');
    setHasAnalyzed(false);
    setDraftTasks([]);
    setWarnings([]);
  };

  const handleSelectSample = (sample) => {
    setSubject(sample.subject);
    setSender(sample.sender);
    setBody(sample.body);
    setError('');
    setHasAnalyzed(false);
    setDraftTasks([]);
    setWarnings([]);
  };

  const handleExtractFromInboxEmail = (mail) => {
    const nextSubject = mail.subject || '';
    const nextSender = mail.sender || '';
    const nextBody = mail.body || '';
    setSubject(nextSubject);
    setSender(nextSender);
    setBody(nextBody);
    runExtraction(nextSubject, nextSender, nextBody);
  };

  const handleExtractFromMultipleEmails = (mails) => {
    setError('');
    setIsAnalyzing(true);

    setTimeout(() => {
      try {
        const combinedTasks = [];
        const combinedWarnings = [];
        const seenKeys = new Set();

        for (const mail of mails) {
          const result = extractTasksFromEmail({
            subject: mail.subject || '',
            sender: mail.sender || '',
            body: mail.body || '',
          });

          for (const task of result.tasks) {
            const dedupeKey = `${task.title.toLowerCase()}::${task.deadline || ''}`;
            if (seenKeys.has(dedupeKey)) continue;
            seenKeys.add(dedupeKey);
            combinedTasks.push(task);
          }

          for (const w of result.warnings) {
            const labeled = `${mail.subject}: ${w}`;
            if (!combinedWarnings.includes(labeled)) {
              combinedWarnings.push(labeled);
            }
          }
        }

        setSubject('');
        setSender('');
        setBody('');
        setDraftTasks(combinedTasks);
        setWarnings(combinedWarnings);
        setHasAnalyzed(true);
        onNotify(
          `Scanned ${mails.length} ${
            mails.length === 1 ? 'email' : 'emails'
          }: found ${combinedTasks.length} ${
            combinedTasks.length === 1 ? 'task' : 'tasks'
          }`
        );
      } catch {
        setError('Unable to scan selected emails cleanly.');
      } finally {
        setIsAnalyzing(false);
      }
    }, 160);
  };

  const handleOpenInPasteEditor = (mail) => {
    setSubject(mail.subject || '');
    setSender(mail.sender || '');
    setBody(mail.body || '');
    setSourceMode('paste');
    setError('');
    setHasAnalyzed(false);
    setDraftTasks([]);
    setWarnings([]);
  };

  const handleAddImportedEmail = (mail) => {
    setInboxEmails((prev) => [mail, ...prev]);
  };

  const handleRefreshInbox = () => {
    setInboxEmails(getRotatingInboxEmails(5));
    setHasAnalyzed(false);
    setDraftTasks([]);
    setWarnings([]);
    onNotify('Loaded 5 fresh student emails');
  };

  const handleUpdateDraft = (tempId, partial) => {
    setDraftTasks((prev) =>
      prev.map((item) => (item.tempId === tempId ? { ...item, ...partial } : item))
    );
  };

  const handleRemoveDraft = (tempId) => {
    setDraftTasks((prev) => prev.filter((item) => item.tempId !== tempId));
  };

  const handleAddManualDraft = () => {
    const newDraft = {
      tempId: `draft-manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: '',
      description: '',
      deadline: null,
      priority: 'Medium',
      category: 'Academics',
      status: 'Pending',
      sourceSubject: subject.trim(),
      dateWarning: null,
    };
    setDraftTasks((prev) => [...prev, newDraft]);
  };

  const handleSaveAll = () => {
    const validDrafts = draftTasks.filter((d) => d.title && d.title.trim());
    if (validDrafts.length === 0) {
      setError('Please enter a title for at least one task before saving.');
      return;
    }

    const saved = onSaveTasks(
      validDrafts.map((d) => ({
        title: d.title.trim(),
        description: d.description.trim(),
        keyPoints: Array.isArray(d.keyPoints) ? d.keyPoints : [],
        deadline: d.deadline || null,
        priority: d.priority,
        category: d.category,
        status: d.status,
        sourceSubject: d.sourceSubject || subject.trim(),
      }))
    );

    onNotify(
      `Saved ${saved.length} ${saved.length === 1 ? 'task' : 'tasks'} to Pending Tasks`
    );

    setSubject('');
    setSender('');
    setBody('');
    setDraftTasks([]);
    setWarnings([]);
    setHasAnalyzed(false);
    const hasPending = saved.some((t) => t.status === 'Pending');
    onNavigate(hasPending ? 'pending' : 'all');
  };

  return (
    <div className="animate-page">
      <header className="page-header" style={{ marginBottom: 22 }}>
        <div>
          <div className="page-eyebrow">Local Email Converter</div>
          <h1 className="page-title">Turn emails into action.</h1>
          <p className="page-subtitle">
            Browse the built-in student inbox, import `.eml` files, or paste any email to extract tasks and deadlines locally.
          </p>
        </div>
      </header>

      <div className="segmented-tabs" role="tablist" aria-label="Email Source">
        <button
          type="button"
          role="tab"
          aria-selected={sourceMode === 'inbox'}
          className={`segmented-tab ${sourceMode === 'inbox' ? 'active' : ''}`}
          onClick={() => setSourceMode('inbox')}
        >
          Student Inbox ({inboxEmails.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sourceMode === 'paste'}
          className={`segmented-tab ${sourceMode === 'paste' ? 'active' : ''}`}
          onClick={() => setSourceMode('paste')}
        >
          Paste Email
        </button>
      </div>

      {sourceMode === 'inbox' ? (
        <LocalInbox
          emails={inboxEmails}
          onAddImportedEmail={handleAddImportedEmail}
          onRefreshInbox={handleRefreshInbox}
          onExtractFromEmail={handleExtractFromInboxEmail}
          onExtractFromMultipleEmails={handleExtractFromMultipleEmails}
          onOpenInPasteEditor={handleOpenInPasteEditor}
          onNotify={onNotify}
        />
      ) : (
        <EmailInput
          subject={subject}
          sender={sender}
          body={body}
          isAnalyzing={isAnalyzing}
          error={error}
          onSubjectChange={setSubject}
          onSenderChange={setSender}
          onBodyChange={(val) => {
            setBody(val);
            if (error) setError('');
          }}
          onAnalyze={handleAnalyze}
          onClear={handleClear}
          onSelectSample={handleSelectSample}
        />
      )}

      <ExtractionPreview
        draftTasks={draftTasks}
        warnings={warnings}
        hasAnalyzed={hasAnalyzed}
        dateFormat={settings.dateFormat}
        onUpdateDraft={handleUpdateDraft}
        onRemoveDraft={handleRemoveDraft}
        onAddManualDraft={handleAddManualDraft}
        onSaveAll={handleSaveAll}
        onDiscardAll={() => {
          setHasAnalyzed(false);
          setDraftTasks([]);
          setWarnings([]);
        }}
      />
    </div>
  );
}
