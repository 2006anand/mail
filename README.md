# MailTask — Email to Task Converter

> **Motto:** *Your Emails. Your Tasks. Your Deadlines.*
>
> **Turn cluttered student emails into clear, actionable tasks in seconds — privately inside your browser, with zero external AI servers.**

🌐 **Live Demo:** https://mail-beta-topaz.vercel.app/

[Core Motto](#-core-motto--mission) · [Why MailTask](#-what-makes-mailtask-unique) · [How It Works](#-how-it-works) · [Features](#-key-features) · [Architecture](#-project-structure) · [Getting Started](#-getting-started) · [Gmail Setup](#-optional-direct-gmail-fetch) · [Live Deployment](#-live-deployment--vercel-setup)

---

## 🎯 Core Motto & Mission

**Never miss a deadline buried in an email again.**

Students constantly receive dense, multi-paragraph emails about assignments, lab submissions, exams, internships, placement drives, hackathons, workshops, and club activities. Important dates and required actions sit hidden inside greetings, schedules, and side notes.

MailTask's mission is **instant clarity without sacrificing privacy**:
1. **Zero Friction:** Paste any email—or fetch directly from your Gmail inbox—and get structured tasks in one click.
2. **Zero Surveillance:** All parsing, date recognition, priority detection, and categorization happen **100% locally in your browser** without sending your emails to any external LLM or backend database.
3. **Human-in-the-Loop Control:** Nothing is saved behind your back; you always review, edit, and confirm extracted tasks before they enter your schedule.

---

## ✨ What Makes MailTask Unique

| Capability | Typical Cloud/AI Task Apps | **MailTask** |
| :--- | :--- | :--- |
| **Where emails are processed** | Sent to external backend & LLM APIs | **100% local in your browser** (JavaScript + `chrono-node`) |
| **API keys or subscription** | Required (OpenAI / Gemini / backend auth) | **None required** to paste & extract emails |
| **Multi-task emails** | Often merges into one generic summary | **Extracts multiple tasks**, each matched to its own deadline |
| **Compound instructions** | Often misses second action | Splits compound actions (e.g., *"complete and upload"* → 2 tasks) |
| **Auto-saving risk** | Creates noisy false-positive tasks | **Editable preview first** — you approve what gets saved |
| **Gmail integration** | Full account access via remote servers | **Optional read-only OAuth** (`gmail.readonly`) directly in browser |

---

## ⚙️ How It Works

```text
  [1. Paste Email or Fetch Gmail]
                 │
                 ▼
  [2. Local Browser Extraction Engine]
     ├─ emailParser.js      → Cleans greetings, signatures & quoted replies
     ├─ taskExtractor.js    → Detects action verbs & inherits paragraph context
     ├─ dateExtractor.js    → Parses dates via chrono-node (warns on invalid/TBD dates)
     ├─ priorityDetector.js → Scores High / Medium / Low from urgency cues
     └─ categoryDetector.js → Classifies Academics, Placements, Internships, Events, Clubs
                 │
                 ▼
  [3. Review Extracted Tasks Preview]
     └─ Edit title, deadline, category, or priority → Confirm & Save to Local Storage
```

---

## 🧩 Key Features

### 1. Overview Dashboard
- Personalized greeting, current date, and dynamic productivity summary.
- Clean typography-driven metrics (**Total**, **Pending**, **Completed**, **Overdue**) calculated live from `localStorage`.
- **Today's Overview** progress bar comparing completed vs. pending tasks due today.
- **Upcoming Deadlines** ordered by nearest date and **Recent Activity** feed (starts clean with zero fake placeholder tasks).

### 2. Email-to-Task Converter
- **Paste Email Mode:** Optional subject/sender fields, large distraction-free text area, 4 built-in sample emails (*Academic Assignment*, *Internship Opportunity*, *Workshop Registration*, *Multi-Task Announcement*), and local analysis.
- **Fetch from Gmail Mode (Optional):** Connect via Google Identity Services (`gmail.readonly`), filter with one-click presets (`Recent Inbox`, `Unread`, `Assignments & Exams`, `Internships & Placements`, `Workshops & Events`), search queries, **Load More** pagination, decoded plain-text inspection, and **Scan All / Scan Selected** batch extraction.
- **Extraction Preview:** Edit, delete, or add manual suggestions before saving.

### 3. Task Management & In-App Reminders
- Apple Reminders–inspired task rows with tactile completion toggles, inline metadata, edit modal, and delete confirmation.
- Filter by **All**, **Pending**, **Today's Tasks**, **Overdue**, **Upcoming**, or **Completed**.
- Search by title and filter/sort by **Category**, **Priority**, **Status**, **Nearest Deadline**, **Newest**, or **Highest Priority**.
- Automatic calendar-aware deadline alerts: `Overdue`, `Due Today`, `Due Tomorrow`, and `Due in 3 Days`.

### 4. Categories, Preferences & Backups
- Dedicated **Categories** view across `Academics`, `Placements`, `Internships`, `Events`, `Clubs`, and `Others`.
- Customizable display name, date format (`5 Dec 2026`, `Dec 5, 2026`, `05/12/2026`, `12/05/2026`, `2026-12-05`), and surface tone (`Pure White` / `Warm Off-White`).
- Schema-validated **JSON Export / Import** (merge or replace) and confirmed **Clear All Data**.

---

## 🛠 Tech Stack

- **Frontend:** React 18, Vite 5, HTML5, CSS3
- **Icons:** Lucide React
- **Date Extraction:** `chrono-node`
- **Persistence:** Browser `localStorage`
- **Optional Gmail Fetch:** Google Identity Services (OAuth 2.0) + Gmail REST API (`gmail.readonly`)
- **Testing:** Vitest

---

## 📁 Project Structure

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

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm

### Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (http://localhost:5173)
npm run dev

# 3. Run unit tests (20 tests across extraction, Gmail MIME, and storage)
npm test

# 4. Create a production build
npm run build

# 5. Preview the production build locally
npm run preview
```

---

## 📬 Optional: Direct Gmail Fetch

To enable one-click **Continue with Google** under **Convert Email → Fetch from Gmail**:

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Enable the **Gmail API** (*APIs & Services → Library → Gmail API*).
3. Configure the **OAuth consent screen** (*External*) and add your Gmail address under **Test users**.
4. Under **Credentials**, create an **OAuth client ID** (*Web application*) and add your app URLs under **Authorized JavaScript origins**:
   - `http://localhost:5173` (local development)
   - `https://mail-beta-topaz.vercel.app` (live production deployment)
5. Add your Client ID to `.env` (or paste it in **Settings → Gmail Integration**):

```env
VITE_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
```

Restart `npm run dev` if you edit `.env`.

---

## 🔒 Privacy & Security

- **Local Email Analysis:** Pasted emails never leave your browser.
- **Read-Only Gmail Scope:** Gmail Fetch uses `gmail.readonly` only and never sends, modifies, or deletes messages.
- **Safe Plain-Text Parsing:** HTML email bodies are converted to plain text without rendering or executing HTML/scripts.
- **Input & Storage Validation:** `localStorage` payloads and imported JSON backups are validated before loading.

---

## ☁️ Live Deployment & Vercel Setup

- **Live App:** https://mail-beta-topaz.vercel.app/

[vercel.json](vercel.json) is pre-configured for Vite static deployment:

1. Import this repository in [Vercel](https://vercel.com/).
2. Keep the default settings (**Framework Preset:** Vite, **Build Command:** `npm run build`, **Output Directory:** `dist`).
3. *(Optional)* Add `VITE_GOOGLE_CLIENT_ID` in **Project Settings → Environment Variables** and authorize `https://mail-beta-topaz.vercel.app` in Google Cloud Console.
4. Click **Deploy**.
