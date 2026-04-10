// ─── First Come First Serve (FCFS) ───────────────────────────────────────────
export function fcfs(arrivalTimes, burstTimes) {
  const n = arrivalTimes.length;
  const processes = arrivalTimes.map((a, i) => ({
    id: `P${i + 1}`,
    arrival: parseInt(a),
    burst: parseInt(burstTimes[i]),
  }));

  // Stable sort by arrival time
  processes.sort((a, b) => a.arrival !== b.arrival ? a.arrival - b.arrival : 0);

  let time = 0;
  const gantt = [];
  const result = [];

  for (const p of processes) {
    const start = Math.max(time, p.arrival);

    // Insert idle block if CPU was free
    if (gantt.length && start > gantt[gantt.length - 1].end) {
      gantt.push({ id: 'Idle', start: gantt[gantt.length - 1].end, end: start });
    }

    const end = start + p.burst;
    gantt.push({ id: p.id, start, end });

    result.push({
      id: p.id,
      arrival: p.arrival,
      burst: p.burst,
      completion_time: end,
      turnaround_time: end - p.arrival,
      waiting_time: end - p.arrival - p.burst,
    });

    time = end;
  }

  // Re-order result to match original process order (P1, P2, ...)
  result.sort((a, b) => {
    const numA = parseInt(a.id.slice(1));
    const numB = parseInt(b.id.slice(1));
    return numA - numB;
  });

  return { gantt, processes: result };
}

// ─── Shortest Job First — Non-preemptive (SJF) ──────────────────────────────
export function sjfNonPreemptive(arrivalTimes, burstTimes) {
  const n = arrivalTimes.length;
  const processes = arrivalTimes.map((a, i) => ({
    id: `P${i + 1}`,
    arrival: parseInt(a),
    burst: parseInt(burstTimes[i]),
    done: false,
    completion: null,
  }));

  let time = 0, completed = 0;
  const gantt = [];

  while (completed < n) {
    const ready = processes.filter(p => !p.done && p.arrival <= time);

    if (!ready.length) { time++; continue; }

    ready.sort((a, b) => a.burst !== b.burst
      ? a.burst - b.burst
      : a.arrival - b.arrival);

    const chosen = ready[0];
    const proc = processes.find(p => p.id === chosen.id);

    const start = time;
    const end = start + proc.burst;
    gantt.push({ id: proc.id, start, end });

    proc.completion = end;
    proc.done = true;
    time = end;
    completed++;
  }

  return {
    gantt,
    processes: processes.map(p => ({
      id: p.id,
      arrival: p.arrival,
      burst: p.burst,
      completion_time: p.completion,
      turnaround_time: p.completion - p.arrival,
      waiting_time: p.completion - p.arrival - p.burst,
    }))
  };
}

// ─── Non-preemptive Priority ─────────────────────────────────────────────────
export function priorityNonPreemptive(arrivalTimes, burstTimes, priorities) {
  const n = arrivalTimes.length;
  const processes = arrivalTimes.map((a, i) => ({
    id: `P${i + 1}`,
    arrival: parseInt(a),
    burst: parseInt(burstTimes[i]),
    priority: parseInt(priorities[i] ?? 0),
    done: false,
    completion: null,
  }));

  let time = 0, completed = 0;
  const gantt = [];

  while (completed < n) {
    const ready = processes.filter(p => !p.done && p.arrival <= time);

    if (!ready.length) { time++; continue; }

    // Lower value = higher priority; break ties by arrival
    ready.sort((a, b) => a.priority !== b.priority
      ? a.priority - b.priority
      : a.arrival - b.arrival);

    const chosen = ready[0];
    const proc = processes.find(p => p.id === chosen.id);

    const start = time;
    const end = start + proc.burst;
    gantt.push({ id: proc.id, start, end });

    proc.completion = end;
    proc.done = true;
    time = end;
    completed++;
  }

  return {
    gantt,
    processes: processes.map(p => ({
      id: p.id,
      arrival: p.arrival,
      burst: p.burst,
      priority: p.priority,
      completion_time: p.completion,
      turnaround_time: p.completion - p.arrival,
      waiting_time: p.completion - p.arrival - p.burst,
    }))
  };
}
