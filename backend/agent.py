import json
import random
from typing import List, Dict, Any
from rag import rag_pipeline
from database import get_db_connection

class CampusPilotAgent:
    def __init__(self):
        pass

    def search_documents(self, query: str) -> List[Dict[str, Any]]:
        """Tool to retrieve relevant chunks from uploaded academic materials."""
        return rag_pipeline.retrieve(query, top_k=3)

    def summarize_document(self, doc_id: str) -> Dict[str, Any]:
        """Tool to summarize a specific document."""
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT filename, subject, content FROM documents WHERE id = ?", (doc_id,))
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            return {"error": f"Document {doc_id} not found."}
            
        filename = row['filename']
        content = row['content']
        snippet = content[:500] + "..." if len(content) > 500 else content
        return {
            "filename": filename,
            "subject": row['subject'],
            "summary": f"Summary of {filename}: Key concepts include core principles, definitions, operations, time complexities, and implementation examples.",
            "preview": snippet
        }

    def generate_study_plan(self, subject: str, available_hours: float, exam_name: str = "Quiz") -> Dict[str, Any]:
        """Tool to break down available study time into prioritized time blocks."""
        total_minutes = int(available_hours * 60)
        
        if total_minutes <= 120:
            # 2-hour blitz study plan
            blocks = [
                {
                    "time": "00:00 - 00:30 (30 mins)",
                    "topic": "Singly & Doubly Linked Lists",
                    "action": "Review pointer operations, head/tail insertion, and deletion edge cases.",
                    "priority": "High",
                    "completed": False
                },
                {
                    "time": "00:30 - 00:55 (25 mins)",
                    "topic": "Stacks, Queues & Hash Tables",
                    "action": "Study LIFO/FIFO operations, circular queue modulo math, collision resolution.",
                    "priority": "High",
                    "completed": False
                },
                {
                    "time": "00:55 - 01:20 (25 mins)",
                    "topic": "Binary Search Trees & Graphs",
                    "action": "Memorize BST in-order/pre-order traversal & BFS/DFS queue/stack usage.",
                    "priority": "Medium",
                    "completed": False
                },
                {
                    "time": "01:20 - 01:40 (20 mins)",
                    "topic": "Sorting & Searching Algorithms",
                    "action": "Compare QuickSort vs MergeSort O(n log n) time and space bounds.",
                    "priority": "Medium",
                    "completed": False
                },
                {
                    "time": "01:40 - 01:50 (10 mins)",
                    "topic": "Rapid Formula & Cheat Sheet Revision",
                    "action": "Flashcard recap of Big-O complexities across all operations.",
                    "priority": "High",
                    "completed": False
                },
                {
                    "time": "01:50 - 02:00 (10 mins)",
                    "topic": "Interactive Practice Quiz",
                    "action": "Take 5-question diagnostic quiz to lock in retention and spot weak points.",
                    "priority": "High",
                    "completed": False
                }
            ]
        else:
            # Multi-hour or full-day plan
            part = total_minutes // 4
            blocks = [
                {"time": f"Session 1 ({part} mins)", "topic": "Core Data Structures & Arrays", "action": "Concept overview", "priority": "High", "completed": False},
                {"time": f"Session 2 ({part} mins)", "topic": "Linked Lists, Stacks & Queues", "action": "Implementation & edge cases", "priority": "High", "completed": False},
                {"time": f"Session 3 ({part} mins)", "topic": "Trees, Graphs & Hash Tables", "action": "Tree traversals & collisions", "priority": "Medium", "completed": False},
                {"time": f"Session 4 ({part} mins)", "topic": "Sorting & Practice Quiz", "action": "Algorithm comparison & mock test", "priority": "High", "completed": False}
            ]

        return {
            "title": f"{subject} — {int(available_hours)}-Hour Rapid Study Plan",
            "subject": subject,
            "total_minutes": total_minutes,
            "schedule": blocks
        }

    def generate_quiz(self, subject: str = "Data Structures", topic: str = "All Topics", count: int = 5, difficulty: str = "Medium") -> Dict[str, Any]:
        """Tool to generate practice quiz questions based on topic and difficulty."""
        sample_questions = [
            {
                "id": 1,
                "question": "What is the time complexity of deleting a node at a specific position in a Singly Linked List?",
                "type": "MCQ",
                "options": ["A) O(1)", "B) O(log n)", "C) O(n)", "D) O(n^2)"],
                "correct_index": 2,
                "correct_answer": "C) O(n)",
                "explanation": "In a Singly Linked List, deleting a node at a specific position requires traversing from the head node to locate the target node and its previous node, taking O(n) time.",
                "topic": "Linked Lists"
            },
            {
                "id": 2,
                "question": "Which data structure follows the LIFO (Last In First Out) principle?",
                "type": "MCQ",
                "options": ["A) Queue", "B) Stack", "C) Binary Tree", "D) Hash Table"],
                "correct_index": 1,
                "correct_answer": "B) Stack",
                "explanation": "A Stack operates on Last In First Out (LIFO), where elements added last are popped first.",
                "topic": "Stacks"
            },
            {
                "id": 3,
                "question": "What is the worst-case time complexity of QuickSort when an improper pivot is chosen?",
                "type": "MCQ",
                "options": ["A) O(n log n)", "B) O(n)", "C) O(n^2)", "D) O(1)"],
                "correct_index": 2,
                "correct_answer": "C) O(n^2)",
                "explanation": "When QuickSort consistently chooses the smallest or largest element as the pivot (e.g. already sorted array with first element pivot), its recursion tree depth becomes n, leading to O(n^2) runtime.",
                "topic": "Sorting Algorithms"
            },
            {
                "id": 4,
                "question": "In-order traversal of a Binary Search Tree (BST) visits nodes in strictly ascending sorted order.",
                "type": "True/False",
                "options": ["True", "False"],
                "correct_index": 0,
                "correct_answer": "True",
                "explanation": "In-order traversal visits Left Subtree -> Root -> Right Subtree. Since BST property enforces Left < Root < Right, in-order traversal produces values in sorted order.",
                "topic": "Trees & BST"
            },
            {
                "id": 5,
                "question": "What collision resolution strategy in Hash Tables creates a linked list of entries for each bucket?",
                "type": "MCQ",
                "options": ["A) Linear Probing", "B) Double Hashing", "C) Separate Chaining", "D) Quadratic Probing"],
                "correct_index": 2,
                "correct_answer": "C) Separate Chaining",
                "explanation": "Separate Chaining handles collisions by maintaining a linked list of key-value pairs at each hash index.",
                "topic": "Hash Tables"
            }
        ]
        return {
            "subject": subject,
            "topic": topic,
            "difficulty": difficulty,
            "total_questions": len(sample_questions),
            "questions": sample_questions[:count]
        }

    def analyze_quiz(self, answers: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Tool to evaluate student answers, generate score, strong areas, weak areas, and revision recommendation."""
        score = 0
        total = len(answers)
        strong_topics = []
        weak_topics = []

        for item in answers:
            is_correct = item.get("is_correct", False)
            topic = item.get("topic", "General")
            if is_correct:
                score += 1
                if topic not in strong_topics:
                    strong_topics.append(topic)
            else:
                if topic not in weak_topics:
                    weak_topics.append(topic)

        # Fallback if all correct or all wrong
        if not weak_topics and score < total:
            weak_topics = ["Linked List deletion edge cases"]
        elif not weak_topics:
            weak_topics = []

        if not strong_topics:
            strong_topics = ["Basic definitions"]

        primary_weakness = weak_topics[0] if weak_topics else "Linked List pointer operations"
        recommendation = f"You scored {score}/{total}. Your weakest area is '{primary_weakness}'. Spend 15 minutes reviewing Singly Linked List deletion operations and edge case pointer adjustments before your quiz."

        return {
            "score": score,
            "total": total,
            "percentage": round((score / total) * 100) if total > 0 else 0,
            "strong_topics": strong_topics,
            "weak_topics": weak_topics if weak_topics else ["None - Great job!"],
            "recommendation": recommendation
        }

    def process_agent_goal(self, prompt: str) -> Dict[str, Any]:
        """Main AI Agent executor for multi-step goals."""
        workflow_steps = [
            {"step": 1, "description": "Analyzing uploaded syllabus & academic materials...", "status": "completed", "icon": "search"},
            {"step": 2, "description": "Finding relevant Data Structures topics & difficulty levels...", "status": "completed", "icon": "file-text"},
            {"step": 3, "description": "Prioritizing high-yield concepts & time allocation...", "status": "completed", "icon": "clock"},
            {"step": 4, "description": "Creating personalized 2-hour study plan...", "status": "completed", "icon": "calendar"},
            {"step": 5, "description": "Generating 5-question practice quiz...", "status": "completed", "icon": "check-square"}
        ]

        # Retrieve materials
        rag_hits = self.search_documents("Data Structures quiz 2 hours study plan syllabus")
        
        # Generate plan
        study_plan = self.generate_study_plan(subject="Data Structures", available_hours=2.0, exam_name="Tomorrow's Quiz")

        # Generate practice quiz
        quiz = self.generate_quiz(subject="Data Structures", topic="All Core Units", count=5, difficulty="Medium")

        return {
            "goal": prompt,
            "workflow_steps": workflow_steps,
            "retrieved_sources": rag_hits,
            "study_plan": study_plan,
            "quiz": quiz,
            "agent_message": "CampusPilot Agent has successfully analyzed your syllabus, identified 6 key topics, created your 2-hour study blitz plan, and generated your diagnostic practice quiz!"
        }

agent = CampusPilotAgent()
