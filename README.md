# CampusPilot — AI-Powered College Study Assistant

> **"Study smarter. Let AI handle the planning."**

**CampusPilot** is a full-stack AI-powered personal campus assistant built for college students. It processes uploaded syllabi, lecture notes, and course PDFs using a RAG (Retrieval-Augmented Generation) pipeline and provides an autonomous **AI Agent Mode** that converts a single high-level study goal — like *"I have a Data Structures quiz tomorrow and only 2 hours"* — into a complete, time-blocked study plan, diagnostic quiz, weak-area analysis, and targeted revision recommendations.

Built to help college students study smarter, plan effectively, and prepare with AI.

---

## 🧩 The Problem

College students spend more time figuring out *what* to study than actually studying. They juggle multiple subjects, disconnected lecture notes, and no clear sense of where their knowledge gaps are. Generic YouTube tutorials and static textbooks don't adapt to a student's specific syllabus, timeline, or weak areas.

## 💡 The Solution

CampusPilot acts as a personal AI co-pilot that **understands your actual course material**. Upload your syllabus and notes once. Then just tell it your goal — and it handles the rest: study plan, practice quiz, weak-area diagnosis, and targeted revision recommendation.

---

## ✨ Features

### 🤖 AI Agent Mode *(Core Feature)*
The flagship feature. Accepts a high-level academic goal and autonomously executes a multi-step workflow:

1. Retrieves relevant content from uploaded course documents (RAG)
2. Identifies high-yield topics from your syllabus
3. Breaks available time into prioritized study blocks
4. Generates a complete 2-hour timetable
5. Produces a 5-question diagnostic quiz
6. Analyzes quiz performance and identifies weak areas
7. Recommends a focused 15-minute revision topic

**Demo prompt:** `"I have a Data Structures quiz tomorrow and only 2 hours to study."`

### 📄 RAG Document Brain
- Upload PDF or TXT course materials
- Text is extracted, chunked into 250-word segments, and indexed using a TF-IDF similarity engine
- AI Chat answers questions by retrieving the most relevant chunks from your documents
- Cites exact source document and chunk number for every answer
- Explicitly tells you when information is **not** found in uploaded materials (no hallucination)

### 📁 Document Library
- Drag-and-drop upload for PDF and TXT files (up to 25MB)
- Per-document tracking: filename, subject, upload date, processing status, page count, chunk count
- Pre-loaded with realistic Data Structures demo content (Arrays, Linked Lists, Stacks, Queues, Trees, Sorting, Graphs) so the app is immediately demonstrable

### 📝 Practice Quiz Generator
- Configurable by: Subject, Topic, Difficulty (Easy / Medium / Hard), Question Count (5 or 10)
- Question types: MCQ and True/False
- Instant scoring with per-question explanations
- Post-quiz analysis showing:
  - Score (e.g. `7 / 10`)
  - **Strong Topics** with checkmarks
  - **Weak Topics** flagged for revision
  - **Actionable recommendation** (e.g. *"Spend 15 minutes reviewing Linked List deletion operations"*)

### 🗓️ Personalized Study Planner
- Generates time-blocked study schedules based on exam date, subject, and available hours
- Checkable task list (mark items complete as you study)
- Pre-populated with a realistic Data Structures exam preparation schedule

### 📊 Dashboard
- Personalized greeting for the student profile
- Today's study metrics: hours studied, tasks completed, quiz accuracy, indexed documents
- Upcoming exams widget with urgency badges
- Continue Learning panel with quick-access to recently studied documents
- AI recommendation card surfacing the most important revision action

### 📈 Analytics
- Quiz accuracy trend line chart (Chart.js)
- Per-subject mastery progress bars
- Weak topic log across all quiz sessions

### 💬 AI Chat (RAG-powered)
- Conversational interface for asking questions about uploaded materials
- Source citation badge on every answer
- Warning displayed clearly when the answer is not found in uploaded documents
- Suggested question chips for quick exploration

### ⚙️ Settings
- Student profile: name, major, year
- AI provider key configuration (Gemini API key)
- All settings persist in browser state during session

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│         Frontend (Vanilla JS SPA)        │
│         http://localhost:5173            │
│  HTML5 · CSS3 · Lucide Icons · Chart.js  │
└───────────────────┬─────────────────────┘
                    │ REST API (HTTP/JSON)
┌───────────────────▼─────────────────────┐
│         Backend (FastAPI + Python)       │
│         http://localhost:8000/api        │
│  Uvicorn · Pydantic · python-multipart   │
└──────────┬───────────────────┬──────────┘
           │                   │
┌──────────▼──────┐  ┌─────────▼──────────┐
│  SQLite Database│  │   RAG / AI Engine   │
│  campuspilot.db │  │  TF-IDF Chunker     │
│  (local only,   │  │  pypdf Extractor    │
│  not committed) │  │  Agent Tool Runner  │
└─────────────────┘  └────────────────────┘
```

**AI Agent Tools** (modular, in `backend/agent.py`):
- `search_documents` — retrieves relevant document chunks via TF-IDF
- `generate_study_plan` — builds a time-blocked schedule from subject + available hours
- `generate_quiz` — creates MCQ and True/False questions per topic and difficulty
- `analyze_quiz` — scores answers, identifies strong/weak topics
- `process_agent_goal` — orchestrates all tools from a single natural language goal

---

## 🛠️ Tech Stack

| Layer | Technology |
|:---|:---|
| **Frontend** | HTML5, Vanilla CSS (glassmorphism design system), Vanilla JavaScript (SPA) |
| **UI Libraries** | Lucide Icons, Chart.js, Canvas-Confetti |
| **Backend** | Python 3.10+, FastAPI, Uvicorn |
| **Data Validation** | Pydantic |
| **PDF Processing** | pypdf |
| **File Uploads** | python-multipart |
| **Database** | SQLite (via Python `sqlite3`) |
| **RAG Engine** | Custom TF-IDF keyword similarity indexer (no external vector DB required) |
| **AI Provider** | Configurable (Gemini API key via `.env`) with built-in fallback response engine |
| **Fonts** | Plus Jakarta Sans, JetBrains Mono (Google Fonts) |

---

## 💻 Local Development

> **These are localhost-only addresses.** They only work on your machine after starting both servers locally. They are not public or hosted URLs.

| Service | URL |
|:---|:---|
| Frontend App | `http://localhost:5173` |
| Backend API | `http://localhost:8000` |
| Health Check | `http://localhost:8000/api/health` |
| API Docs | `http://localhost:8000/docs` |

---

## 🚀 Setup & Running

### Prerequisites
- Python 3.10 or later installed

### Step 1 — Clone the Repository
```bash
git clone https://github.com/jaswanthx-tech/CampusPilot.git
cd CampusPilot
```

### Step 2 — Install Backend Dependencies
```bash
cd backend
pip install fastapi uvicorn pydantic python-multipart pypdf
```

### Step 3 — Configure Environment (Optional)
Copy `.env.example` to `.env` and add your Gemini API key if you have one. The app works without a key using its built-in response engine.
```bash
cp .env.example .env
# Edit .env and set AI_API_KEY=your_gemini_api_key_here
```

### Step 4 — Start the Backend Server
```bash
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```
Backend is now running at `http://localhost:8000`. Verify: `http://localhost:8000/api/health`

### Step 5 — Start the Frontend Server
Open a **new terminal** in the project root:
```bash
cd frontend
python -m http.server 5173
```
Frontend is now running at `http://localhost:5173`.

---

## 🎬 Demo Workflow (Judges Guide)

Follow this exact sequence for the core demo:

1. Open `http://localhost:5173` in your browser
2. You are on the **Agent Mode** page by default
3. Click the highlighted prompt chip:
   > **"I have a Data Structures quiz tomorrow and only 2 hours to study."**
4. Click **Run Agent** and watch the workflow execute:
   - `✓ Found Data Structures syllabus & 3 lecture documents`
   - `✓ Identified 6 high-yield topics & prioritized by difficulty`
   - `✓ Created 2-hour time-blocked study schedule`
   - `✓ Generated 5 diagnostic practice questions`
5. Review the **2-Hour Study Plan** with 6 time blocks
6. Press **Start Timer** to start the live 120-minute countdown
7. Click **Start Practice Quiz**
8. Answer the 5 questions (mix of MCQ and True/False)
9. Click **Submit Quiz & Analyze Weak Areas**
10. Review the results page:
    - Score (e.g. `7/10`)
    - **Strong Topics:** Linked List basics, Stack operations
    - **Weak Topics:** Insertion at beginning, Deletion at specific position
    - **Recommendation:** *"Review Singly Linked List Deletion Operations for 15 minutes"*

**Other pages to explore:**
- **AI Chat** — Ask *"Explain Singly Linked List deletion with time complexity"* and see the RAG citation badge
- **Documents** — Upload a PDF to see real-time chunking and indexing
- **Dashboard** — Student overview with upcoming exams and AI recommendation
- **Analytics** — Quiz trend chart and subject mastery bars

---

## 📂 Project Structure

```
CampusPilot/
├── backend/
│   ├── main.py          # FastAPI app + all REST endpoints
│   ├── agent.py         # AI Agent with tool functions
│   ├── rag.py           # TF-IDF document retrieval pipeline
│   ├── database.py      # SQLite schema, init, and seeded demo data
│   └── config.py        # Environment variable management
├── frontend/
│   ├── index.html       # SPA shell with sidebar navigation
│   ├── styles.css       # Glassmorphism design system (CSS variables)
│   └── app.js           # SPA router, page renderers, API client
├── .env.example         # Environment variable template
├── .gitignore           # Excludes secrets, cache, DB files
└── README.md
```

---

## 🔒 Security

- No API keys or secrets are committed to this repository
- `.env` is excluded via `.gitignore` — use `.env.example` as a template
- The local SQLite database (`backend/campuspilot.db`) is excluded from version control
- Python bytecode (`__pycache__/`, `*.pyc`), build artifacts, and OS-specific files are excluded
- Uploaded files are validated by extension (PDF, TXT only) and size-checked server-side

---

## 🔮 Future Improvements

- Integrate a real vector database (ChromaDB or pgvector) for semantic embeddings
- Add user authentication and persistent multi-user profiles
- Connect to a live Gemini / OpenAI API endpoint for dynamic AI responses
- Flashcard mode with spaced repetition scheduling
- Email/calendar integration for exam reminders
- Mobile-responsive Progressive Web App (PWA)

---

## 👤 Team

Built by **jaswanthx-tech**.

---

## 📄 License

MIT License. See `LICENSE` for details.
