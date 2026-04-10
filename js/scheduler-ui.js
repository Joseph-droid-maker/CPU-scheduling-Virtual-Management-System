// ─── Process Table ────────────────────────────────────────────────────────────
export function addProcessRow(hasPriority = false) {
  const tbody = document.querySelector('#process-table tbody');
  const rowCount = tbody.rows.length;
  const row = tbody.insertRow(-1);

  row.innerHTML = `
    <td style="font-family:'JetBrains Mono',monospace; font-size:0.78rem; color:var(--accent);">P${rowCount + 1}</td>
    <td><input type="number" name="arrival_time[]" min="0" value="${rowCount}" required></td>
    <td><input type="number" name="burst_time[]" min="1" value="${rnd(1, 10)}" required></td>
    <td class="priority-col${hasPriority ? ' show' : ''}">
      <input type="number" name="priority[]" min="1" value="${rnd(1, 5)}" ${hasPriority ? 'required' : ''}>
    </td>
    <td>
      <button type="button" class="btn-icon danger" onclick="this.closest('tr').remove(); renumberRows();" title="Remove">
        <i class="fa-solid fa-trash-can"></i>
      </button>
    </td>
  `;
}

export function renumberRows() {
  const rows = document.querySelectorAll('#process-table tbody tr');
  rows.forEach((row, i) => {
    row.cells[0].textContent = `P${i + 1}`;
  });
}

export function getFormData() {
  const rows = document.querySelectorAll('#process-table tbody tr');
  const arrivals = [], bursts = [], priorities = [];

  rows.forEach(row => {
    arrivals.push(row.querySelector('input[name="arrival_time[]"]').value);
    bursts.push(row.querySelector('input[name="burst_time[]"]').value);
    const pInput = row.querySelector('input[name="priority[]"]');
    priorities.push(pInput ? pInput.value : '0');
  });

  return { arrivals, bursts, priorities };
}

export function togglePriorityCols(show) {
  document.querySelectorAll('.priority-col').forEach(el => {
    el.classList.toggle('show', show);
  });
}

// ─── Gantt Chart ──────────────────────────────────────────────────────────────
export function renderGanttChart(ganttData) {
  const container = document.getElementById('gantt-output');

  if (!ganttData || !ganttData.length) {
    container.innerHTML = emptyState('chart-simple', 'No Gantt data to display');
    return;
  }

  const endTime = Math.max(...ganttData.map(b => b.end));
  const blockWidth = 50; // px per unit time

  // Build blocks
  let blocksHtml = '<div class="gantt-chart">';
  ganttData.forEach(block => {
    const width = (block.end - block.start) * blockWidth;
    const isIdle = block.id === 'Idle';
    blocksHtml += `
      <div class="gantt-block${isIdle ? ' idle-block' : ''}" style="min-width:${width}px;">
        <span class="g-proc">${block.id}</span>
        <span class="g-time">${block.start}–${block.end}</span>
      </div>`;
  });
  blocksHtml += '</div>';

  // Build ruler ticks
  let rulerHtml = '<div class="gantt-ruler">';
  for (let i = 0; i <= endTime; i++) {
    rulerHtml += `<div class="gantt-tick${i === endTime ? ' last-tick' : ''}"><span>${i}</span></div>`;
  }
  rulerHtml += '</div>';

  container.innerHTML = `<div class="gantt-wrap">${blocksHtml}${rulerHtml}</div>`;
}

// ─── Results Table ────────────────────────────────────────────────────────────
export function renderResultsTable(processes, showPriority = false) {
  const container = document.getElementById('results-output');

  if (!processes || !processes.length) {
    container.innerHTML = emptyState('table', 'No results to display');
    return;
  }

  let totalTAT = 0, totalWT = 0;
  processes.forEach(p => { totalTAT += p.turnaround_time; totalWT += p.waiting_time; });
  const avgTAT = (totalTAT / processes.length).toFixed(2);
  const avgWT = (totalWT / processes.length).toFixed(2);

  const priorityHeader = showPriority ? '<th>Priority</th>' : '';
  const rows = processes.map(p => {
    const prioCell = showPriority ? `<td>${p.priority ?? '–'}</td>` : '';
    return `<tr>
      <td>${p.id}</td>
      <td>${p.arrival}</td>
      <td>${p.burst}</td>
      ${prioCell}
      <td>${p.completion_time}</td>
      <td>${p.turnaround_time}</td>
      <td>${p.waiting_time}</td>
    </tr>`;
  }).join('');

  const prioAvgCell = showPriority ? '<td>–</td>' : '';

  container.innerHTML = `
    <div class="results-wrap">
      <table class="results-table">
        <thead>
          <tr>
            <th>Process</th>
            <th>Arrival</th>
            <th>Burst</th>
            ${priorityHeader}
            <th>Completion</th>
            <th>Turnaround</th>
            <th>Waiting</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr>
            <td colspan="${showPriority ? 4 : 3}" style="text-align:right; color:var(--text-muted); font-size:0.7rem; letter-spacing:0.06em; text-transform:uppercase;">
              Averages
            </td>
            ${prioAvgCell}
            <td>–</td>
            <td>${avgTAT}</td>
            <td>${avgWT}</td>
          </tr>
        </tfoot>
      </table>
    </div>`;
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────
export function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function rnd(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function emptyState(icon, msg) {
  return `<div class="empty-state"><i class="fa-solid fa-${icon}"></i><p>${msg}</p></div>`;
}

// expose renumberRows globally (called inline from button)
window.renumberRows = renumberRows;
