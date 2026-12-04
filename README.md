# MailTask — Email to Task Converter

> **Motto:** *Your Emails. Your Tasks. Your Deadlines.*
>
> **Turn cluttered student emails into clear, actionable tasks in seconds — 100% locally inside your browser, with zero API keys, no Gmail API, and no external AI servers.**

🌐 **Live Demo:** https://mail-beta-topaz.vercel.app/

[Core Motto](#-core-motto--mission) · [Why MailTask](#-what-makes-mailtask-unique) · [How It Works](#-how-it-works) · [Features](#-key-features) · [Architecture](#-project-structure) · [Getting Started](#-getting-started) · [Live Deployment](#-live-deployment--vercel-setup)

---

## 🎯 Core Motto & Mission

**Never miss a deadline buried in an email again.**

Students constantly receive dense, multi-paragraph emails about assignments, lab submissions, exams, internships, placement drives, hackathons, workshops, and club activities. Important dates and required actions sit hidden inside greetings, schedules, and side notes.

MailTask's mission is **instant clarity without sacrificing privacy or needing any API setup**:
1. **Works Immediately Out of the Box:** Opens with a built-in **Student Inbox** of realistic campus announcements (plus `.eml` / `.txt` file import and manual email pasting)—zero login, zero OAuth, zero API keys.
2. **Zero Surveillance:** All parsing, date recognition, priority detection, and categorization happen **100% locally in your browser** without sending your emails to any external LLM, Gmail server, or backend database.
3. **Human-in-the-Loop Control:** Nothing is saved behind your back; you always review, edit, and confirm extracted tasks before they enter your schedule.

---

## ✨ What Makes MailTask Unique

| Capability | Typical Cloud/AI Task Apps | **MailTask** |
| :--- | :--- | :--- |
| **Where emails are processed** | Sent to external backend & LLM APIs | **100% local in your browser** (JavaScript + `chrono-node`) |
| **API keys or login** | Required (OpenAI / Gemini / Gmail OAuth) | **None required** — works offline right away |
| **Built-in Student Inbox** | Empty without account connection | **Pre-loaded sample campus emails** + `.eml` / `.txt` file import |
| **Multi-task emails** | Often merges into one generic summary | **Extracts multiple tasks**, each matched to its own deadline |
| **Compound instructions** | Often misses second action | Splits compound actions (e.g., *"complete and upload"* → 2 tasks) |
| **Auto-saving risk** | Creates noisy false-positive tasks | **Editable preview first** — you approve what gets saved |

---

## ⚙️ How It Works

```text
  [1. Built-in Student Inbox, .eml/.txt Import, or Paste Email]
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
- **Upcoming Deadlines** ordered by nearest date and **Recent Activity** feed, pre-seeded with 8 starter tasks (1–2 per category) on first load.

### 2. Student Inbox & Email-to-Task Converter
- **Rotating Student Inbox (Default):** Automatically shows **5 fresh campus emails** from a 12-email pool every time you open **Convert Email** (or click **New 5 Mails**) covering Assignments, Internships, Placements, Workshops, Hackathons, Clubs, and Campus Notices, with single-email **Extract** or **Scan All / Scan Selected** batch extraction.
- **Offline `.eml` / `.txt` Import:** Load real downloaded email files directly from your computer with RFC 2822 header & MIME parsing.
- **Paste Email Mode:** Optional subject/sender fields, quick sample loader, and instant local analysis.
- **Key Points Extraction Preview:** Displays extracted items as structured **Key Points** (`Requirement`, `Important`, `Info`, `Deadline`) with inline editing before saving to **Pending Tasks**.

### 3. Task Management, Key Points & Detail Popup
- Apple Reminders–inspired task rows displaying extracted **Key Points** bullet lists, tactile completion toggles, inline metadata, edit modal, and delete confirmation.
- **Click-to-Inspect Popup:** Clicking any task opens a detailed popup modal showing Key Points, full context, deadline alerts, source email subject, and created/updated timestamps with live status toggling.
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
- **Testing:** Vitest

---

## 📁 Project Structure

```text
├── .github/
│   └── workflows/
│       └── ci.yml
├── .gitignore
├── LICENSE
├── README.md
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
├── vite.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── components/
    │   ├── Badges.jsx
    │   ├── EmailInput.jsx
    │   ├── ExtractionPreview.jsx
    │   ├── LocalInbox.jsx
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
        ├── emlParser.js
        ├── emlParser.test.js
        ├── priorityDetector.js
        ├── sampleEmails.js
        ├── starterTasks.js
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

# 2. Start the development server
npm run dev

# 3. Run unit tests
npm test

# 4. Create a production build
npm run build

# 5. Preview the production build locally
npm run preview
```

---

## 🔒 Privacy & Security

- **100% Offline Processing:** Emails never leave your browser—no Gemini, OpenAI, Gmail API, or backend server is used.
- **Safe Plain-Text Parsing:** HTML inside `.eml` files is converted to plain text without rendering or executing HTML/scripts.
- **Input & Storage Validation:** `localStorage` payloads and imported JSON backups are validated before loading.

---

## ☁️ Live Deployment & Vercel Setup

- **Live App:** https://mail-beta-topaz.vercel.app/

[vercel.json](vercel.json) is pre-configured for Vite static deployment:

1. Import this repository in [Vercel](https://vercel.com/).
2. Keep the default settings (**Framework Preset:** Vite, **Build Command:** `npm run build`, **Output Directory:** `dist`).
3. No environment variables or API keys are required—click **Deploy**.
