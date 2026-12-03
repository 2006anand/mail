import React, { useState, useEffect } from 'react';
import { EmailInput } from '../components/EmailInput.jsx';
import { GmailFetcher } from '../components/GmailFetcher.jsx';
import { ExtractionPreview } from '../components/ExtractionPreview.jsx';
import { extractTasksFromEmail } from '../utils/taskExtractor.js';

export function ConvertEmail({
  initialMode = 'paste',
  settings,
  gmailSession,
  onUpdateSettings,
  onSetGmailSession,
  onSaveTasks,
  onNotify,
  onNavigate,
}) {
  const [sourceMode, setSourceMode] = useState(initialMode); // 'paste' | 'gmail'

  useEffect(() => {
    setSourceMode(initialMode);
  }, [initialMode]);
  const [subject, setSubject] = useState('');
  const [sender, setSender] = useState('');
  const [body, setBody] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [draftTasks, setDraftTasks] = useState([]);
  const [warnings, setWarnings] = useState([]);

  const runExtraction = (targetSubject, targetSender, targetBody, referenceDate = new Date()) => {
    setError('');
    setIsAnalyzing(true);

    setTimeout(() => {
      try {
        const result = extractTasksFromEmail({
          subject: targetSubject,
          sender: targetSender,
          body: targetBody,
          referenceDate,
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

  const handleExtractFromGmailMessage = (msg) => {
    const nextSubject = msg.subject || '';
    const nextSender = msg.sender || '';
    const nextBody = msg.body || '';
    setSubject(nextSubject);
    setSender(nextSender);
    setBody(nextBody);
    const refDate = msg.internalDate ? new Date(msg.internalDate) : new Date();
    runExtraction(nextSubject, nextSender, nextBody, refDate);
  };

  const handleExtractFromMultipleGmailMessages = (messages) => {
    setError('');
    setIsAnalyzing(true);

    setTimeout(() => {
      try {
        const combinedTasks = [];
        const combinedWarnings = [];
        const seenKeys = new Set();

        for (const msg of messages) {
          const refDate = msg.internalDate ? new Date(msg.internalDate) : new Date();
          const result = extractTasksFromEmail({
            subject: msg.subject || '',
            sender: msg.sender || '',
            body: msg.body || '',
            referenceDate: refDate,
          });

          for (const task of result.tasks) {
            const dedupeKey = `${task.title.toLowerCase()}::${task.deadline || ''}`;
            if (seenKeys.has(dedupeKey)) continue;
            seenKeys.add(dedupeKey);
            combinedTasks.push(task);
          }

          for (const w of result.warnings) {
            const labeled = `${msg.subject}: ${w}`;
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
          `Scanned ${messages.length} ${
            messages.length === 1 ? 'email' : 'emails'
          }: found ${combinedTasks.length} ${
            combinedTasks.length === 1 ? 'task' : 'tasks'
          }`
        );
      } catch {
        setError('Unable to scan selected emails cleanly.');
      } finally {
        setIsAnalyzing(false);
      }
    }, 180);
  };

  const handleOpenInPasteEditor = (msg) => {
    setSubject(msg.subject || '');
    setSender(msg.sender || '');
    setBody(msg.body || '');
    setSourceMode('paste');
    setError('');
    setHasAnalyzed(false);
    setDraftTasks([]);
    setWarnings([]);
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
        deadline: d.deadline || null,
        priority: d.priority,
        category: d.category,
        status: d.status,
        sourceSubject: d.sourceSubject || subject.trim(),
      }))
    );

    onNotify(
      `Saved ${saved.length} ${saved.length === 1 ? 'task' : 'tasks'} to MailTask`
    );

    setSubject('');
    setSender('');
    setBody('');
    setDraftTasks([]);
    setWarnings([]);
    setHasAnalyzed(false);
    onNavigate('all');
  };

  return (
    <div className="animate-page">
      <header className="page-header" style={{ marginBottom: 22 }}>
        <div>
          <div className="page-eyebrow">Email Converter</div>
          <h1 className="page-title">Turn emails into action.</h1>
          <p className="page-subtitle">
            Paste any student email or fetch directly from your Gmail inbox to extract tasks, deadlines, and priorities locally.
          </p>
        </div>
      </header>

      <div className="segmented-tabs" role="tablist" aria-label="Email Source">
        <button
          type="button"
          role="tab"
          aria-selected={sourceMode === 'paste'}
          className={`segmented-tab ${sourceMode === 'paste' ? 'active' : ''}`}
          onClick={() => setSourceMode('paste')}
        >
          Paste Email
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sourceMode === 'gmail'}
          className={`segmented-tab ${sourceMode === 'gmail' ? 'active' : ''}`}
          onClick={() => setSourceMode('gmail')}
        >
          Fetch from Gmail
        </button>
      </div>

      {sourceMode === 'paste' ? (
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
      ) : (
        <GmailFetcher
          settings={settings}
          gmailSession={gmailSession}
          onUpdateSettings={onUpdateSettings}
          onSetGmailSession={onSetGmailSession}
          onExtractFromGmailMessage={handleExtractFromGmailMessage}
          onExtractFromMultipleGmailMessages={handleExtractFromMultipleGmailMessages}
          onOpenInPasteEditor={handleOpenInPasteEditor}
          onNotify={onNotify}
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
