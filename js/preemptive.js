// ─── Shortest Remaining Time First (SRTF) ───────────────────────────────────
export function srtf(arrivalTimes, burstTimes) {
  const n = arrivalTimes.length;
  const processes = arrivalTimes.map((a, i) => ({
    id: `P${i + 1}`,
    arrival: parseInt(a),
    burst: parseInt(burstTimes[i]),
    remaining: parseInt(burstTimes[i]),
    completion: null,
  }));

  let time = 0, completed = 0;
  const gantt = [];
  let lastProcess = null;

  while (completed < n) {
    const ready = processes.filter(p => p.arrival <= time && p.remaining > 0);
    if (!ready.length) { time++; continue; }

    ready.sort((a, b) => a.remaining !== b.remaining
      ? a.remaining - b.remaining
      : a.arrival - b.arrival);

    const current = ready[0].id;

    if (lastProcess !== current) {
      gantt.push({ id: current, start: time, end: time + 1 });
    } else {
      gantt[gantt.length - 1].end++;
    }

    const proc = processes.find(p => p.id === current);
    proc.remaining--;
    if (proc.remaining === 0) { proc.completion = time + 1; completed++; }

    lastProcess = current;
    time++;
  }

  return buildResponse(processes, gantt, false);
}

// ─── Preemptive Priority ─────────────────────────────────────────────────────
export function priorityPreemptive(arrivalTimes, burstTimes, priorities) {
  const n = arrivalTimes.length;
  const processes = arrivalTimes.map((a, i) => ({
    id: `P${i + 1}`,
    arrival: parseInt(a),
    burst: parseInt(burstTimes[i]),
    remaining: parseInt(burstTimes[i]),
    priority: parseInt(priorities[i] ?? 0),
    completion: null,
  }));

  let time = 0, completed = 0;
  const gantt = [];
  let lastProcess = null;
  const completionMap = {};

  while (completed < n) {
    let idx = null;
    for (let i = 0; i < n; i++) {
      const p = processes[i];
      if (p.arrival > time || p.remaining === 0) continue;
      if (idx === null
        || p.priority < processes[idx].priority
        || (p.priority === processes[idx].priority && p.arrival < processes[idx].arrival)) {
        idx = i;
      }
    }

    if (idx === null) { time++; continue; }

    const current = processes[idx].id;

    if (lastProcess !== current) {
      gantt.push({ id: current, start: time, end: time + 1 });
    } else {
      gantt[gantt.length - 1].end++;
    }

    processes[idx].remaining--;
    if (processes[idx].remaining === 0) {
      completionMap[current] = time + 1;
      completed++;
    }

    lastProcess = current;
    time++;
  }

  return buildResponse(processes, gantt, true, completionMap);
}

// ─── Longest Remaining Time First (LRTF) ────────────────────────────────────
export function lrtf(arrivalTimes, burstTimes) {
  const n = arrivalTimes.length;
  const processes = arrivalTimes.map((a, i) => ({
    id: `P${i + 1}`,
    arrival: parseInt(a),
    burst: parseInt(burstTimes[i]),
    remaining: parseInt(burstTimes[i]),
    completion: null,
  }));

  let time = 0, completed = 0;
  const gantt = [];
  let lastProcess = null;

  while (completed < n) {
    const ready = processes.filter(p => p.arrival <= time && p.remaining > 0);
    if (!ready.length) { time++; continue; }

    ready.sort((a, b) => b.remaining !== a.remaining
      ? b.remaining - a.remaining
      : a.arrival - b.arrival);

    const current = ready[0].id;

    if (lastProcess !== current) {
      gantt.push({ id: current, start: time, end: time + 1 });
    } else {
      gantt[gantt.length - 1].end++;
    }

    const proc = processes.find(p => p.id === current);
    proc.remaining--;
    if (proc.remaining === 0) { proc.completion = time + 1; completed++; }

    lastProcess = current;
    time++;
  }

  return buildResponse(processes, gantt, false);
}

// ─── Round Robin ─────────────────────────────────────────────────────────────
export function roundRobin(arrivalTimes, burstTimes, quantum) {
  const n = arrivalTimes.length;
  const q = parseInt(quantum) || 2;
  const processes = arrivalTimes.map((a, i) => ({
    id: `P${i + 1}`,
    arrival: parseInt(a),
    burst: parseInt(burstTimes[i]),
    remaining: parseInt(burstTimes[i]),
    completion: null,
  }));

  let time = 0;
  const queue = [];
  const gantt = [];
  const enqueued = new Set();

  // Enqueue processes that arrive at time 0
  for (let i = 0; i < n; i++) {
    if (processes[i].arrival <= time) {
      queue.push(i);
      enqueued.add(i);
    }
  }

  while (true) {
    if (!queue.length) {
      if (processes.every(p => p.remaining === 0)) break;
      time++;
      // Enqueue any newly arrived
      for (let i = 0; i < n; i++) {
        if (processes[i].arrival <= time && processes[i].remaining > 0 && !enqueued.has(i)) {
          queue.push(i);
          enqueued.add(i);
        }
      }
      continue;
    }

    const idx = queue.shift();
    const p = processes[idx];
    const start = time;
    const execTime = Math.min(q, p.remaining);
    time += execTime;
    p.remaining -= execTime;
    gantt.push({ id: p.id, start, end: time });

    if (p.remaining === 0) p.completion = time;

    // Enqueue processes that arrived during this slice
    for (let j = 0; j < n; j++) {
      if (processes[j].arrival > start && processes[j].arrival <= time
        && processes[j].remaining > 0 && !enqueued.has(j)) {
        queue.push(j);
        enqueued.add(j);
      }
    }

    if (p.remaining > 0) queue.push(idx);
  }

  return buildResponse(processes, gantt, false);
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function buildResponse(processes, gantt, hasPriority, completionMap = null) {
  return {
    gantt,
    processes: processes.map(p => {
      const ct = completionMap ? completionMap[p.id] : p.completion;
      const tat = ct - p.arrival;
      const wt = tat - p.burst;
      const result = { id: p.id, arrival: p.arrival, burst: p.burst, completion_time: ct, turnaround_time: tat, waiting_time: wt };
      if (hasPriority) result.priority = p.priority;
      return result;
    })
  };
}
