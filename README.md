# Student Assignment Scheduling System
### Greedy vs Dynamic Programming

A full-stack web application that demonstrates and compares two algorithmic approaches for scheduling student assignments within deadlines.

---

## 🚀 Features

- **Greedy Algorithm** — Earliest Deadline First (EDF) scheduling
- **Dynamic Programming** — 0/1 Knapsack variant for optimal mark maximization
- **Visual Timeline** — Side-by-side timeline of both algorithms
- **Benchmark Tool** — Compare execution time and marks across different input sizes
- **Interactive Web UI** — Add assignments, run algorithms, compare results

---

## 📁 Project Structure

```
student_assignment_scheduler/
├── app.py                  # Flask application & API routes
├── requirements.txt        # Python dependencies
├── algorithms/
│   ├── __init__.py
│   ├── greedy.py           # Greedy (EDF) algorithm
│   └── dp.py               # Dynamic Programming algorithm
├── templates/
│   └── index.html          # Main HTML template
└── static/
    ├── css/style.css       # Stylesheet
    └── js/app.js           # Frontend JavaScript
```

---

## ⚙️ Setup & Run

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Run the Application

```bash
python app.py
```

### 3. Open in Browser

Navigate to: **http://127.0.0.1:5000**

---

## 🧠 Algorithms

### Greedy — Earliest Deadline First

**Strategy:** Sort assignments by deadline (ascending). Greedily schedule each assignment if it fits before its deadline.

| Property         | Value          |
|------------------|----------------|
| Time Complexity  | O(n log n)     |
| Space Complexity | O(n)           |
| Optimality       | Locally optimal |
| Speed            | Very fast      |

**Pseudocode:**
```
Sort assignments by deadline ↑
current_time ← 0
FOR each assignment a:
    IF current_time + a.duration ≤ a.deadline:
        schedule(a)
        current_time += a.duration
    ELSE:
        miss(a)
```

---

### Dynamic Programming — 0/1 Knapsack

**Strategy:** Build a 2D DP table where `dp[i][t]` = max marks using first `i` assignments within `t` time, respecting deadlines. Backtrack to find selected assignments.

| Property         | Value          |
|------------------|----------------|
| Time Complexity  | O(n × T)       |
| Space Complexity | O(n × T)       |
| Optimality       | Globally optimal |
| Speed            | Slower for large T |

**Pseudocode:**
```
T ← max deadline
dp[0..n][0..T] ← 0
FOR i = 1 to n:
    FOR t = 0 to T:
        dp[i][t] ← dp[i-1][t]           // skip assignment
        IF t ≥ duration AND t ≤ deadline:
            dp[i][t] ← max(dp[i][t],
                dp[i-1][t-duration] + marks)
BACKTRACK to find selected assignments
```

---

## 📊 API Endpoints

| Method | Route       | Description                                  |
|--------|-------------|----------------------------------------------|
| GET    | `/`         | Serve the main web interface                 |
| POST   | `/schedule` | Run both algorithms on given assignments     |
| POST   | `/compare`  | Benchmark both algorithms over various sizes |

### POST `/schedule` — Request Body
```json
{
  "assignments": [
    { "name": "Math HW", "deadline": 3, "duration": 1, "marks": 10 },
    { "name": "Essay",   "deadline": 5, "duration": 2, "marks": 20 }
  ]
}
```

### POST `/schedule` — Response
```json
{
  "greedy": { "scheduled": [...], "missed": [...], "total_marks": 30, "execution_time_ms": 0.012 },
  "dp":     { "scheduled": [...], "missed": [...], "total_marks": 30, "execution_time_ms": 0.045 }
}
```

---

## 📌 Key Observations

1. **DP always achieves optimal marks** — Greedy may miss better combinations
2. **Greedy is significantly faster** — especially for large input sizes
3. **Both agree often** — For simple datasets, Greedy finds the optimal solution too
4. **DP memory grows with deadline** — Large T values increase space usage significantly

---

## 🏫 Educational Purpose

This project was built to demonstrate:
- How algorithmic choices affect real-world outcomes
- Trade-offs between speed (greedy) and optimality (DP)
- Practical applications of CS theory to everyday student problems
