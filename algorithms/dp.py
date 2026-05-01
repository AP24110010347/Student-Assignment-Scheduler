"""
Dynamic Programming Algorithm for Assignment Scheduling
---------------------------------------------------------
Strategy: 0/1 Knapsack variant with deadline constraints
- Maximizes total marks while respecting deadlines & durations
- Considers ALL valid combinations → guaranteed optimal solution
- O(n * T) time and space where T = max deadline
"""

def dp_schedule(assignments):
    """
    Schedule assignments using Dynamic Programming (Knapsack variant).

    Args:
        assignments: list of dicts with keys:
            - name (str): Assignment name
            - deadline (int): Deadline in days from now
            - duration (int): Time required in days
            - marks (int): Marks/weight of the assignment

    Returns:
        dict with:
            - scheduled: list of scheduled assignment dicts
            - missed: list of missed assignment dicts
            - total_marks: total marks achievable
    """
    n = len(assignments)
    if n == 0:
        return {'scheduled': [], 'missed': [], 'total_marks': 0}

    # Time horizon = max deadline
    T = max(a['deadline'] for a in assignments)

    # dp[i][t] = max marks using first i assignments within t time units
    dp = [[0] * (T + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        a = assignments[i - 1]
        duration = a['duration']
        deadline = a['deadline']
        marks = a['marks']

        for t in range(T + 1):
            # Don't take this assignment
            dp[i][t] = dp[i - 1][t]
            # Take this assignment if it fits within t and finishes before deadline
            if t >= duration and t <= deadline:
                take = dp[i - 1][t - duration] + marks
                if take > dp[i][t]:
                    dp[i][t] = take

    # Backtrack to find which assignments were selected
    selected_indices = set()
    t = T
    for i in range(n, 0, -1):
        if dp[i][t] != dp[i - 1][t]:
            selected_indices.add(i - 1)
            t -= assignments[i - 1]['duration']

    # Build scheduled list in chronological order
    selected = [assignments[i] for i in sorted(selected_indices,
                key=lambda idx: assignments[idx]['deadline'])]

    scheduled = []
    missed = []
    current_time = 0

    # Assign start/finish times greedily among selected (sorted by deadline)
    for a in selected:
        finish_time = current_time + a['duration']
        scheduled.append({
            **a,
            'start_time': current_time,
            'finish_time': finish_time,
            'status': 'completed'
        })
        current_time = finish_time

    selected_names = {a['name'] for a in selected}
    for a in assignments:
        if a['name'] not in selected_names:
            missed.append({
                **a,
                'status': 'missed',
                'reason': 'Not selected in optimal solution'
            })

    total_marks = dp[n][T]

    return {
        'scheduled': scheduled,
        'missed': missed,
        'total_marks': total_marks,
        'algorithm': 'Dynamic Programming (0/1 Knapsack)',
        'time_complexity': 'O(n × T)',
        'space_complexity': 'O(n × T)'
    }
