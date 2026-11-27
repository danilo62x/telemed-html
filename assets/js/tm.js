/* ===== Telemedicine domain store — ports React useTeleStore (stores/tele.ts) =====
   Holds the mutable runtime data (consults, waiting queue, prescriptions, chat
   messages) plus persisted note drafts and consult-list filters. Persist key:
   "tm-tele". Exposes lifecycle/queue/prescription/note/chat mutators. */
(function (global) {
  const STORAGE_KEY = 'tm-tele';

  // Deep-ish clone of the static seed so resets / mutations never touch Data.*
  function seed() {
    return {
      consults: Data.CONSULTS.map((c) => ({ ...c })),
      queue: Data.QUEUE.map((q) => ({ ...q })),
      prescriptions: Data.PRESCRIPTIONS.map((p) => ({ ...p, drugs: p.drugs.map((d) => ({ ...d })) })),
      messages: Data.CHAT_MESSAGES.map((m) => ({ ...m })),
      consultFilters: { status: '', type: '' },
      noteDrafts: {},
    };
  }

  let state = seed();
  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        state = {
          consults: Array.isArray(p.consults) ? p.consults : state.consults,
          queue: Array.isArray(p.queue) ? p.queue : state.queue,
          prescriptions: Array.isArray(p.prescriptions) ? p.prescriptions : state.prescriptions,
          messages: Array.isArray(p.messages) ? p.messages : state.messages,
          consultFilters: p.consultFilters || { status: '', type: '' },
          noteDrafts: p.noteDrafts || {},
        };
      }
    } catch (_) {}
  }

  function persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          consults: state.consults,
          queue: state.queue,
          prescriptions: state.prescriptions,
          messages: state.messages,
          consultFilters: state.consultFilters,
          noteDrafts: state.noteDrafts,
        })
      );
    } catch (_) {}
  }

  function set(patch) {
    state = { ...state, ...patch };
    persist();
    listeners.forEach((cb) => cb(state));
  }
  function get() {
    return state;
  }
  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  let seq = 5000;
  const nextId = () => ++seq;

  /** Generate a demo digital-prescription validation code. */
  function genValidationCode() {
    const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();
    return `TM-${part()}-${new Date().getFullYear()}`;
  }

  // ---- Consult lifecycle --------------------------------------------------
  function setConsultStatus(id, status, duration) {
    set({
      consults: get().consults.map((c) =>
        c.id === id ? { ...c, status, duration: duration != null ? duration : c.duration } : c
      ),
    });
  }
  function startConsult(id) {
    set({
      consults: get().consults.map((c) => (c.id === id ? { ...c, status: 'in_progress' } : c)),
      queue: get().queue.filter((q) => q.consultId !== id),
    });
  }
  function endConsult(id, durationMinutes) {
    set({
      consults: get().consults.map((c) =>
        c.id === id ? { ...c, status: 'completed', duration: durationMinutes } : c
      ),
    });
  }

  // ---- Queue --------------------------------------------------------------
  function callNext(queueId) {
    const ordered = [...get().queue].sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === 'priority' ? -1 : 1;
      return +new Date(a.enteredAt) - +new Date(b.enteredAt);
    });
    const entry =
      queueId != null ? get().queue.find((q) => q.id === queueId) || null : ordered[0] || null;
    if (!entry) return null;
    set({
      queue: get().queue.filter((q) => q.id !== entry.id),
      consults: get().consults.map((c) =>
        c.id === entry.consultId ? { ...c, status: 'in_progress' } : c
      ),
    });
    return entry;
  }

  // ---- Prescriptions ------------------------------------------------------
  function addPrescription(p) {
    const prescription = {
      patientId: p.patientId,
      doctorId: p.doctorId,
      consultId: p.consultId,
      drugs: p.drugs,
      notes: p.notes,
      id: nextId(),
      date: new Date().toISOString(),
      validationCode: genValidationCode(),
    };
    set({ prescriptions: [prescription, ...get().prescriptions] });
    return prescription;
  }

  // ---- Notes (autosaved drafts) -------------------------------------------
  function setNoteDraft(consultId, text) {
    set({ noteDrafts: { ...get().noteDrafts, [consultId]: text } });
  }
  function getNoteDraft(consultId) {
    return get().noteDrafts[consultId] || '';
  }

  // ---- Chat ---------------------------------------------------------------
  function sendChatMessage(consultId, sender, text) {
    const msg = { id: nextId(), consultId, sender, text, at: new Date().toISOString() };
    set({ messages: [...get().messages, msg] });
    return msg;
  }
  function messagesFor(consultId) {
    return get()
      .messages.filter((m) => m.consultId === consultId)
      .sort((a, b) => +new Date(a.at) - +new Date(b.at));
  }

  // ---- Filters ------------------------------------------------------------
  function setConsultFilters(patch) {
    set({ consultFilters: { ...get().consultFilters, ...patch } });
  }

  function reset() {
    set(seed());
  }

  load();

  global.TM = {
    get,
    subscribe,
    // convenience getters mirroring the React store fields
    get doctors() { return Data.DOCTORS; },
    get specialties() { return Data.SPECIALTIES; },
    get patients() { return Data.PATIENTS; },
    get consults() { return state.consults; },
    get queue() { return state.queue; },
    get prescriptions() { return state.prescriptions; },
    get messages() { return state.messages; },
    get consultFilters() { return state.consultFilters; },
    get noteDrafts() { return state.noteDrafts; },
    setConsultStatus,
    startConsult,
    endConsult,
    callNext,
    addPrescription,
    setNoteDraft,
    getNoteDraft,
    sendChatMessage,
    messagesFor,
    setConsultFilters,
    reset,
  };
})(window);
