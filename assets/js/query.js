/* ===== Query helpers — ports React src/data/query.ts =====
   Pure functions over consults / queue / patients used across pages, plus the
   table primitives (searchRows / sortRows / pageCount / paginate) the shared
   dataTable in layout.js relies on. */
(function (global) {
  // ---- Patients ---------------------------------------------------------
  function searchPatients(list, query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
    );
  }

  function filterPatients(list, f) {
    f = f || {};
    let out = list;
    if (f.query) out = searchPatients(out, f.query);
    if (f.sex) out = out.filter((p) => p.sex === f.sex);
    if (f.city) out = out.filter((p) => p.city === f.city);
    return out;
  }

  // ---- Consults ---------------------------------------------------------
  function isToday(iso) {
    const d = new Date(iso);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }

  function isThisWeek(iso) {
    const d = new Date(iso);
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay());
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    return d >= start && d < end;
  }

  function todayConsults(list) {
    return list
      .filter((c) => isToday(c.datetime))
      .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime));
  }

  function upcomingConsults(list, limit) {
    limit = limit || 5;
    const now = Date.now();
    return list
      .filter((c) => +new Date(c.datetime) >= now && c.status !== 'cancelled')
      .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
      .slice(0, limit);
  }

  function filterConsults(list, f, patientNameOf) {
    f = f || {};
    let out = list;
    if (f.query) {
      const q = f.query.trim().toLowerCase();
      out = out.filter(
        (c) => patientNameOf(c.patientId).toLowerCase().includes(q) || c.reason.toLowerCase().includes(q)
      );
    }
    if (f.status) out = out.filter((c) => c.status === f.status);
    if (f.type) out = out.filter((c) => c.type === f.type);
    if (f.doctorId) out = out.filter((c) => c.doctorId === f.doctorId);
    return out;
  }

  function consultsByStatus(list, status) {
    return list.filter((c) => c.status === status);
  }

  // ---- Queue ------------------------------------------------------------
  /** Whole minutes a patient has been waiting in the queue. */
  function waitMinutes(enteredAt) {
    return Math.max(0, Math.round((Date.now() - new Date(enteredAt).getTime()) / 60000));
  }

  /** Queue ordered by priority first, then longest wait. */
  function queueOrdered(queue) {
    return [...queue].sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === 'priority' ? -1 : 1;
      return +new Date(a.enteredAt) - +new Date(b.enteredAt);
    });
  }

  // ---- Patient history --------------------------------------------------
  function patientHistory(consults, patientId) {
    return consults
      .filter((c) => c.patientId === patientId)
      .sort((a, b) => +new Date(b.datetime) - +new Date(a.datetime));
  }

  // ---- Dashboard metrics ------------------------------------------------
  function computeMetrics(consults, queue) {
    const today = todayConsults(consults);
    const week = consults.filter((c) => isThisWeek(c.datetime));
    const done = consults.filter((c) => c.status === 'completed' && c.duration > 0);
    const avg = done.length ? Math.round(done.reduce((s, c) => s + c.duration, 0) / done.length) : 0;
    return {
      consultsToday: today.length,
      consultsWeek: week.length,
      inQueue: queue.length,
      avgDuration: avg,
      revenue: 148000,
      rating: 4.8,
    };
  }

  /** Consult count grouped by the attending doctor's specialty. */
  function consultsBySpecialty(consults) {
    const counts = new Map();
    for (const c of consults) {
      const d = Data.doctorById(c.doctorId);
      const sp = d && d.specialtyId;
      if (!sp) continue;
      counts.set(sp, (counts.get(sp) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([specialtyId, count]) => ({ specialtyId, count }))
      .sort((a, b) => b.count - a.count);
  }

  // ---- Generic table primitives (used by layout.dataTable) --------------
  function searchRows(rows, query, keys) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      keys.some((k) => String(r[k] != null ? r[k] : '').toLowerCase().includes(q))
    );
  }
  function sortRows(rows, key, dir) {
    if (!key) return rows;
    const sign = dir === 'desc' ? -1 : 1;
    return [...rows].sort((a, b) => {
      const x = a[key];
      const y = b[key];
      if (x == null) return 1;
      if (y == null) return -1;
      if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
      return String(x).localeCompare(String(y)) * sign;
    });
  }
  function pageCount(total, pageSize) {
    return Math.max(1, Math.ceil(total / pageSize));
  }
  function paginate(rows, page, pageSize) {
    const start = (page - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }

  global.Query = {
    searchPatients,
    filterPatients,
    isToday,
    isThisWeek,
    todayConsults,
    upcomingConsults,
    filterConsults,
    consultsByStatus,
    waitMinutes,
    queueOrdered,
    patientHistory,
    computeMetrics,
    consultsBySpecialty,
    // table primitives
    searchRows,
    sortRows,
    pageCount,
    paginate,
  };
})(window);
