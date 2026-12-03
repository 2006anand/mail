# MailTask — Email to Task Converter

**Your Emails. Your Tasks. Your Deadlines.**

MailTask is a student productivity web application that turns messy academic and campus emails into clear, organized, actionable tasks and deadlines—entirely inside your browser.

---

## Why MailTask Exists

Students receive dozens of emails every week covering:
- Assignments, lab practicals, quizzes, and exam schedules
- Internship openings, resume deadlines, and campus placement drives
- Hackathons, technical workshops, seminars, and student club meetings

Critical instructions and submission dates often get buried in multi-paragraph announcements. MailTask lets you paste an email (or connect your Gmail inbox via read-only Google Sign-In) and immediately pull out what you need to do, when it is due, how urgent it is, and which category it belongs to.

---

## What Makes MailTask Unique

1. **100% Local Extraction — Zero AI/LLM APIs Required**
   - Unlike tools that send your private emails to external LLM servers, MailTask parses everything locally in your browser using deterministic JavaScript rules, regular expressions, sentence/context segmentation, and [`chrono-node`](https://github.com/wanasit/chrono) natural-language date parsing.
   - No API keys, no usage billing, and no backend database are required.

2. **Smart Multi-Task & Context-Aware Parsing**
   - Extracts multiple tasks and distinct deadlines from a single announcement email instead of assigning one date to everything.
   - Splits compound instructions (e.g., *"complete the DBMS assignment and upload it"* → **Complete DBMS Assignment** and **Upload DBMS Assignment**).
   - Resolves follow-up sentences across paragraphs (e.g., *"The project review meeting will be conducted on 10 December 2026. All teams must attend."* → **Attend Project Review Meeting** due **10 Dec 2026**).
   - Filters out purely informational announcements and quoted reply chains (`>` / `On ... wrote:`), and warns you when a date is invalid or vague (like `TBD` or `Feb 30`).

3. **Review Before Saving**
   - Extracted suggestions always open in an editable preview first. You can tweak titles, descriptions, deadlines, categories, or priorities, delete false positives, or add manual tasks before clicking **Confirm & Save All**.

4. **Optional Direct Gmail Fetch (Read-Only Browser OAuth)**
   - Paste emails manually offline, or connect your Gmail account directly in the browser using Google Identity Services (`gmail.readonly` scope) to search, paginate, and batch-scan multiple inbox emails at once.

5. **Calm, Apple-Inspired Interface**
   - Built around generous whitespace, SF-inspired system typography, Reminders-style task rows, frosted-glass navigation, and responsive desktop + mobile layouts without visual clutter.

---

## Key Features

- **Overview Dashboard:** Personalized greeting, live counts (`Total`, `Pending`, `Completed`, `Overdue`), today's completion progress bar, overdue alerts, upcoming deadlines ordered by nearest date, and recent activity. Starts clean with zero fake placeholder tasks.
- **Email-to-Task Converter:**
  - **Paste Email** mode with optional subject/sender fields, built-in sample emails (Academic Assignment, Internship Opportunity, Workshop Registration, Multi-Task Announcement), and instant analysis.
  - **Fetch from Gmail** mode with preset filters (`Recent Inbox`, `Unread`, `Assignments & Exams`, `Internships & Placements`, `Workshops & Events`), search queries, **Load More** pagination, email text inspection, and **Scan All / Scan Selected** batch extraction.
- **Task Management & Reminders:** Create tasks manually, edit details, mark complete/reopen, delete with confirmation, search by title, filter by category/priority/status/timeframe (`All`, `Pending`, `Today's Tasks`, `Overdue`, `Upcoming`, `Completed`), and sort by nearest deadline, newest, or priority.
- **Automatic Deadline Alerts:** Dynamic in-app badges for `Overdue`, `Due Today`, `Due Tomorrow`, and `Due in 3 Days` calculated against your local browser calendar date.
- **Category Organization:** Automatic keyword classification into `Academics`, `Placements`, `Internships`, `Events`, `Clubs`, and `Others`.
- **Local Storage & JSON Backups:** Persistent browser `localStorage` with schema validation, customizable date formats (`5 Dec 2026`, `Dec 5, 2026`, `05/12/2026`, `12/05/2026`, `2026-12-05`), surface tone (`Pure White` / `Warm Off-White`), JSON export/import (merge or replace), and confirmed data reset.

---

## Tech Stack

- **Frontend:** React 18, Vite 5, HTML5, CSS3
- **Icons:** Lucide React
- **Date Parsing:** `chrono-node`
- **Persistence:** Browser `localStorage`
- **Gmail Integration (Optional):** Google Identity Services (OAuth 2.0) + Gmail REST API (`gmail.readonly`)
- **Testing:** Vitest

---

## Project Structure

```text
├── index.html
├── package.json
├── vercel.json
├── vite.config.js
├── .env.example
├── public/
│   └── favicon.svg
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── components/
    │   ├── Badges.jsx
    │   ├── EmailInput.jsx
    │   ├── ExtractionPreview.jsx
    │   ├── GmailFetcher.jsx
    │   ├── Modals.jsx
    │   ├── Sidebar.jsx
    │   └── TaskRow.jsx
    ├── hooks/
    │   └── useTasks.js
    ├── pages/
    │   ├── Categories.jsx
    │   ├── ConvertEmail.jsx
    │   ├── Dashboard.jsx
    │   ├── Settings.jsx
    │   └── TaskManagementPage.jsx
    ├── styles/
    │   ├── components.css
    │   ├── global.css
    │   └── layout.css
    └── utils/
        ├── categoryDetector.js
        ├── dateExtractor.js
        ├── emailParser.js
        ├── gmailClient.js
        ├── gmailClient.test.js
        ├── priorityDetector.js
        ├── sampleEmails.js
        ├── storage.js
        ├── storage.test.js
        ├── taskExtractor.js
        ├── taskExtractor.test.js
        └── taskHelpers.js
```

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation & Local Development

```bash
# Install dependencies
npm install

# Start local development server (http://localhost:5173)
npm run dev

# Run unit tests
npm test

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Optional: Setting Up Direct Gmail Fetch

If you want one-click **Continue with Google** inside **Convert Email → Fetch from Gmail**:

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Enable the **Gmail API** (*APIs & Services → Library → Gmail API*).
3. Configure the **OAuth consent screen** (*External*) and add your Gmail address under **Test users**.
4. Create an **OAuth client ID** (*Web application*) and add your app origin under **Authorized JavaScript origins**:
   - `http://localhost:5173` (for local development)
   - Your deployed Vercel URL (for production)
5. Copy your Client ID into `.env`:

```env
VITE_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
```

Restart `npm run dev` after editing `.env` (or paste the Client ID directly under **Settings → Gmail Integration**).

---

## Privacy & Security

- **Local Processing:** All task extraction, priority scoring, categorization, and date parsing execute strictly in the browser.
- **Read-Only Gmail Scope:** When Gmail Fetch is used, MailTask requests only `gmail.readonly` via Google OAuth and never modifies or deletes emails.
- **No Raw HTML Execution:** Fetched HTML email bodies are converted to plain text safely before parsing and are never rendered as live HTML.
- **Validated Storage:** Imported JSON files and `localStorage` records are validated before loading to prevent crashes from malformed data.

---

## Deploying to Vercel

`vercel.json` is pre-configured for Vite static deployment:

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the project in Vercel (**Framework Preset:** Vite, **Build Command:** `npm run build`, **Output Directory:** `dist`).
3. *(Optional)* If using Gmail Fetch in production, add `VITE_GOOGLE_CLIENT_ID` under **Project Settings → Environment Variables** and add your Vercel domain to your Google OAuth Client's **Authorized JavaScript origins**.
4. Deploy.
