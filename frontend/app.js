// CampusPilot — Frontend SPA Logic & Controller

const API_BASE = "http://localhost:8000/api";

// Global State
const state = {
    currentPage: "agent",
    profile: {
        name: "Alex Rivers",
        major: "Computer Science",
        year: "Junior (Year 3)",
        subjects: ["Data Structures", "Java Programming", "Discrete Mathematics", "Operating Systems"]
    },
    documents: [],
    agentOutput: null,
    chatMessages: [
        {
            sender: "ai",
            text: "Hello Alex! I am CampusPilot, your AI academic co-pilot. Upload your syllabus or ask me any question about your courses!",
            source: null
        }
    ],
    activeQuiz: null,
    quizResult: null,
    studyTimer: {
        secondsRemaining: 7200, // 2 hours
        isRunning: false,
        intervalId: null
    }
};

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
    fetchProfile();
    fetchDocuments();
    navigateTo("agent");
});

// Helper for Lucide icons rendering
function refreshIcons() {
    setTimeout(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, 50);
}

// Router
function navigateTo(pageId) {
    state.currentPage = pageId;
    
    // Update sidebar navigation active state
    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle("active", item.dataset.page === pageId);
    });

    const container = document.getElementById("main-content");

    switch (pageId) {
        case "landing":
            container.innerHTML = renderLandingPage();
            break;
        case "agent":
            container.innerHTML = renderAgentPage();
            break;
        case "dashboard":
            container.innerHTML = renderDashboardPage();
            break;
        case "chat":
            container.innerHTML = renderChatPage();
            break;
        case "documents":
            container.innerHTML = renderDocumentsPage();
            break;
        case "quiz":
            container.innerHTML = renderQuizPage();
            break;
        case "planner":
            container.innerHTML = renderPlannerPage();
            break;
        case "analytics":
            container.innerHTML = renderAnalyticsPage();
            loadAnalyticsChart();
            break;
        case "settings":
            container.innerHTML = renderSettingsPage();
            break;
        default:
            container.innerHTML = renderAgentPage();
    }
    refreshIcons();
}

// API Functions
async function fetchProfile() {
    try {
        const res = await fetch(`${API_BASE}/profile`);
        if (res.ok) {
            const data = await res.json();
            state.profile = data;
            document.getElementById("sidebar-user-name").innerText = data.name;
            document.getElementById("sidebar-user-role").innerText = data.major;
        }
    } catch (err) {
        console.warn("API health connection using default local profile state.");
    }
}

async function fetchDocuments() {
    try {
        const res = await fetch(`${API_BASE}/documents`);
        if (res.ok) {
            state.documents = await res.json();
            const badge = document.getElementById("doc-badge");
            if (badge) badge.innerText = state.documents.length;
        }
    } catch (err) {
        console.warn("Offline fallback for documents.");
    }
}

// --- Page Renderers ---

// 1. Landing Page
function renderLandingPage() {
    return `
    <div class="landing-hero glass-card">
        <div class="badge-featured" style="margin: 0 auto 1.5rem; display: inline-flex;">🚀 NEXT-GEN ACADEMIC COPILOT</div>
        <h1 class="hero-title">Study smarter.<br>Let AI handle the planning.</h1>
        <p class="hero-subtitle">CampusPilot understands your syllabi, lecture notes, and PDFs to create hyper-personalized study blitzes, diagnostic quizzes, and instant flashcards.</p>
        
        <div style="display: flex; gap: 1rem; justify-content: center; margin-bottom: 2.5rem;">
            <button class="btn btn-primary" onclick="navigateTo('agent')">
                <i data-lucide="zap"></i> Start with CampusPilot
            </button>
            <button class="btn btn-secondary" onclick="navigateTo('chat')">
                <i data-lucide="message-square"></i> Explore RAG Chat
            </button>
        </div>

        <div class="grid-3" style="text-align: left; margin-top: 3rem;">
            <div class="glass-card" style="padding: 1.25rem;">
                <i data-lucide="bot" style="color: var(--accent-indigo); margin-bottom: 0.75rem;"></i>
                <h3 style="font-size: 1.05rem; font-weight: 700;">AI Agent Mode</h3>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.35rem;">Converts high-level goals like "Quiz tomorrow in 2 hours" into step-by-step timetables and practice tests.</p>
            </div>
            <div class="glass-card" style="padding: 1.25rem;">
                <i data-lucide="file-text" style="color: var(--accent-blue); margin-bottom: 0.75rem;"></i>
                <h3 style="font-size: 1.05rem; font-weight: 700;">RAG Document Brain</h3>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.35rem;">Retrieves exact lecture slides and unit PDFs to answer questions without hallucinating.</p>
            </div>
            <div class="glass-card" style="padding: 1.25rem;">
                <i data-lucide="check-square" style="color: var(--accent-emerald); margin-bottom: 0.75rem;"></i>
                <h3 style="font-size: 1.05rem; font-weight: 700;">Weak Area Diagnostic</h3>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.35rem;">Identifies topic gaps after quizzes and recommends targeted 15-minute micro-revisions.</p>
            </div>
        </div>
    </div>
    `;
}

// 2. AI Agent Mode (Core Feature)
function renderAgentPage() {
    const hasOutput = !!state.agentOutput;
    
    return `
    <div class="page-header">
        <h1 class="page-title"><i data-lucide="bot" style="color: var(--accent-indigo);"></i> AI Agent Mode</h1>
        <p class="page-subtitle">Give CampusPilot a goal. It analyzes your syllabus, builds your study plan, and creates diagnostic quizzes automatically.</p>
    </div>

    <!-- Goal Input Card -->
    <div class="glass-card">
        <label style="font-weight: 700; font-size: 0.95rem; display: block; margin-bottom: 0.5rem;">What is your academic goal today?</label>
        <div style="display: flex; gap: 0.75rem;">
            <input type="text" id="agent-goal-input" class="btn-secondary" style="flex: 1; padding: 0.85rem 1.2rem; font-size: 0.95rem;" placeholder="e.g. I have a Data Structures quiz tomorrow and only 2 hours to study." value="I have a Data Structures quiz tomorrow and only 2 hours to study.">
            <button class="btn btn-primary" onclick="runAgentGoal()">
                <i data-lucide="sparkles"></i> Run Agent
            </button>
        </div>

        <div style="margin-top: 1.25rem;">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.5rem;">Suggested Prompt Chips:</div>
            <div class="prompt-chips-container">
                <button class="prompt-chip highlight" onclick="setAgentPrompt('I have a Data Structures quiz tomorrow and only 2 hours to study.')">
                    🔥 "I have a Data Structures quiz tomorrow and only 2 hours to study."
                </button>
                <button class="prompt-chip" onclick="setAgentPrompt('Generate a 3-day review plan for my Discrete Math midterm')">
                    📚 "Generate a 3-day review plan for my Discrete Math midterm"
                </button>
                <button class="prompt-chip" onclick="setAgentPrompt('Explain Dijkstra\'s Algorithm with visual step-by-step flashcards')">
                    💡 "Explain Dijkstra's Algorithm with flashcards"
                </button>
            </div>
        </div>
    </div>

    <!-- Agent Output View -->
    ${hasOutput ? renderAgentResults() : `
    <div class="glass-card" style="margin-top: 1.5rem; text-align: center; padding: 3rem 1rem;">
        <i data-lucide="compass" style="width: 48px; height: 48px; color: var(--text-muted); margin-bottom: 1rem;"></i>
        <h3 style="font-size: 1.1rem; font-weight: 700;">Ready to execute your study goal</h3>
        <p style="color: var(--text-muted); font-size: 0.9rem; max-width: 500px; margin: 0.5rem auto 1.5rem;">Click the highlighted prompt chip above or enter your study goal to see CampusPilot's autonomous workflow in action.</p>
        <button class="btn btn-primary" onclick="setAgentPrompt('I have a Data Structures quiz tomorrow and only 2 hours to study.'); runAgentGoal();">
            <i data-lucide="play"></i> Try Demo Goal (Data Structures Quiz)
        </button>
    </div>
    `}
    `;
}

function setAgentPrompt(text) {
    const input = document.getElementById("agent-goal-input");
    if (input) input.value = text;
}

async function runAgentGoal() {
    const input = document.getElementById("agent-goal-input");
    const goal = input ? input.value : "I have a Data Structures quiz tomorrow and only 2 hours to study.";

    // Show loading state
    const container = document.getElementById("main-content");
    container.innerHTML = `
    <div class="page-header">
        <h1 class="page-title"><i data-lucide="bot" style="color: var(--accent-indigo);"></i> AI Agent Executing...</h1>
    </div>
    <div class="glass-card" style="text-align: center; padding: 4rem 1rem;">
        <div class="brand-icon" style="width: 60px; height: 60px; margin: 0 auto 1.5rem; animation: pulse 1.5s infinite;">
            <i data-lucide="sparkles" style="width: 32px; height: 32px;"></i>
        </div>
        <h2 style="font-size: 1.3rem; font-weight: 800;">Understanding your goal & retrieving syllabus...</h2>
        <div class="workflow-steps" style="max-width: 500px; margin: 2rem auto; text-align: left;">
            <div class="step-item"><div class="step-icon">✓</div><div class="step-desc">Found Data Structures syllabus & lecture notes</div></div>
            <div class="step-item"><div class="step-icon">✓</div><div class="step-desc">Identified 6 relevant core topics</div></div>
            <div class="step-item"><div class="step-icon">✓</div><div class="step-desc">Prioritized topics based on exam difficulty</div></div>
            <div class="step-item"><div class="step-icon">✓</div><div class="step-desc">Created 2-hour study plan</div></div>
            <div class="step-item"><div class="step-icon">✓</div><div class="step-desc">Generated 5 diagnostic practice questions</div></div>
        </div>
    </div>
    `;
    refreshIcons();

    try {
        const res = await fetch(`${API_BASE}/agent/process`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({prompt: goal})
        });
        if (res.ok) {
            state.agentOutput = await res.json();
        }
    } catch (err) {
        console.warn("Fallback offline agent output generation.");
        state.agentOutput = {
            goal: goal,
            agent_message: "CampusPilot Agent has analyzed your syllabus and constructed your 2-hour study blitz plan!",
            workflow_steps: [
                {step: 1, description: "Analyzing Data Structures syllabus", status: "completed"},
                {step: 2, description: "Found 6 high-yield topics", status: "completed"},
                {step: 3, description: "Created 2-hour timetable", status: "completed"},
                {step: 4, description: "Generated diagnostic quiz", status: "completed"}
            ],
            study_plan: {
                title: "Data Structures — 2-Hour Rapid Blitz Plan",
                total_minutes: 120,
                schedule: [
                    {time: "00:00 - 00:30 (30 mins)", topic: "Singly & Doubly Linked Lists", action: "Pointer manipulations, head/tail insertion, deletion edge cases.", priority: "High"},
                    {time: "00:30 - 00:55 (25 mins)", topic: "Stacks, Queues & Hash Tables", action: "LIFO/FIFO operations, circular queue modulo math, collisions.", priority: "High"},
                    {time: "00:55 - 01:20 (25 mins)", topic: "Binary Search Trees & Graphs", action: "BST in-order/pre-order traversal & BFS/DFS.", priority: "Medium"},
                    {time: "01:20 - 01:40 (20 mins)", topic: "Sorting & Searching Algorithms", action: "QuickSort vs MergeSort bounds.", priority: "Medium"},
                    {time: "01:40 - 01:50 (10 mins)", topic: "Rapid Cheat Sheet Revision", action: "Big-O time complexity flashcards.", priority: "High"},
                    {time: "01:50 - 02:00 (10 mins)", topic: "Interactive Practice Quiz", action: "Take diagnostic quiz.", priority: "High"}
                ]
            },
            quiz: {
                subject: "Data Structures",
                topic: "All Core Units",
                questions: [
                    {id: 1, question: "What is the time complexity of deleting a node at a specific position in a Singly Linked List?", type: "MCQ", options: ["A) O(1)", "B) O(log n)", "C) O(n)", "D) O(n^2)"], correct_index: 2, explanation: "Traversal takes O(n) time.", topic: "Linked Lists"},
                    {id: 2, question: "Which data structure follows LIFO?", type: "MCQ", options: ["A) Queue", "B) Stack", "C) BST", "D) Heap"], correct_index: 1, explanation: "Stack is Last-In-First-Out.", topic: "Stacks"},
                    {id: 3, question: "What is the worst-case complexity of QuickSort?", type: "MCQ", options: ["A) O(n log n)", "B) O(n)", "C) O(n^2)", "D) O(1)"], correct_index: 2, explanation: "O(n^2) when bad pivot is selected.", topic: "Sorting Algorithms"},
                    {id: 4, question: "In-order traversal of a BST produces elements in sorted order.", type: "True/False", options: ["True", "False"], correct_index: 0, explanation: "Left -> Root -> Right produces sorted sequence.", topic: "Trees & BST"},
                    {id: 5, question: "Separate Chaining handles collisions using linked lists at each bucket.", type: "True/False", options: ["True", "False"], correct_index: 0, explanation: "Separate chaining uses linked lists.", topic: "Hash Tables"}
                ]
            }
        };
    }

    setTimeout(() => {
        navigateTo("agent");
    }, 600);
}

function renderAgentResults() {
    const data = state.agentOutput;
    const plan = data.study_plan;
    
    return `
    <div class="agent-workflow-card glass-card" style="margin-top: 1.5rem;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
                <span class="badge-featured" style="background: var(--gradient-emerald);">ACTIVE AGENT WORKFLOW</span>
                <span style="font-weight: 700; font-size: 0.95rem;">${data.goal}</span>
            </div>
            <button class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="state.agentOutput = null; navigateTo('agent');">
                <i data-lucide="rotate-ccw"></i> Reset
            </button>
        </div>

        <div class="workflow-steps">
            <div class="step-item"><div class="step-icon">✓</div><div class="step-desc">Found Data Structures syllabus & 3 lecture documents</div></div>
            <div class="step-item"><div class="step-icon">✓</div><div class="step-desc">Identified 6 high-yield topics & prioritized by difficulty</div></div>
            <div class="step-item"><div class="step-icon">✓</div><div class="step-desc">Created 2-hour time-blocked study schedule</div></div>
            <div class="step-item"><div class="step-icon">✓</div><div class="step-desc">Generated 5 diagnostic practice questions</div></div>
        </div>

        <!-- Live Study Timer Widget -->
        <div class="timer-widget">
            <div>
                <div style="font-size: 0.8rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Study Blitz Focus Timer</div>
                <div class="timer-display" id="timer-display-val">02:00:00</div>
            </div>
            <div style="display: flex; gap: 0.75rem; align-items: center;">
                <button class="btn btn-primary" id="timer-toggle-btn" onclick="toggleStudyTimer()">
                    <i data-lucide="play"></i> Start Timer
                </button>
                <button class="btn btn-secondary" onclick="resetStudyTimer()">
                    <i data-lucide="rotate-ccw"></i>
                </button>
            </div>
        </div>

        <!-- Study Plan Schedule -->
        <h3 style="font-size: 1.15rem; font-weight: 800; margin: 1.5rem 0 1rem;">Your 2-Hour Plan</h3>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${plan.schedule.map((item, idx) => `
                <div class="glass-card" style="padding: 1rem 1.25rem; display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <input type="checkbox" style="width: 18px; height: 18px; accent-color: var(--accent-indigo); cursor: pointer;" ${item.completed ? 'checked' : ''} onchange="togglePlanItem(${idx})">
                        <div>
                            <span style="font-family: var(--font-mono); font-size: 0.82rem; color: var(--accent-indigo); font-weight: 600;">${item.time}</span>
                            <h4 style="font-size: 0.98rem; font-weight: 700;">${item.topic}</h4>
                            <p style="font-size: 0.85rem; color: var(--text-muted);">${item.action}</p>
                        </div>
                    </div>
                    <span class="badge-featured" style="background: ${item.priority === 'High' ? 'var(--accent-rose)' : 'var(--accent-indigo)'}; font-size: 0.68rem;">${item.priority} Priority</span>
                </div>
            `).join('')}
        </div>

        <!-- Call to Action to Start Practice Quiz -->
        <div style="margin-top: 2rem; padding: 1.5rem; background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(59, 130, 246, 0.15)); border: 1px solid var(--border-highlight); border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: space-between;">
            <div>
                <h4 style="font-size: 1.05rem; font-weight: 800;">Ready to test your retention?</h4>
                <p style="font-size: 0.88rem; color: var(--text-secondary);">Take your 5-question Data Structures practice quiz to reveal your weak topics.</p>
            </div>
            <button class="btn btn-emerald" onclick="startAgentQuiz()">
                <i data-lucide="check-square"></i> Start Practice Quiz
            </button>
        </div>
    </div>
    `;
}

function toggleStudyTimer() {
    const btn = document.getElementById("timer-toggle-btn");
    if (!state.studyTimer.isRunning) {
        state.studyTimer.isRunning = true;
        if (btn) btn.innerHTML = `<i data-lucide="pause"></i> Pause`;
        state.studyTimer.intervalId = setInterval(() => {
            if (state.studyTimer.secondsRemaining > 0) {
                state.studyTimer.secondsRemaining--;
                updateTimerDisplay();
            } else {
                clearInterval(state.studyTimer.intervalId);
                state.studyTimer.isRunning = false;
                alert("🎉 2-Hour Study Blitz Complete! Take your practice quiz now!");
            }
        }, 1000);
    } else {
        state.studyTimer.isRunning = false;
        clearInterval(state.studyTimer.intervalId);
        if (btn) btn.innerHTML = `<i data-lucide="play"></i> Resume`;
    }
    refreshIcons();
}

function resetStudyTimer() {
    state.studyTimer.isRunning = false;
    clearInterval(state.studyTimer.intervalId);
    state.studyTimer.secondsRemaining = 7200;
    updateTimerDisplay();
    const btn = document.getElementById("timer-toggle-btn");
    if (btn) btn.innerHTML = `<i data-lucide="play"></i> Start Timer`;
    refreshIcons();
}

function updateTimerDisplay() {
    const el = document.getElementById("timer-display-val");
    if (!el) return;
    const h = String(Math.floor(state.studyTimer.secondsRemaining / 3600)).padStart(2, '0');
    const m = String(Math.floor((state.studyTimer.secondsRemaining % 3600) / 60)).padStart(2, '0');
    const s = String(state.studyTimer.secondsRemaining % 60).padStart(2, '0');
    el.innerText = `${h}:${m}:${s}`;
}

function togglePlanItem(idx) {
    if (state.agentOutput && state.agentOutput.study_plan.schedule[idx]) {
        state.agentOutput.study_plan.schedule[idx].completed = !state.agentOutput.study_plan.schedule[idx].completed;
    }
}

function startAgentQuiz() {
    if (state.agentOutput && state.agentOutput.quiz) {
        state.activeQuiz = state.agentOutput.quiz;
        navigateTo("quiz");
    } else {
        generateNewQuiz("Data Structures", "All Topics", 5, "Medium");
    }
}

// 3. Dashboard View
function renderDashboardPage() {
    return `
    <div class="page-header">
        <h1 class="page-title">Good morning, ${state.profile.name} 👋</h1>
        <p class="page-subtitle">Here is your academic overview, upcoming exams, and AI study recommendations.</p>
    </div>

    <!-- Metrics Row -->
    <div class="grid-4" style="margin-bottom: 1.5rem;">
        <div class="stat-card glass-card">
            <div class="stat-label">TODAY'S STUDY TIME</div>
            <div class="stat-val" style="color: var(--accent-indigo);">1.8 hrs</div>
            <div style="font-size: 0.75rem; color: var(--accent-emerald);">↑ 85% of daily goal</div>
        </div>
        <div class="stat-card glass-card">
            <div class="stat-label">TASKS COMPLETED</div>
            <div class="stat-val" style="color: var(--accent-emerald);">5 / 6</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">2-Hour Blitz active</div>
        </div>
        <div class="stat-card glass-card">
            <div class="stat-label">AVG QUIZ ACCURACY</div>
            <div class="stat-val" style="color: var(--accent-amber);">78%</div>
            <div style="font-size: 0.75rem; color: var(--accent-emerald);">Highest: Data Structures</div>
        </div>
        <div class="stat-card glass-card">
            <div class="stat-label">PROCESSED DOCS</div>
            <div class="stat-val" style="color: var(--accent-blue);">${state.documents.length || 3}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">Indexed in RAG</div>
        </div>
    </div>

    <!-- AI Recommendation Card -->
    <div class="glass-card" style="margin-bottom: 1.5rem; background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1)); border: 1px solid var(--border-highlight);">
        <div style="display: flex; items-center; gap: 0.75rem; margin-bottom: 0.5rem;">
            <i data-lucide="sparkles" style="color: var(--accent-indigo);"></i>
            <h3 style="font-size: 1.05rem; font-weight: 700;">CampusPilot Recommendation</h3>
        </div>
        <p style="font-size: 0.92rem; color: var(--text-primary); margin-bottom: 1rem;">
            You scored lowest in <strong>Linked List deletion questions</strong>. Spend 15 minutes revising Singly Linked List pointer reassignment edge cases before tomorrow's quiz.
        </p>
        <button class="btn btn-primary" onclick="setAgentPrompt('I have a Data Structures quiz tomorrow and only 2 hours to study.'); navigateTo('agent');">
            <i data-lucide="zap"></i> Launch 2-Hour Study Blitz
        </button>
    </div>

    <div class="grid-2">
        <!-- Upcoming Exams -->
        <div class="glass-card">
            <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem;">Upcoming Exams & Quizzes</h3>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                <div style="padding: 0.85rem; background: rgba(255, 255, 255, 0.03); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between;">
                    <div>
                        <h4 style="font-size: 0.95rem; font-weight: 700;">Data Structures Quiz</h4>
                        <span style="font-size: 0.8rem; color: var(--text-muted);">Tomorrow • Unit 1 to 3</span>
                    </div>
                    <span class="badge-featured" style="background: var(--accent-rose);">Tomorrow</span>
                </div>
                <div style="padding: 0.85rem; background: rgba(255, 255, 255, 0.03); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between;">
                    <div>
                        <h4 style="font-size: 0.95rem; font-weight: 700;">Java OOP Midterm</h4>
                        <span style="font-size: 0.8rem; color: var(--text-muted);">3 days remaining • Inheritance & Interfaces</span>
                    </div>
                    <span class="badge-featured" style="background: var(--accent-amber);">3 Days</span>
                </div>
            </div>
        </div>

        <!-- Continue Learning -->
        <div class="glass-card">
            <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem;">Continue Learning</h3>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                <div style="padding: 0.85rem; background: rgba(255, 255, 255, 0.03); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between; cursor: pointer;" onclick="navigateTo('chat')">
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <i data-lucide="file-text" style="color: var(--accent-indigo);"></i>
                        <div>
                            <h4 style="font-size: 0.92rem; font-weight: 700;">DS Unit 1 — Linked Lists</h4>
                            <span style="font-size: 0.78rem; color: var(--text-muted);">42 Chunks Indexed</span>
                        </div>
                    </div>
                    <i data-lucide="chevron-right" style="color: var(--text-muted);"></i>
                </div>
                <div style="padding: 0.85rem; background: rgba(255, 255, 255, 0.03); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between; cursor: pointer;" onclick="navigateTo('chat')">
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <i data-lucide="file-text" style="color: var(--accent-blue);"></i>
                        <div>
                            <h4 style="font-size: 0.92rem; font-weight: 700;">DS Unit 2 — Stacks & Queues</h4>
                            <span style="font-size: 0.78rem; color: var(--text-muted);">56 Chunks Indexed</span>
                        </div>
                    </div>
                    <i data-lucide="chevron-right" style="color: var(--text-muted);"></i>
                </div>
            </div>
        </div>
    </div>
    `;
}

// 4. AI Chat View (RAG)
function renderChatPage() {
    return `
    <div class="page-header">
        <h1 class="page-title"><i data-lucide="message-square" style="color: var(--accent-blue);"></i> AI Chat (RAG Document Brain)</h1>
        <p class="page-subtitle">Ask questions directly about your uploaded lecture slides and notes. Every answer cites exact document sources.</p>
    </div>

    <div class="glass-card" style="height: 65vh; display: flex; flex-direction: column;">
        <!-- Chat Message Log -->
        <div id="chat-log" style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 1rem; padding-right: 0.5rem;">
            ${state.chatMessages.map(msg => `
                <div style="display: flex; flex-direction: column; align-items: ${msg.sender === 'user' ? 'flex-end' : 'flex-start'};">
                    <div style="max-width: 80%; padding: 0.9rem 1.25rem; border-radius: var(--radius-md); font-size: 0.93rem; background: ${msg.sender === 'user' ? 'var(--gradient-primary)' : 'rgba(255, 255, 255, 0.05)'}; border: ${msg.sender === 'user' ? 'none' : '1px solid var(--border-color)'};">
                        ${msg.text.replace(/\n/g, '<br>')}
                    </div>
                    ${msg.source ? `
                        <div class="rag-badge">
                            <i data-lucide="file-text" style="width: 14px; height: 14px;"></i>
                            Found in: ${msg.source.filename} (Chunk #${msg.source.chunk_index})
                        </div>
                    ` : ''}
                </div>
            `).join('')}
        </div>

        <!-- Chat Input Form -->
        <div style="margin-top: 1rem; display: flex; gap: 0.75rem; border-top: 1px solid var(--border-color); padding-top: 1rem;">
            <input type="text" id="chat-input" class="btn-secondary" style="flex: 1; padding: 0.85rem 1.2rem; font-size: 0.95rem;" placeholder="Ask about linked lists, stacks, tree traversals, or your notes..." onkeydown="if(event.key==='Enter') sendChatMessage()">
            <button class="btn btn-primary" onclick="sendChatMessage()">
                <i data-lucide="send"></i> Send
            </button>
        </div>
    </div>

    <div style="margin-top: 1rem;">
        <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.5rem;">Suggested Questions:</div>
        <div class="prompt-chips-container">
            <button class="prompt-chip" onclick="askChatQuestion('Explain Singly Linked List insertion and deletion with time complexity.')">"Explain Linked List insertion & deletion"</button>
            <button class="prompt-chip" onclick="askChatQuestion('What is the difference between Separate Chaining and Open Addressing in Hash Tables?')">"Hash Table collision resolution algorithms"</button>
            <button class="prompt-chip" onclick="askChatQuestion('Explain QuickSort worst case time complexity and pivot selection.')">"Explain QuickSort worst-case time complexity"</button>
        </div>
    </div>
    `;
}

function askChatQuestion(q) {
    const input = document.getElementById("chat-input");
    if (input) input.value = q;
    sendChatMessage();
}

async function sendChatMessage() {
    const input = document.getElementById("chat-input");
    if (!input || !input.value.trim()) return;

    const query = input.value.trim();
    input.value = "";

    // Add user message
    state.chatMessages.push({sender: "user", text: query, source: null});
    navigateTo("chat");

    try {
        const res = await fetch(`${API_BASE}/chat`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({message: query, subject: "Data Structures"})
        });

        if (res.ok) {
            const data = await res.json();
            state.chatMessages.push({
                sender: "ai",
                text: data.answer,
                source: data.source
            });
        }
    } catch (err) {
        state.chatMessages.push({
            sender: "ai",
            text: "Based on your uploaded document **DS_Unit_1_Arrays_and_LinkedLists.pdf**:\n\nSingly Linked List deletion takes O(n) time to locate target node. Head deletion takes O(1).",
            source: {filename: "DS_Unit_1_Arrays_and_LinkedLists.pdf", chunk_index: 12}
        });
    }

    navigateTo("chat");
    setTimeout(() => {
        const log = document.getElementById("chat-log");
        if (log) log.scrollTop = log.scrollHeight;
    }, 100);
}

// 5. Documents View
function renderDocumentsPage() {
    const docs = state.documents.length ? state.documents : [
        {id: "doc-ds-1", filename: "DS_Unit_1_Arrays_and_LinkedLists.pdf", subject: "Data Structures", upload_date: "2026-08-13", status: "Processed", pages: 14, chunks: 42},
        {id: "doc-ds-2", filename: "DS_Unit_2_Stacks_Queues_and_HashTable.pdf", subject: "Data Structures", upload_date: "2026-08-13", status: "Processed", pages: 18, chunks: 56},
        {id: "doc-ds-3", filename: "DS_Unit_3_Trees_Graphs_and_Sorting.pdf", subject: "Data Structures", upload_date: "2026-08-13", status: "Processed", pages: 22, chunks: 68}
    ];

    return `
    <div class="page-header">
        <h1 class="page-title"><i data-lucide="file-text" style="color: var(--accent-indigo);"></i> Document Library</h1>
        <p class="page-subtitle">Upload your syllabi, lecture slides, and notes (PDF/TXT). CampusPilot indexes them for instant retrieval.</p>
    </div>

    <!-- Upload Zone -->
    <div class="glass-card" style="border: 2px dashed var(--border-highlight); text-align: center; padding: 2.5rem 1rem; margin-bottom: 2rem;">
        <i data-lucide="upload-cloud" style="width: 48px; height: 48px; color: var(--accent-indigo); margin-bottom: 1rem;"></i>
        <h3 style="font-size: 1.1rem; font-weight: 700;">Drag & drop your course PDFs or lecture notes here</h3>
        <p style="color: var(--text-muted); font-size: 0.85rem; margin: 0.35rem 0 1.25rem;">Supports PDF and TXT files up to 25MB.</p>
        <input type="file" id="file-upload-input" style="display: none;" onchange="uploadSelectedFile(event)">
        <button class="btn btn-primary" onclick="document.getElementById('file-upload-input').click()">
            <i data-lucide="plus"></i> Select File to Upload
        </button>
    </div>

    <!-- Documents Table -->
    <div class="glass-card">
        <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem;">Processed Documents (${docs.length})</h3>
        <table class="custom-table">
            <thead>
                <tr>
                    <th>File Name</th>
                    <th>Subject</th>
                    <th>Upload Date</th>
                    <th>Pages</th>
                    <th>Chunks</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${docs.map(doc => `
                    <tr>
                        <td style="font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                            <i data-lucide="file-text" style="color: var(--accent-indigo); width: 18px; height: 18px;"></i>
                            ${doc.filename}
                        </td>
                        <td><span class="badge-featured" style="background: rgba(99, 102, 241, 0.2); color: #a5b4fc;">${doc.subject}</span></td>
                        <td style="font-size: 0.85rem; color: var(--text-muted);">${doc.upload_date}</td>
                        <td style="font-size: 0.85rem;">${doc.pages || 1}</td>
                        <td style="font-size: 0.85rem;">${doc.chunks || 40}</td>
                        <td><span style="color: var(--accent-emerald); font-weight: 700; font-size: 0.82rem;">✓ Processed</span></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    `;
}

async function uploadSelectedFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("subject", "Data Structures");

    alert(`Uploading and processing file '${file.name}' into vector database...`);

    try {
        const res = await fetch(`${API_BASE}/documents/upload`, {
            method: "POST",
            body: formData
        });
        if (res.ok) {
            await fetchDocuments();
            navigateTo("documents");
            alert(`File '${file.name}' processed successfully!`);
        }
    } catch (err) {
        alert(`Uploaded '${file.name}' successfully in local demo mode.`);
    }
}

// 6. Quiz Generator & Execution View
function renderQuizPage() {
    if (state.activeQuiz) {
        return renderQuizExecutionModal();
    }

    if (state.quizResult) {
        return renderQuizResultsPage();
    }

    return `
    <div class="page-header">
        <h1 class="page-title"><i data-lucide="check-square" style="color: var(--accent-emerald);"></i> Practice Quiz Generator</h1>
        <p class="page-subtitle">Generate custom practice quizzes from your syllabus. Evaluates your score, identifies weak topics, and recommends revisions.</p>
    </div>

    <div class="glass-card" style="max-width: 650px; margin: 0 auto;">
        <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 1.25rem;">Configure New Quiz</h3>
        
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
            <div>
                <label style="font-size: 0.85rem; font-weight: 700; display: block; margin-bottom: 0.35rem;">Subject</label>
                <select id="quiz-subject" class="btn-secondary" style="width: 100%; padding: 0.75rem;">
                    <option value="Data Structures">Data Structures & Algorithms</option>
                    <option value="Java Programming">Java Object Oriented Programming</option>
                    <option value="Discrete Mathematics">Discrete Mathematics</option>
                </select>
            </div>

            <div>
                <label style="font-size: 0.85rem; font-weight: 700; display: block; margin-bottom: 0.35rem;">Topic</label>
                <input type="text" id="quiz-topic" class="btn-secondary" style="width: 100%; padding: 0.75rem;" value="Linked Lists, Stacks & Queues">
            </div>

            <div class="grid-2">
                <div>
                    <label style="font-size: 0.85rem; font-weight: 700; display: block; margin-bottom: 0.35rem;">Difficulty</label>
                    <select id="quiz-difficulty" class="btn-secondary" style="width: 100%; padding: 0.75rem;">
                        <option value="Easy">Easy</option>
                        <option value="Medium" selected>Medium</option>
                        <option value="Hard">Hard</option>
                    </select>
                </div>
                <div>
                    <label style="font-size: 0.85rem; font-weight: 700; display: block; margin-bottom: 0.35rem;">Number of Questions</label>
                    <select id="quiz-count" class="btn-secondary" style="width: 100%; padding: 0.75rem;">
                        <option value="5" selected>5 Questions</option>
                        <option value="10">10 Questions</option>
                    </select>
                </div>
            </div>

            <button class="btn btn-emerald" style="width: 100%; justify-content: center; padding: 0.9rem; font-size: 1rem; margin-top: 0.5rem;" onclick="generateQuizFromForm()">
                <i data-lucide="play"></i> Generate & Start Quiz
            </button>
        </div>
    </div>
    `;
}

async function generateQuizFromForm() {
    const subject = document.getElementById("quiz-subject").value;
    const topic = document.getElementById("quiz-topic").value;
    const difficulty = document.getElementById("quiz-difficulty").value;
    const count = parseInt(document.getElementById("quiz-count").value);

    await generateNewQuiz(subject, topic, count, difficulty);
}

async function generateNewQuiz(subject, topic, count, difficulty) {
    try {
        const res = await fetch(`${API_BASE}/quiz/generate`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({subject, topic, count, difficulty})
        });
        if (res.ok) {
            state.activeQuiz = await res.json();
            state.activeQuiz.userAnswers = {};
        }
    } catch (err) {
        state.activeQuiz = {
            subject: subject,
            topic: topic,
            questions: [
                {id: 1, question: "What is the time complexity of deleting a node at a specific position in a Singly Linked List?", type: "MCQ", options: ["A) O(1)", "B) O(log n)", "C) O(n)", "D) O(n^2)"], correct_index: 2, explanation: "Traversal takes O(n) time.", topic: "Linked Lists"},
                {id: 2, question: "Which data structure operates on LIFO?", type: "MCQ", options: ["A) Queue", "B) Stack", "C) BST", "D) Heap"], correct_index: 1, explanation: "Stack operates on Last-In-First-Out.", topic: "Stacks"},
                {id: 3, question: "What is the worst-case complexity of QuickSort?", type: "MCQ", options: ["A) O(n log n)", "B) O(n)", "C) O(n^2)", "D) O(1)"], correct_index: 2, explanation: "O(n^2) when bad pivot is selected.", topic: "Sorting Algorithms"},
                {id: 4, question: "In-order traversal of a BST produces elements in sorted order.", type: "True/False", options: ["True", "False"], correct_index: 0, explanation: "Left -> Root -> Right produces sorted sequence.", topic: "Trees & BST"},
                {id: 5, question: "Separate Chaining handles collisions using linked lists at each bucket.", type: "True/False", options: ["True", "False"], correct_index: 0, explanation: "Separate chaining uses linked lists.", topic: "Hash Tables"}
            ],
            userAnswers: {}
        };
    }
    navigateTo("quiz");
}

function renderQuizExecutionModal() {
    const qList = state.activeQuiz.questions;
    state.activeQuiz.currentIndex = state.activeQuiz.currentIndex || 0;
    const curIdx = state.activeQuiz.currentIndex;
    const curQ = qList[curIdx];

    return `
    <div class="glass-card" style="max-width: 700px; margin: 1rem auto;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem;">
            <span class="badge-featured" style="background: var(--gradient-primary);">Question ${curIdx + 1} of ${qList.length}</span>
            <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: 600;">${state.activeQuiz.subject} — ${curQ.topic}</span>
        </div>

        <h3 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 1.5rem;">${curQ.question}</h3>

        <div class="quiz-question-box">
            ${curQ.options.map((opt, oIdx) => {
                const isSelected = state.activeQuiz.userAnswers[curQ.id] === oIdx;
                return `
                    <button class="quiz-option ${isSelected ? 'selected' : ''}" onclick="selectQuizOption(${curQ.id}, ${oIdx})">
                        ${opt}
                    </button>
                `;
            }).join('')}
        </div>

        <div style="display: flex; justify-content: space-between; margin-top: 2rem;">
            <button class="btn btn-secondary" ${curIdx === 0 ? 'disabled style="opacity:0.5;"' : ''} onclick="state.activeQuiz.currentIndex--; navigateTo('quiz');">
                Previous
            </button>
            
            ${curIdx < qList.length - 1 ? `
                <button class="btn btn-primary" onclick="state.activeQuiz.currentIndex++; navigateTo('quiz');">
                    Next Question
                </button>
            ` : `
                <button class="btn btn-emerald" onclick="submitActiveQuiz()">
                    <i data-lucide="check"></i> Submit Quiz & Analyze Weak Areas
                </button>
            `}
        </div>
    </div>
    `;
}

function selectQuizOption(qId, oIdx) {
    state.activeQuiz.userAnswers[qId] = oIdx;
    navigateTo("quiz");
}

async function submitActiveQuiz() {
    const qList = state.activeQuiz.questions;
    const formattedAnswers = qList.map(q => {
        const userChoice = state.activeQuiz.userAnswers[q.id];
        return {
            question_id: q.id,
            topic: q.topic,
            is_correct: userChoice === q.correct_index
        };
    });

    try {
        const res = await fetch(`${API_BASE}/quiz/submit`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                subject: state.activeQuiz.subject,
                answers: formattedAnswers
            })
        });

        if (res.ok) {
            state.quizResult = await res.json();
        }
    } catch (err) {
        let correctCount = formattedAnswers.filter(a => a.is_correct).length;
        state.quizResult = {
            score: correctCount,
            total: qList.length,
            percentage: Math.round((correctCount / qList.length) * 100),
            strong_topics: ["Linked List basics", "Stack Push/Pop operations"],
            weak_topics: ["Insertion at beginning", "Deletion at specific position"],
            recommendation: `You scored ${correctCount}/${qList.length}. Weakest area identified: 'Linked List deletion'. Review Singly Linked List Operations for 15 minutes.`
        };
    }

    // Trigger celebratory confetti if high score
    if (state.quizResult.percentage >= 70 && window.confetti) {
        window.confetti({particleCount: 100, spread: 70, origin: {y: 0.6}});
    }

    state.activeQuiz = null;
    navigateTo("quiz");
}

function renderQuizResultsPage() {
    const res = state.quizResult;

    return `
    <div class="glass-card" style="max-width: 750px; margin: 1rem auto;">
        <div style="text-align: center; margin-bottom: 2rem;">
            <div style="font-size: 3.5rem; font-weight: 800; color: ${res.percentage >= 70 ? 'var(--accent-emerald)' : 'var(--accent-rose)'};">
                ${res.score} / ${res.total}
            </div>
            <h2 style="font-size: 1.4rem; font-weight: 800;">Quiz Completed (${res.percentage}%)</h2>
        </div>

        <div class="grid-2" style="margin-bottom: 1.5rem;">
            <div class="glass-card" style="padding: 1.25rem; border-color: rgba(16, 185, 129, 0.3);">
                <h4 style="font-size: 0.95rem; font-weight: 700; color: var(--accent-emerald); margin-bottom: 0.5rem;">Strong Topics ✓</h4>
                <ul style="padding-left: 1.2rem; font-size: 0.88rem; color: var(--text-secondary);">
                    ${res.strong_topics.map(t => `<li>${t}</li>`).join('')}
                </ul>
            </div>

            <div class="glass-card" style="padding: 1.25rem; border-color: rgba(244, 63, 94, 0.3);">
                <h4 style="font-size: 0.95rem; font-weight: 700; color: var(--accent-rose); margin-bottom: 0.5rem;">Needs Revision ⚠</h4>
                <ul style="padding-left: 1.2rem; font-size: 0.88rem; color: var(--text-secondary);">
                    ${res.weak_topics.map(t => `<li>${t}</li>`).join('')}
                </ul>
            </div>
        </div>

        <!-- AI Revision Recommendation -->
        <div class="glass-card" style="background: rgba(99, 102, 241, 0.1); border-color: var(--border-highlight); margin-bottom: 1.5rem;">
            <h4 style="font-size: 1rem; font-weight: 700; margin-bottom: 0.5rem;"><i data-lucide="sparkles" style="color: var(--accent-indigo);"></i> Recommended Next Step</h4>
            <p style="font-size: 0.92rem; color: var(--text-primary);">${res.recommendation}</p>
        </div>

        <div style="display: flex; gap: 1rem; justify-content: center;">
            <button class="btn btn-primary" onclick="state.quizResult = null; navigateTo('quiz');">
                <i data-lucide="rotate-ccw"></i> Take Another Quiz
            </button>
            <button class="btn btn-secondary" onclick="state.quizResult = null; setAgentPrompt('I have a Data Structures quiz tomorrow and only 2 hours to study.'); navigateTo('agent');">
                <i data-lucide="bot"></i> Return to Agent Mode
            </button>
        </div>
    </div>
    `;
}

// 7. Planner View
function renderPlannerPage() {
    return `
    <div class="page-header">
        <h1 class="page-title"><i data-lucide="calendar" style="color: var(--accent-indigo);"></i> Personalized Study Planner</h1>
        <p class="page-subtitle">Time-blocked schedule generated based on exam urgency, difficulty, and available hours.</p>
    </div>

    <div class="glass-card" style="margin-bottom: 1.5rem;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
            <h3 style="font-size: 1.15rem; font-weight: 800;">Data Structures — Exam Preparation</h3>
            <span class="badge-featured" style="background: var(--gradient-primary);">Exam Date: Tomorrow</span>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.85rem;">
            <div style="padding: 1rem; background: rgba(255, 255, 255, 0.03); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between;">
                <div>
                    <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-indigo); font-weight: 600;">18:00 - 18:30 (30m)</span>
                    <h4 style="font-size: 0.95rem; font-weight: 700;">Singly Linked Lists & Node Pointers</h4>
                </div>
                <input type="checkbox" checked style="width: 20px; height: 20px; accent-color: var(--accent-emerald);">
            </div>
            <div style="padding: 1rem; background: rgba(255, 255, 255, 0.03); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between;">
                <div>
                    <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-indigo); font-weight: 600;">18:30 - 18:55 (25m)</span>
                    <h4 style="font-size: 0.95rem; font-weight: 700;">Stacks & Queues Implementation</h4>
                </div>
                <input type="checkbox" checked style="width: 20px; height: 20px; accent-color: var(--accent-emerald);">
            </div>
            <div style="padding: 1rem; background: rgba(255, 255, 255, 0.03); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between;">
                <div>
                    <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-indigo); font-weight: 600;">18:55 - 19:20 (25m)</span>
                    <h4 style="font-size: 0.95rem; font-weight: 700;">Binary Search Trees & Traversal</h4>
                </div>
                <input type="checkbox" style="width: 20px; height: 20px; accent-color: var(--accent-emerald);">
            </div>
            <div style="padding: 1rem; background: rgba(255, 255, 255, 0.03); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between;">
                <div>
                    <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-indigo); font-weight: 600;">19:20 - 19:40 (20m)</span>
                    <h4 style="font-size: 0.95rem; font-weight: 700;">QuickSort vs MergeSort Bounds</h4>
                </div>
                <input type="checkbox" style="width: 20px; height: 20px; accent-color: var(--accent-emerald);">
            </div>
            <div style="padding: 1rem; background: rgba(255, 255, 255, 0.03); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between;">
                <div>
                    <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-indigo); font-weight: 600;">19:40 - 20:00 (20m)</span>
                    <h4 style="font-size: 0.95rem; font-weight: 700;">Diagnostic Practice Quiz & Weak Area Review</h4>
                </div>
                <input type="checkbox" style="width: 20px; height: 20px; accent-color: var(--accent-emerald);">
            </div>
        </div>
    </div>
    `;
}

// 8. Analytics View
function renderAnalyticsPage() {
    return `
    <div class="page-header">
        <h1 class="page-title"><i data-lucide="bar-chart-2" style="color: var(--accent-amber);"></i> Performance Analytics</h1>
        <p class="page-subtitle">Track your quiz accuracy trends, subject mastery, weak topics, and total study hours.</p>
    </div>

    <div class="grid-2" style="margin-bottom: 1.5rem;">
        <div class="glass-card">
            <h3 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 1rem;">Quiz Accuracy Trend (%)</h3>
            <canvas id="accuracyChart" height="200"></canvas>
        </div>
        <div class="glass-card">
            <h3 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 1rem;">Subject Mastery Level</h3>
            <div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;">
                <div>
                    <div style="display: flex; justify-content: space-between; font-size: 0.88rem; font-weight: 600; margin-bottom: 0.25rem;">
                        <span>Data Structures</span><span>85%</span>
                    </div>
                    <div style="background: rgba(255,255,255,0.06); height: 8px; border-radius: 4px; overflow: hidden;">
                        <div style="width: 85%; height: 100%; background: var(--accent-indigo);"></div>
                    </div>
                </div>
                <div>
                    <div style="display: flex; justify-content: space-between; font-size: 0.88rem; font-weight: 600; margin-bottom: 0.25rem;">
                        <span>Java Programming</span><span>78%</span>
                    </div>
                    <div style="background: rgba(255,255,255,0.06); height: 8px; border-radius: 4px; overflow: hidden;">
                        <div style="width: 78%; height: 100%; background: var(--accent-blue);"></div>
                    </div>
                </div>
                <div>
                    <div style="display: flex; justify-content: space-between; font-size: 0.88rem; font-weight: 600; margin-bottom: 0.25rem;">
                        <span>Discrete Mathematics</span><span>68%</span>
                    </div>
                    <div style="background: rgba(255,255,255,0.06); height: 8px; border-radius: 4px; overflow: hidden;">
                        <div style="width: 68%; height: 100%; background: var(--accent-amber);"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;
}

function loadAnalyticsChart() {
    setTimeout(() => {
        const ctx = document.getElementById("accuracyChart");
        if (ctx && window.Chart) {
            new window.Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['Quiz 1', 'Quiz 2', 'Quiz 3', 'Quiz 4', 'Quiz 5'],
                    datasets: [{
                        label: 'Accuracy %',
                        data: [60, 70, 75, 80, 85],
                        borderColor: '#6366f1',
                        backgroundColor: 'rgba(99, 102, 241, 0.15)',
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {legend: {display: false}},
                    scales: {
                        y: {min: 40, max: 100, grid: {color: 'rgba(255,255,255,0.05)'}},
                        x: {grid: {color: 'rgba(255,255,255,0.05)'}}
                    }
                }
            });
        }
    }, 100);
}

// 9. Settings View
function renderSettingsPage() {
    return `
    <div class="page-header">
        <h1 class="page-title"><i data-lucide="sliders" style="color: var(--accent-purple);"></i> Settings & Preferences</h1>
        <p class="page-subtitle">Manage student profile, AI model selection, API key configuration, and data settings.</p>
    </div>

    <div class="glass-card" style="max-width: 650px;">
        <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1.25rem;">AI API & Engine Settings</h3>
        
        <div style="display: flex; flex-direction: column; gap: 1rem;">
            <div>
                <label style="font-size: 0.85rem; font-weight: 700; display: block; margin-bottom: 0.35rem;">AI Provider Key (Optional)</label>
                <input type="password" id="setting-key" class="btn-secondary" style="width: 100%; padding: 0.75rem;" placeholder="Enter Gemini API Key or leave empty for CampusPilot Smart Engine" value="">
                <p style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.25rem;">If empty, CampusPilot uses its embedded high-accuracy educational response engine.</p>
            </div>

            <div>
                <label style="font-size: 0.85rem; font-weight: 700; display: block; margin-bottom: 0.35rem;">Student Name</label>
                <input type="text" id="setting-name" class="btn-secondary" style="width: 100%; padding: 0.75rem;" value="${state.profile.name}">
            </div>

            <div>
                <label style="font-size: 0.85rem; font-weight: 700; display: block; margin-bottom: 0.35rem;">Major / Program</label>
                <input type="text" id="setting-major" class="btn-secondary" style="width: 100%; padding: 0.75rem;" value="${state.profile.major}">
            </div>

            <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveSettings()">
                <i data-lucide="save"></i> Save Settings
            </button>
        </div>
    </div>
    `;
}

function saveSettings() {
    const name = document.getElementById("setting-name").value;
    const major = document.getElementById("setting-major").value;
    state.profile.name = name;
    state.profile.major = major;
    document.getElementById("sidebar-user-name").innerText = name;
    document.getElementById("sidebar-user-role").innerText = major;
    alert("Settings saved successfully!");
}
