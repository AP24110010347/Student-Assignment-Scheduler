/* ============================================================
   Assignment Scheduler — Frontend Logic
   ============================================================ */

let assignments = [];
let chartTime = null, chartMarks = null;

// ==================== TAB NAVIGATION ====================
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
  });
});

document.querySelectorAll('.algo-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.algo-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.algo-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`algo-${tab.dataset.algo}`).classList.add('active');
  });
});

// ==================== SAMPLE DATA ====================
function loadSample() {
  assignments = [
    { name: 'Math Homework', deadline: 3, duration: 1, marks: 10 },
    { name: 'Physics Lab Report', deadline: 5, duration: 3, marks: 25 },
    { name: 'Essay Draft', deadline: 4, duration: 2, marks: 20 },
    { name: 'Programming Assignment', deadline: 6, duration: 3, marks: 30 },
    { name: 'Chemistry Quiz', deadline: 2, duration: 1, marks: 15 },
    { name: 'History Reading', deadline: 7, duration: 2, marks: 12 },
  ];
  renderList();
}

function clearAll() {
  assignments = [];
  renderList();
  document.getElementById('resultsPanel').style.display = 'none';
  document.getElementById('timelinePanel').style.display = 'none';
}

// ==================== ADD ASSIGNMENT ====================
function addAssignment() {
  const name = document.getElementById('aName').value.trim();
  const deadline = parseInt(document.getElementById('aDeadline').value);
  const duration = parseInt(document.getElementById('aDuration').value);
  const marks = parseInt(document.getElementById('aMarks').value);

  if (!name || isNaN(deadline) || isNaN(duration) || isNaN(marks)) {
    alert('Please fill all fields correctly.');
    return;
  }
  if (duration > deadline) {
    alert('Duration cannot exceed deadline.');
    return;
  }
  if (deadline < 1 || duration < 1 || marks < 1) {
    alert('All values must be at least 1.');
    return;
  }

  assignments.push({ name, deadline, duration, marks });
  document.getElementById('aName').value = '';
  document.getElementById('aDeadline').value = '';
  document.getElementById('aDuration').value = '';
  document.getElementById('aMarks').value = '';
  renderList();
}

// Allow Enter key
document.getElementById('aName').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('aDeadline').focus(); });
document.getElementById('aDeadline').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('aDuration').focus(); });
document.getElementById('aDuration').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('aMarks').focus(); });
document.getElementById('aMarks').addEventListener('keydown', e => { if (e.key === 'Enter') addAssignment(); });

function removeAssignment(idx) {
  assignments.splice(idx, 1);
  renderList();
}

function renderList() {
  const list = document.getElementById('assignmentList');
  const runBtn = document.getElementById('runBtn');

  if (assignments.length === 0) {
    list.innerHTML = '<div class="empty-state">No assignments yet. Add some above!</div>';
    runBtn.disabled = true;
    return;
  }

  runBtn.disabled = false;
  list.innerHTML = assignments.map((a, i) => `
    <div class="assignment-item">
      <div>
        <div class="a-name">${escHtml(a.name)}</div>
        <div class="a-meta">
          <span class="deadline-chip">📅 Deadline: Day ${a.deadline}</span>
          <span class="dur-chip">⏱ Duration: ${a.duration}d</span>
          <span class="marks-chip">⭐ ${a.marks} marks</span>
        </div>
      </div>
      <button class="remove-btn" onclick="removeAssignment(${i})" title="Remove">✕</button>
    </div>
  `).join('');
}

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ==================== RUN SCHEDULE ====================
async function runSchedule() {
  const btn = document.getElementById('runBtn');
  btn.textContent = '⏳ Running…';
  btn.disabled = true;

  try {
    const res = await fetch('/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignments })
    });
    const data = await res.json();
    if (data.error) { alert(data.error); return; }

    renderResults(data);
    renderTimeline(data);
    document.getElementById('resultsPanel').style.display = '';
    document.getElementById('timelinePanel').style.display = '';
    document.getElementById('resultsPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    alert('Error: ' + err.message);
  } finally {
    btn.textContent = '▶ Run Scheduling Algorithms';
    btn.disabled = false;
  }
}

// ==================== RENDER RESULTS ====================
function renderResults(data) {
  renderAlgoPanel('greedy', data.greedy, '#f59e0b');
  renderAlgoPanel('dp', data.dp, '#38bdf8');
  renderDiff(data);
}

function renderAlgoPanel(algo, result, color) {
  const el = document.getElementById(`algo-${algo}`);
  const label = algo === 'greedy' ? '⚡ Greedy' : '🧠 Dynamic Programming';

  el.innerHTML = `
    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-val" style="color:${color}">${result.total_marks}</div>
        <div class="stat-lbl">Total Marks</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" style="color:${color}">${result.completed_count}</div>
        <div class="stat-lbl">Completed</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" style="color:${color}">${result.execution_time_ms}ms</div>
        <div class="stat-lbl">Exec Time</div>
      </div>
    </div>

    <div class="result-section-title">✅ Scheduled (${result.scheduled.length})</div>
    <div class="result-items">
      ${result.scheduled.map(a => `
        <div class="result-item done">
          <div>
            <div class="r-name">${escHtml(a.name)}</div>
            <div class="r-meta">Day ${a.start_time} → Day ${a.finish_time} | Deadline: Day ${a.deadline}</div>
          </div>
          <span class="r-marks">+${a.marks} pts</span>
        </div>
      `).join('') || '<div class="empty-state">None</div>'}
    </div>

    <div class="result-section-title">❌ Missed (${result.missed.length})</div>
    <div class="result-items">
      ${result.missed.map(a => `
        <div class="result-item missed">
          <div>
            <div class="r-name">${escHtml(a.name)}</div>
            <div class="r-meta">${a.reason || 'Not scheduled'}</div>
          </div>
          <span class="r-marks">-${a.marks} pts</span>
        </div>
      `).join('') || '<div class="empty-state">None missed 🎉</div>'}
    </div>
  `;
}

function renderDiff(data) {
  const el = document.getElementById('algo-diff');
  const g = data.greedy, d = data.dp;
  const allNames = [...new Set([
    ...g.scheduled.map(a => a.name),
    ...g.missed.map(a => a.name),
  ])];

  const gScheduled = new Set(g.scheduled.map(a => a.name));
  const dScheduled = new Set(d.scheduled.map(a => a.name));

  const marksDiff = d.total_marks - g.total_marks;
  const timeDiff = d.execution_time_ms - g.execution_time_ms;

  el.innerHTML = `
    <div class="stats-row">
      <div class="stat-card"><div class="stat-val" style="color:#f59e0b">${g.total_marks}</div><div class="stat-lbl">Greedy Marks</div></div>
      <div class="stat-card"><div class="stat-val" style="color:#38bdf8">${d.total_marks}</div><div class="stat-lbl">DP Marks</div></div>
      <div class="stat-card"><div class="stat-val" style="color:${marksDiff > 0 ? '#22c55e' : marksDiff < 0 ? '#ef4444' : '#6b7280'}">${marksDiff >= 0 ? '+' : ''}${marksDiff}</div><div class="stat-lbl">DP Advantage</div></div>
    </div>
    <div class="stats-row">
      <div class="stat-card"><div class="stat-val" style="color:#f59e0b">${g.execution_time_ms}ms</div><div class="stat-lbl">Greedy Time</div></div>
      <div class="stat-card"><div class="stat-val" style="color:#38bdf8">${d.execution_time_ms}ms</div><div class="stat-lbl">DP Time</div></div>
      <div class="stat-card"><div class="stat-val" style="color:${timeDiff < 0 ? '#22c55e' : '#ef4444'}">${timeDiff >= 0 ? '+' : ''}${timeDiff.toFixed(4)}ms</div><div class="stat-lbl">DP Overhead</div></div>
    </div>
    <div class="result-section-title" style="margin-top:1rem">Assignment-by-Assignment Comparison</div>
    <div class="diff-row">
      <div class="diff-cell diff-head">Assignment</div>
      <div class="diff-cell diff-head">⚡ Greedy</div>
      <div class="diff-cell diff-head">🧠 DP</div>
    </div>
    ${allNames.map(name => {
      const inG = gScheduled.has(name);
      const inD = dScheduled.has(name);
      return `
        <div class="diff-row">
          <div class="diff-cell diff-assignment">${escHtml(name)}</div>
          <div class="diff-cell diff-g">${inG ? '✅ Done' : '❌ Missed'}</div>
          <div class="diff-cell diff-d">${inD ? '✅ Done' : '❌ Missed'}</div>
        </div>
      `;
    }).join('')}
  `;
}

// ==================== TIMELINE ====================
function renderTimeline(data) {
  const wrap = document.getElementById('timelineWrap');
  const T = Math.max(
    ...data.greedy.scheduled.map(a => a.finish_time),
    ...data.dp.scheduled.map(a => a.finish_time),
    1
  );

  const gScheduled = new Map(data.greedy.scheduled.map(a => [a.name, a]));
  const dScheduled = new Map(data.dp.scheduled.map(a => [a.name, a]));

  const allNames = [...new Set([
    ...data.greedy.scheduled.map(a => a.name),
    ...data.dp.scheduled.map(a => a.name),
  ])];

  wrap.innerHTML = `
    <div class="timeline-track">
      ${allNames.map(name => {
        const g = gScheduled.get(name);
        const d = dScheduled.get(name);

        let barHtml = '';
        const pct = v => `${(v / T * 100).toFixed(2)}%`;

        if (g && d && g.start_time === d.start_time && g.finish_time === d.finish_time) {
          barHtml = `<div class="bar-segment bar-both" style="left:${pct(g.start_time)};width:${pct(g.finish_time - g.start_time)}">${escHtml(name)}</div>`;
        } else {
          if (g) barHtml += `<div class="bar-segment bar-greedy" style="left:${pct(g.start_time)};width:${pct(g.finish_time - g.start_time)};top:0;height:50%" title="Greedy: Day ${g.start_time}→${g.finish_time}"></div>`;
          if (d) barHtml += `<div class="bar-segment bar-dp" style="left:${pct(d.start_time)};width:${pct(d.finish_time - d.start_time)};top:50%;height:50%" title="DP: Day ${d.start_time}→${d.finish_time}"></div>`;
        }

        return `
          <div class="timeline-row">
            <div class="timeline-label">${escHtml(name)}</div>
            <div class="timeline-bar-area">${barHtml}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// ==================== BENCHMARK ====================
let timeChart = null, marksChart = null;

async function runBenchmark() {
  document.getElementById('benchLoader').style.display = '';
  document.getElementById('chartGrid').style.display = 'none';
  document.getElementById('benchTable').innerHTML = '';

  try {
    const res = await fetch('/compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sizes: [5, 10, 15, 20, 30, 50] })
    });
    const data = await res.json();
    renderBenchmark(data.results);
  } catch (err) {
    alert('Benchmark error: ' + err.message);
  } finally {
    document.getElementById('benchLoader').style.display = 'none';
  }
}

function renderBenchmark(results) {
  document.getElementById('chartGrid').style.display = '';

  const labels = results.map(r => `n=${r.size}`);
  const gTimes = results.map(r => r.greedy_time);
  const dTimes = results.map(r => r.dp_time);
  const gMarks = results.map(r => r.greedy_marks);
  const dMarks = results.map(r => r.dp_marks);

  const chartDefaults = {
    responsive: true,
    plugins: { legend: { labels: { color: '#e8eaf6', font: { family: 'Space Mono', size: 11 } } } },
    scales: {
      x: { ticks: { color: '#6b7280' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#6b7280' }, grid: { color: 'rgba(255,255,255,0.05)' } }
    }
  };

  if (timeChart) timeChart.destroy();
  if (marksChart) marksChart.destroy();

  timeChart = new Chart(document.getElementById('chartTime'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: '⚡ Greedy (ms)', data: gTimes, borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.1)', tension: 0.4, pointRadius: 5 },
        { label: '🧠 DP (ms)', data: dTimes, borderColor: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.1)', tension: 0.4, pointRadius: 5 }
      ]
    },
    options: { ...chartDefaults, plugins: { ...chartDefaults.plugins, title: { display: true, text: 'Execution Time Comparison', color: '#e8eaf6' } } }
  });

  marksChart = new Chart(document.getElementById('chartMarks'), {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: '⚡ Greedy Marks', data: gMarks, backgroundColor: 'rgba(245,158,11,0.6)', borderColor: '#f59e0b', borderWidth: 1 },
        { label: '🧠 DP Marks', data: dMarks, backgroundColor: 'rgba(56,189,248,0.6)', borderColor: '#38bdf8', borderWidth: 1 }
      ]
    },
    options: { ...chartDefaults, plugins: { ...chartDefaults.plugins, title: { display: true, text: 'Marks Achieved Comparison', color: '#e8eaf6' } } }
  });

  document.getElementById('benchTable').innerHTML = `
    <table class="bench-table">
      <thead>
        <tr>
          <th>N</th>
          <th>⚡ Greedy Time</th>
          <th>🧠 DP Time</th>
          <th>⚡ Greedy Marks</th>
          <th>🧠 DP Marks</th>
          <th>DP Advantage</th>
        </tr>
      </thead>
      <tbody>
        ${results.map(r => {
          const adv = r.dp_marks - r.greedy_marks;
          return `
            <tr>
              <td>${r.size}</td>
              <td class="greedy-val">${r.greedy_time}ms</td>
              <td class="dp-val">${r.dp_time}ms</td>
              <td class="greedy-val">${r.greedy_marks}</td>
              <td class="dp-val">${r.dp_marks}</td>
              <td class="${adv > 0 ? 'winner dp-val' : adv < 0 ? 'winner greedy-val' : ''}">${adv >= 0 ? '+' : ''}${adv} pts</td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}
