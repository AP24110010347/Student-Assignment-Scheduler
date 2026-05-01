"""
Greedy Algorithm for Assignment Scheduling
------------------------------------------
Strategy: Earliest Deadline First (EDF)
- Sort assignments by deadline (ascending)
- Greedily pick assignments that fit within the timeline
- Fast O(n log n) approach, but may miss optimal mark combinations
"""

def greedy_schedule(assignments):
    """
    Schedule assignments using Earliest Deadline First greedy strategy.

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
    # Sort by deadline (earliest first), break ties by duration (shorter first)
    sorted_assignments = sorted(assignments, key=lambda x: (x['deadline'], x['duration']))

    current_time = 0
    scheduled = []
    missed = []

    for assignment in sorted_assignments:
        finish_time = current_time + assignment['duration']
        if finish_time <= assignment['deadline']:
            scheduled.append({
                **assignment,
                'start_time': current_time,
                'finish_time': finish_time,
                'status': 'completed'
            })
            current_time = finish_time
        else:
            missed.append({
                **assignment,
                'status': 'missed',
                'reason': f"Would finish at day {current_time + assignment['duration']}, deadline is day {assignment['deadline']}"
            })

    total_marks = sum(a['marks'] for a in scheduled)

    return {
        'scheduled': scheduled,
        'missed': missed,
        'total_marks': total_marks,
        'algorithm': 'Greedy (Earliest Deadline First)',
        'time_complexity': 'O(n log n)',
        'space_complexity': 'O(n)'
    }
