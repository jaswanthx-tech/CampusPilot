import sqlite3
import json
from datetime import datetime, timezone

DB_PATH = "campuspilot.db"

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Documents table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        subject TEXT NOT NULL,
        upload_date TEXT NOT NULL,
        status TEXT NOT NULL,
        pages INTEGER DEFAULT 1,
        chunks INTEGER DEFAULT 1,
        content TEXT NOT NULL
    )
    ''')

    # Profile table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        name TEXT NOT NULL,
        major TEXT NOT NULL,
        year TEXT NOT NULL,
        subjects TEXT NOT NULL
    )
    ''')

    # Quiz history table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS quiz_history (
        id TEXT PRIMARY KEY,
        timestamp TEXT NOT NULL,
        subject TEXT NOT NULL,
        topic TEXT NOT NULL,
        score INTEGER NOT NULL,
        total INTEGER NOT NULL,
        strong_topics TEXT NOT NULL,
        weak_topics TEXT NOT NULL,
        recommendation TEXT NOT NULL
    )
    ''')

    # Study plans table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS study_plans (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        title TEXT NOT NULL,
        subject TEXT NOT NULL,
        total_minutes INTEGER NOT NULL,
        schedule TEXT NOT NULL
    )
    ''')

    # Seed Default Profile if empty
    cursor.execute("SELECT COUNT(*) FROM profile")
    if cursor.fetchone()[0] == 0:
        cursor.execute('''
        INSERT INTO profile (id, name, major, year, subjects)
        VALUES (1, 'Alex Rivers', 'Computer Science', 'Junior (Year 3)', '["Data Structures", "Java Programming", "Discrete Mathematics", "Operating Systems"]')
        ''')

    # Seed Sample Academic Content for Data Structures if empty
    cursor.execute("SELECT COUNT(*) FROM documents")
    if cursor.fetchone()[0] == 0:
        sample_documents = [
            {
                "id": "doc-ds-1",
                "filename": "DS_Unit_1_Arrays_and_LinkedLists.pdf",
                "subject": "Data Structures",
                "upload_date": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M"),
                "status": "Processed",
                "pages": 14,
                "chunks": 42,
                "content": """
                DATA STRUCTURES & ALGORITHMS - UNIT 1: ARRAYS & LINKED LISTS
                
                1. Arrays:
                An array is a linear data structure containing a contiguous block of memory elements of the same data type.
                - Access by index: O(1) time complexity.
                - Insertion & Deletion at end: O(1) amortized, at beginning/middle: O(n) due to shifting.
                
                2. Singly Linked List:
                A sequence of nodes where each node contains a data element and a 'next' pointer pointing to the node.
                - Access time: O(n) because sequential traversal is required from head.
                - Insertion at head (beginning): O(1) by updating head reference: new_node.next = head; head = new_node.
                - Insertion at tail: O(1) with tail pointer, O(n) without.
                - Deletion at beginning: O(1) by head = head.next.
                - Deletion at specific position / key: O(n) to find target node and update previous node's next pointer: prev.next = current.next. Common edge cases include deleting head node or deleting non-existent node.
                
                3. Doubly Linked List:
                Nodes maintain both 'next' and 'prev' pointers, allowing bidirectional traversal.
                - Insertion/Deletion: requires updating both next and prev pointers of adjacent nodes.
                """
            },
            {
                "id": "doc-ds-2",
                "filename": "DS_Unit_2_Stacks_Queues_and_HashTable.pdf",
                "subject": "Data Structures",
                "upload_date": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M"),
                "status": "Processed",
                "pages": 18,
                "chunks": 56,
                "content": """
                DATA STRUCTURES & ALGORITHMS - UNIT 2: STACKS, QUEUES & HASH TABLES
                
                1. Stacks:
                LIFO (Last In First Out) structure. Main operations: push(x), pop(), peek()/top(), isEmpty().
                - Implementation using array or singly linked list. All primary operations take O(1) time.
                - Applications: Function call stack/recursion, expression evaluation (Infix to Postfix), undo/redo.
                
                2. Queues:
                FIFO (First In First Out) structure. Operations: enqueue(x), dequeue(), front(), isEmpty().
                - Circular Queue: Uses modular arithmetic (rear = (rear + 1) % capacity) to eliminate element shifting.
                - Double-Ended Queue (Deque): Allows insertion and deletion at both ends in O(1).
                
                3. Hash Tables:
                Maps keys to values using a hash function.
                - Average lookup, insertion, deletion: O(1). Worst case: O(n) when hash collisions accumulate.
                - Collision Resolution Strategies:
                  a) Separate Chaining: Each bucket holds a linked list of entries.
                  b) Open Addressing: Linear Probing (hash + i), Quadratic Probing (hash + i^2), Double Hashing.
                """
            },
            {
                "id": "doc-ds-3",
                "filename": "DS_Unit_3_Trees_Graphs_and_Sorting.pdf",
                "subject": "Data Structures",
                "upload_date": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M"),
                "status": "Processed",
                "pages": 22,
                "chunks": 68,
                "content": """
                DATA STRUCTURES & ALGORITHMS - UNIT 3: TREES, GRAPHS & SORTING ALGORITHMS
                
                1. Binary Search Trees (BST):
                Hierarchical tree structure where left sub-tree values < node value < right sub-tree values.
                - Search, Insert, Delete: O(log n) average, O(n) worst-case (skewed tree).
                - Traversals: In-order (Left-Root-Right: gives sorted order), Pre-order (Root-Left-Right), Post-order (Left-Right-Root).
                
                2. Sorting Algorithms:
                - QuickSort: Divide and conquer using a pivot element. Average time complexity O(n log n), worst case O(n^2). Space complexity O(log n).
                - MergeSort: Stable divide & conquer algorithm. Guaranteed O(n log n) time complexity. Requires O(n) auxiliary space.
                - HeapSort: Uses binary min/max heap. In-place O(n log n) time complexity.
                
                3. Graph Algorithms:
                - Breadth-First Search (BFS): Uses Queue data structure. Finds shortest path in unweighted graphs.
                - Depth-First Search (DFS): Uses Stack / Recursion. Used for cycle detection and topological sorting.
                - Dijkstra's Algorithm: Greedy algorithm for single-source shortest path with non-negative edge weights using Priority Queue.
                """
            }
        ]
        
        for doc in sample_documents:
            cursor.execute('''
            INSERT INTO documents (id, filename, subject, upload_date, status, pages, chunks, content)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (doc['id'], doc['filename'], doc['subject'], doc['upload_date'], doc['status'], doc['pages'], doc['chunks'], doc['content']))

        # Seed initial quiz history entry for Alex
        cursor.execute('''
        INSERT INTO quiz_history (id, timestamp, subject, topic, score, total, strong_topics, weak_topics, recommendation)
        VALUES ('q-sample-1', ?, 'Data Structures', 'Linked Lists & Stacks', 7, 10, 
                '["Linked List traversal", "Stack Push/Pop"]', 
                '["Insertion at beginning", "Deletion at specific position"]',
                'Review Singly Linked List Deletion Operations for 15-20 minutes.')
        ''', (datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M"),))

    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")
