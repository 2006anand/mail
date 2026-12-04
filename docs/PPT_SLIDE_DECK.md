# MailTask — PPT Presentation & Workshop Kit

> **Tagline:** *Your Emails. Your Tasks. Your Deadlines.*  
> **Live App:** https://mail-beta-topaz.vercel.app/  
> **GitHub Repo:** https://github.com/2006anand/mail

This file contains copy-ready **PowerPoint / Google Slides content** (10 slides) and a **5-minute live workshop demo script**.

---

## Slide-by-Slide Content (Copy Directly to PPT)

### Slide 1: Title Slide
- **Title:** MailTask — Email to Task Converter
- **Subtitle:** *Your Emails. Your Tasks. Your Deadlines.*
- **Footer:** Student Productivity Web App · 100% Browser-Local · React + Vite + Chrono-Node
- **Visual:** Screenshot of MailTask Overview Dashboard or `public/mailtask-banner.svg`

---

### Slide 2: The Problem
- **Headline:** Important Deadlines Get Buried in Everyday Campus Emails
- **Bullet Points:**
  - Students receive dozens of emails weekly: assignments, labs, exams, internships, placements, hackathons, and club notices.
  - Critical dates and submission rules sit hidden inside multi-paragraph text.
  - Manual note-taking is slow, and missed deadlines cost grades or opportunities.

---

### Slide 3: Our Motto & Solution
- **Headline:** Instant Clarity Without Compromising Privacy
- **Motto:** *Your Emails. Your Tasks. Your Deadlines.*
- **Key Pillars:**
  1. **Zero Friction:** Built-in rotating **Student Inbox**, `.eml` file import, and manual paste.
  2. **Zero External AI / Backend:** Runs 100% inside the browser—no API keys, no billing, no email data uploaded anywhere.
  3. **Human-in-the-Loop Control:** Review extracted **Key Points** before anything is saved.

---

### Slide 4: What Makes MailTask Unique
| Feature | Generic Cloud / AI Tools | **MailTask** |
| :--- | :--- | :--- |
| **Processing** | Sends emails to cloud LLMs | **100% local JavaScript + `chrono-node`** |
| **Setup** | Requires API keys, login & billing | **Works immediately** out of the box |
| **Multi-Task Emails** | Merges into one vague summary | **Extracts each task + its own deadline** |
| **Compound Actions** | Often drops second instruction | Splits *"complete & upload"* into 2 tasks |
| **Safety** | Auto-saves noisy guesses | **Editable Key Points Preview first** |

---

### Slide 5: System Architecture
- **Headline:** Clean, Modular Zero-Backend Architecture
- **Pipeline:**
  1. **Input Layer:** Rotating 5-mail Student Inbox, `.eml`/`.txt` RFC 2822 parser, or Paste Editor.
  2. **Local Extraction Engine (`src/utils/`):**
     - `emailParser.js` — cleans greetings, signatures, and quoted reply chains.
     - `taskExtractor.js` — detects 17 action verbs, splits compound verbs, and inherits paragraph/subject context.
     - `dateExtractor.js` — natural-language & `DD/MM/YYYY` parsing via `chrono-node`, separating deadlines from publication dates.
     - `priorityDetector.js` & `categoryDetector.js` — rule-based urgency & 6-category classification.
  3. **Review & Persistence:** Key Points Preview → `localStorage` (`storage.js` + `useTasks.js`).

---

### Slide 6: Smart Extraction in Action (Before → After)
- **Before (Raw Email):**
  > *"Please submit your DBMS assignment by 5 December 2026. Late submissions will not be accepted. Register for the upcoming hackathon before 8 December 2026. The project review meeting will be conducted on 10 December 2026. All teams must attend."*
- **After (MailTask Extracted Key Points):**
  - **Submit DBMS Assignment** · `Academics` · `High` · `5 Dec 2026`
    - *Requirement:* Submit DBMS assignment · *Important:* Late submissions will not be accepted
  - **Register for Upcoming Hackathon** · `Events` · `Medium` · `8 Dec 2026`
  - **Attend Project Review Meeting** · `Academics` · `Medium` · `10 Dec 2026`

---

### Slide 7: Apple-Inspired UI & Task Experience
- **Headline:** Designed for Calm, Focused Student Productivity
- **Highlights:**
  - Minimalist white / warm off-white palette with SF-style typography and tabular numerals.
  - **Overview Dashboard:** Live totals, Today's Progress Bar, Overdue & Upcoming Deadlines.
  - **Pending Tasks in Key Points:** Every saved task shows crisp bullet points, category, priority, and deadline alerts (`Overdue`, `Due Today`, `Due Tomorrow`, `Due in 3 Days`).
  - **Click-to-Inspect Task Popup:** Click any task row to open a modal with all details, timestamps, and live status controls.

---

### Slide 8: Categories, Backups & Privacy
- **6 Smart Student Categories:** `Academics`, `Placements`, `Internships`, `Events`, `Clubs`, `Others` (1–2 starter tasks pre-loaded per category).
- **Offline Data Portability:** Schema-validated JSON export/import (Merge or Replace) + confirmation before deletion.
- **Privacy Guarantee:** Safe plain-text HTML parsing; zero network calls for email processing.

---

### Slide 9: Engineering Quality & CI/CD
- **Automated Testing (Vitest):** **20 / 20 unit tests passing** across 3 suites:
  - `taskExtractor.test.js` (12 tests) — multi-task, compound actions, missing/invalid dates, priorities, categories, inbox rotation.
  - `emlParser.test.js` (4 tests) — RFC 2822 headers, multipart MIME, HTML script sanitization.
  - `storage.test.js` (4 tests) — `localStorage` persistence, corruption recovery, JSON import/export, deadline alerts.
- **GitHub Actions CI:** Runs `npm ci`, `npm test`, and `npm run build` automatically on every push to `main`.
- **Deployment:** Static production build hosted on Vercel (`https://mail-beta-topaz.vercel.app/`).

---

### Slide 10: Live Demo & Thank You
- **Live Demo:** https://mail-beta-topaz.vercel.app/
- **Source Code:** https://github.com/2006anand/mail
- **Q&A**

---

## 🎤 5-Minute Workshop Live Demo Script

1. **Start at Overview (`https://mail-beta-topaz.vercel.app/`):**
   - Point out the clean Apple-inspired dashboard, live stats (`Total`, `Pending`, `Completed`, `Overdue`), and **Today's Overview** progress bar.
2. **Open Convert Email → Student Inbox:**
   - Show the **5 rotating campus emails** already loaded; click **New 5 Mails** to demonstrate fresh emails loading dynamically without any Gmail API or login.
3. **Click Extract on "Weekly Academic & Hackathon Updates" (or click Scan All):**
   - Show the **Extracted Key Points** summary strip (`Actions Found`, `Earliest Deadline`, `High Priority`, `Categories`) and bulleted Key Points cards.
   - Click **Edit** on one card to show manual adjustment, then click **Confirm & Save All**.
4. **Land on Pending Tasks:**
   - Show the newly extracted tasks appearing at the top in **Key Points** format with automatic deadline badges.
   - **Click on any task** to open the **Task Details Popup**, toggle **Mark Completed**, and close.
5. **Show Categories & Settings:**
   - Visit **Categories** to show all 6 student categories populated (`Academics`, `Placements`, `Internships`, `Events`, `Clubs`, `Others`).
   - Visit **Settings** to show Date Format switching, Surface Tone (`Pure White` / `Warm Off-White`), and **Export JSON** backup.
