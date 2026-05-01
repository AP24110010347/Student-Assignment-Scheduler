from flask import Flask, render_template, request, jsonify
from algorithms.greedy import greedy_schedule
from algorithms.dp import dp_schedule
import time

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/schedule', methods=['POST'])
def schedule():
    data = request.get_json()
    assignments = data.get('assignments', [])

    if not assignments:
        return jsonify({'error': 'No assignments provided'}), 400

    # Run Greedy
    start = time.perf_counter()
    greedy_result = greedy_schedule(assignments)
    greedy_time = (time.perf_counter() - start) * 1000

    # Run DP
    start = time.perf_counter()
    dp_result = dp_schedule(assignments)
    dp_time = (time.perf_counter() - start) * 1000

    return jsonify({
        'greedy': {
            'scheduled': greedy_result['scheduled'],
            'missed': greedy_result['missed'],
            'total_marks': greedy_result['total_marks'],
            'completed_count': len(greedy_result['scheduled']),
            'execution_time_ms': round(greedy_time, 4)
        },
        'dp': {
            'scheduled': dp_result['scheduled'],
            'missed': dp_result['missed'],
            'total_marks': dp_result['total_marks'],
            'completed_count': len(dp_result['scheduled']),
            'execution_time_ms': round(dp_time, 4)
        }
    })

@app.route('/compare', methods=['POST'])
def compare():
    data = request.get_json()
    sizes = data.get('sizes', [5, 10, 15, 20])
    import random

    results = []
    for n in sizes:
        assignments = [
            {
                'name': f'A{i+1}',
                'deadline': random.randint(1, n),
                'duration': random.randint(1, 3),
                'marks': random.randint(5, 20)
            }
            for i in range(n)
        ]

        start = time.perf_counter()
        g = greedy_schedule(assignments)
        g_time = (time.perf_counter() - start) * 1000

        start = time.perf_counter()
        d = dp_schedule(assignments)
        d_time = (time.perf_counter() - start) * 1000

        results.append({
            'size': n,
            'greedy_time': round(g_time, 4),
            'dp_time': round(d_time, 4),
            'greedy_marks': g['total_marks'],
            'dp_marks': d['total_marks'],
            'greedy_count': len(g['scheduled']),
            'dp_count': len(d['scheduled'])
        })

    return jsonify({'results': results})

if __name__ == '__main__':
    app.run(debug=True)
