# CampusPilot — AI-Powered Campus Assistant

> **Tagline:** "Your AI-powered campus co-pilot."

CampusPilot is a full-stack, AI-powered personal campus assistant for college students. Students upload their syllabi, lecture notes, and course PDFs. CampusPilot indexes those documents using a RAG (Retrieval-Augmented Generation) pipeline and operates in autonomous **AI Agent Mode** to transform high-level study goals (e.g., *"I have a Data Structures quiz tomorrow and only 2 hours to study"*) into prioritized time-blocked study plans, diagnostic quizzes, weak-area detection, and 15-minute micro-revisions.

---

## 🔗 Application Access URLs

* **Frontend Application (CampusPilot UI):** [`http://localhost:5173`](http://localhost:5173)
* **Backend REST API:** [`http://localhost:8000/api/health`](http://localhost:8000/api/health)

---

## 🎯 Key Features

1. **AI Agent Mode (Autonomous Goal Execution):**
   * Accepts high-level academic prompts.
   * Breaks down goals with a live visual step-by-step progress checklist (`Analyzing syllabus ✓`, `Finding important topics ✓`, `Creating study plan ✓`, `Generating practice questions ✓`).
   * Generates a 2-Hour Rapid Study Blitz timetable (Singly/Doubly Linked Lists, Stacks & Queues, Trees/Graphs, Sorting, Revision, Quiz).
   * Includes a **Live 120-Minute Focus Study Timer** with pause/resume controls.

2. **RAG Document Brain & AI Chat:**
   * Extracts text, chunks documents into 250-word segments, and generates TF-IDF similarity vectors.
   * Cites exact document filenames and chunk numbers (`📄 Found in: DS_Unit_1_Arrays_and_LinkedLists.pdf (Chunk #12)`).
   * Explicitly warns users if requested information is not present in uploaded course materials to prevent hallucination.

3. **Document Library & Processor:**
   * Supports PDF and TXT uploads with real-time text extraction using `pypdf`.
   * Pre-loaded with realistic Data Structures sample units (`DS Unit 1 — Arrays & Linked Lists.pdf`, `DS Unit 2 — Stacks & Queues.pdf`, `DS Unit 3 — Trees & Sorting.pdf`).

4. **Diagnostic Quiz Generator & Weak Topic Analysis:**
   * Configurable quizzes by Subject, Topic, Difficulty (Easy, Medium, Hard), and Question Count.
   * Evaluates answers instantly with detailed scoring.
   * Provides **Strong Topics**, **Weak Topics**, and an **Actionable 15-Minute Revision Recommendation** (e.g., *"Review Singly Linked List Deletion Operations for 15 minutes"*).

5. **Personalized Study Planner & Dashboard:**
   * Greeting: *"Good morning Alex 👋 Ready to study?"*
   * Real-time metrics (Today's Study Time, Tasks Completed, Average Quiz Accuracy, Indexed Documents).
   * Upcoming exam badges and AI smart recommendation cards.

6. **Performance Analytics & Settings:**
   * Quiz score trends using Chart.js, subject mastery bars, weak topic radar, and profile customization.

---

## 🛠️ Architecture & Tech Stack

```
Frontend (SPA)              Backend (FastAPI)              Storage & AI Pipeline
[http://localhost:5173] --> [http://localhost:8000/api] --> SQLite DB (campuspilot.db)
  - HTML5 & CSS3 Glassmorphic UI                              - RAG Indexer (TF-IDF Vector Engine)
  - JavaScript (ES Modules)                                  - Agent Tools Engine
  - Lucide Icons & Chart.js                                  - PyPDF Text Extractor
```

* **Frontend:** HTML5, Modern Glassmorphism CSS, Vanilla JS SPA, Lucide Icons, Chart.js, Canvas-Confetti.
* **Backend:** Python 3.13, FastAPI, Uvicorn, Pydantic, PyPDF, SQLite.
* **Vector DB / RAG:** In-Memory TF-IDF Vector & Keyword Chunk Indexer.
* **AI Provider:** Configurable Gemini API with embedded high-accuracy educational response engine.

---

## 🚀 Quick Setup & Running Locally

### Prerequisites
* Python 3.10+ installed.

### 1. Install Backend Dependencies
```bash
cd backend
pip install fastapi uvicorn pydantic python-multipart pypdf
```

### 2. Configure Environment Variables (Optional)
Copy `.env.example` to `.env`:
```env
AI_API_KEY=your_gemini_api_key_here
AI_MODEL=gemini-1.5-flash
PORT=8000
FRONTEND_PORT=5173
```

### 3. Run Backend REST API (Port 8000)
```bash
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

### 4. Run Frontend Web App (Port 5173)
```bash
cd frontend
python -m http.server 5173
```

---

## 🧪 Step-by-Step Demo Guide for Judges

1. Open [`http://localhost:5173`](http://localhost:5173) in your web browser.
2. Click **Start with CampusPilot** or select **Agent Mode** from the sidebar.
3. Click the featured prompt chip:
   > **"I have a Data Structures quiz tomorrow and only 2 hours to study."**
4. Observe the **Agent Mode Workflow Execution**:
   * `✓ Found Data Structures syllabus & lecture notes`
   * `✓ Identified 6 high-yield topics & prioritized by difficulty`
   * `✓ Created 2-hour time-blocked study schedule`
   * `✓ Generated 5 diagnostic practice questions`
5. Start the **Live 2-Hour Study Focus Timer**.
6. Click **Start Practice Quiz**.
7. Complete the 5-question Data Structures quiz.
8. Review your **Quiz Score (e.g. 7/10)**, **Strong Topics**, **Weak Topics (Linked List deletion)**, and **15-Minute Revision Recommendation**.
