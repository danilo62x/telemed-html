/* ===== Telemedicine layout (three shells) + shared component library =====
   Renders a PUBLIC shell (navbar + footer), an APP shell (sidebar + topbar) for
   app-*.html, or a BLANK shell (auth / 404). Chooses by <body data-shell>.
   Exposes UI.* render helpers (avatar, presenceDot, badge, consultStatusPill,
   consultTypePill, doctorCard, specialtyCard, consultRow, queueItem,
   prescriptionItem, kpiCard, videoCallMock, chatPanel, dataTable, patientTable,
   tabs, modal, drawer, pagination, filterBar, emptyState, toast, ...) and wires
   theme/lang/menu handlers. Mirrors the React layouts/components. */
(function (global) {
  const SHELL = (document.body.getAttribute('data-shell') || 'public').toLowerCase();

  function t(key, opts) {
    return global.I18n ? global.I18n.t(key, opts) : key;
  }
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  function fmt(v) {
    return Data.formatCurrency(v, lang());
  }
  function fmtCompact(v) {
    return Data.formatCompact(v, lang());
  }
  function fmtDate(v) {
    return Data.formatDate(v, lang());
  }
  function fmtDateTime(v) {
    return Data.formatDateTime(v, lang());
  }
  function fmtTime(v) {
    return Data.formatTime(v, lang());
  }
  function fmtDuration(v) {
    return Data.formatDuration(v);
  }
  function fromNow(v) {
    return Data.fromNow(v, lang());
  }
  function age(v) {
    return Data.age(v);
  }

  const icon = global.icon;
  const LANGS = global.I18n ? global.I18n.LANGUAGES : [{ code: 'pt-BR', flag: '🇧🇷', label: 'Português' }];

  // Load shared scripts once (pwa).
  (function loadScriptsOnce() {
    ['assets/js/pwa.js'].forEach((src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const sc = document.createElement('script');
        sc.src = src;
        document.head.appendChild(sc);
      }
    });
  })();

  // ============================================================
  // Shared render helpers
  // ============================================================
  function langMenu() {
    return LANGS.map(
      (l) =>
        `<button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${
          l.code === lang() ? 'font-medium text-brand-600' : 'text-body'
        }" data-action="set-lang" data-lang="${l.code}"><span>${l.flag}</span> ${l.label}${
          l.code === lang() ? icon('check', { size: 14, className: 'ml-auto' }) : ''
        }</button>`
    ).join('');
  }

  function langDropdown(id) {
    return (
      `<div class="relative" id="${id}"><button type="button" data-action="toggle-lang" data-menu="#${id}-menu" aria-label="${t(
        'common.language'
      )}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-base hover:bg-gray-50 dark:hover:bg-gray-800">${
        LANGS.find((l) => l.code === lang()).flag
      }</button><div id="${id}-menu" class="surface-card absolute right-0 mt-3 w-44 rounded-xl border py-1 shadow-theme-lg hidden z-50">${langMenu()}</div></div>`
    );
  }

  const AVATAR_SIZE = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-14 w-14 text-base',
    xl: 'h-16 w-16 text-lg',
  };
  function initials(name) {
    if (!name) return '?';
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => (p[0] || '').toUpperCase())
      .join('');
  }
  // avatar(name, size) or avatar({ src, name, size, status })
  function avatar(a, size) {
    let src, name, status;
    if (a && typeof a === 'object') {
      src = a.src;
      name = a.name;
      size = a.size || size;
      status = a.status;
    } else {
      name = a;
    }
    const dims = AVATAR_SIZE[size] || AVATAR_SIZE.md;
    const inner = src
      ? `<img src="${src}" alt="${name || ''}" class="h-full w-full rounded-full object-cover"/>`
      : `<span class="flex h-full w-full items-center justify-center rounded-full bg-brand-500 font-bold text-white">${initials(name)}</span>`;
    if (!status) {
      return src
        ? `<img src="${src}" alt="${name || ''}" class="shrink-0 rounded-full object-cover ${dims}"/>`
        : `<span class="flex shrink-0 items-center justify-center rounded-full bg-brand-500 font-bold text-white ${dims}">${initials(name)}</span>`;
    }
    const dotColor = status === 'online' ? 'bg-success-500' : 'bg-gray-400';
    return `<span class="relative inline-flex shrink-0 ${dims}">${inner}<span class="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[var(--tx-card-bg)] ${dotColor}"></span></span>`;
  }

  // presenceDot(online, pulse, size)
  function presenceDot(online, pulse, size) {
    const dim = size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5';
    const color = online ? 'bg-success-500' : 'bg-gray-400';
    return (
      `<span class="relative inline-flex ${dim}">` +
      (online && pulse
        ? `<span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-400 opacity-75"></span>`
        : '') +
      `<span class="relative inline-flex rounded-full ${dim} ${color}"></span></span>`
    );
  }

  const BADGE_COLORS = {
    success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  };
  const BADGE_DOT = {
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
    brand: 'bg-brand-500',
    gray: 'bg-gray-400',
  };
  // badge(label, opts) — opts: color | { color, dot, icon }
  function badge(label, opts) {
    let color = 'gray', dot = false, ic = null;
    if (opts && typeof opts === 'object') {
      color = opts.color || 'gray';
      dot = !!opts.dot;
      ic = opts.icon || null;
    } else if (typeof opts === 'string') {
      color = opts;
    }
    const lead = dot
      ? `<span class="h-1.5 w-1.5 rounded-full ${BADGE_DOT[color] || BADGE_DOT.gray}"></span>`
      : ic
      ? icon(ic, { size: 13 })
      : '';
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
      BADGE_COLORS[color] || BADGE_COLORS.gray
    }">${lead}${label}</span>`;
  }

  // ---- Status pills (mirror StatusPill.tsx) ----
  const CONSULT_STATUS_COLOR = {
    scheduled: 'brand',
    waiting: 'warning',
    in_progress: 'success',
    completed: 'gray',
    cancelled: 'error',
  };
  function consultStatusPill(status) {
    return badge(t('consults.statuses.' + status), { color: CONSULT_STATUS_COLOR[status] || 'gray', dot: true });
  }
  function consultTypePill(type) {
    return badge(t('consults.types.' + type), {
      color: type === 'video' ? 'brand' : 'gray',
      icon: type === 'video' ? 'video' : 'refresh-cw',
    });
  }

  const STATS_ACCENT = {
    brand: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
    success: 'bg-success-50 text-success-600 dark:bg-success-500/15',
    warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
    error: 'bg-error-50 text-error-500 dark:bg-error-500/15',
    info: 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15',
  };
  // kpiCard(o) — o: { title, value, icon, accent, trend, trendValue }
  function kpiCard(o) {
    const trendUp = o.trend === 'up';
    return (
      `<div class="rounded-2xl border border-themed bg-card-bg p-5 shadow-theme-sm surface-card md:p-6">` +
      `<div class="flex h-12 w-12 items-center justify-center rounded-xl ${STATS_ACCENT[o.accent] || STATS_ACCENT.brand}">${icon(
        o.icon,
        { size: 22 }
      )}</div>` +
      `<div class="mt-5 flex items-end justify-between"><div><span class="text-sm text-muted">${o.title}</span>` +
      `<h4 class="mt-2 font-bold text-heading text-title-sm">${o.value}</h4></div>` +
      (o.trendValue
        ? `<span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
            trendUp ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500' : 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
          }">${icon(trendUp ? 'arrow-up' : 'arrow-down', { size: 12, strokeWidth: 2.5 })}${o.trendValue}</span>`
        : '') +
      `</div></div>`
    );
  }

  function emptyState(o) {
    o = o || {};
    return (
      `<div class="surface-card flex flex-col items-center justify-center rounded-2xl border py-16 text-center">` +
      `<span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(o.icon || 'folder', { size: 28 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${o.title || ''}</h3>` +
      (o.description ? `<p class="mt-2 max-w-sm text-sm text-muted">${o.description}</p>` : '') +
      (o.action ? `<div class="mt-6">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function breadcrumb(items) {
    const lis = items
      .map((item, i) => {
        const last = i === items.length - 1;
        const content =
          item.href && !last
            ? `<a href="${item.href}" class="text-muted transition hover:text-brand-600 dark:hover:text-brand-400">${item.label}</a>`
            : `<span ${last ? 'aria-current="page"' : ''} class="${last ? 'font-medium text-heading' : 'text-muted'}">${item.label}</span>`;
        const sep = !last ? icon('chevron-right', { size: 14, className: 'text-gray-400' }) : '';
        return `<li class="flex items-center gap-1.5">${content}${sep}</li>`;
      })
      .join('');
    return `<nav aria-label="Breadcrumb"><ol class="flex flex-wrap items-center gap-1.5 text-sm">${lis}</ol></nav>`;
  }

  function pageHeader(o) {
    return (
      `<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">` +
      `<div>` +
      (o.crumbs && o.crumbs.length ? `<div class="mb-2">${breadcrumb(o.crumbs)}</div>` : '') +
      `<h1 class="text-2xl font-bold text-heading">${o.title}</h1>` +
      (o.subtitle ? `<p class="mt-1 text-sm text-muted">${o.subtitle}</p>` : '') +
      `</div>` +
      (o.action ? `<div class="shrink-0">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function switchToggle(checked, attrs) {
    return (
      `<button type="button" role="switch" aria-checked="${!!checked}" ${attrs || ''} class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
      }"><span class="inline-block h-4 w-4 transform rounded-full bg-white shadow-theme-xs transition ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }"></span></button>`
    );
  }

  // filterBar(html) — wraps page filter controls in a consistent flex row.
  function filterBar(inner) {
    return `<div class="mb-4 flex flex-wrap items-center gap-3">${inner}</div>`;
  }

  // ---- Telemedicine domain cards ----
  function specialtyCard(sp, doctorCount) {
    return (
      `<div class="surface-card rounded-2xl border p-6 transition hover:shadow-theme-md">` +
      `<span class="flex h-12 w-12 items-center justify-center rounded-xl" style="background-color:${sp.color}1f;color:${sp.color}">${icon(
        sp.icon,
        { size: 24 }
      )}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${t('specialties.items.' + sp.nameKey + '.name')}</h3>` +
      `<p class="mt-2 text-sm text-muted">${t('specialties.items.' + sp.nameKey + '.desc')}</p>` +
      (doctorCount != null
        ? `<p class="mt-3 text-xs font-medium text-brand-600 dark:text-brand-400">${t('specialties.doctorCount', { count: doctorCount })}</p>`
        : '') +
      `</div>`
    );
  }

  // doctorCard(doctor, { showBio, showCta })
  function doctorCard(doctor, opts) {
    opts = opts || {};
    const showBio = opts.showBio !== undefined ? opts.showBio : true;
    const showCta = !!opts.showCta;
    const sp = Data.getSpecialty(doctor.specialtyId);
    return (
      `<div class="surface-card flex flex-col rounded-2xl border p-6 text-center">` +
      `<div class="mx-auto">${avatar({ src: doctor.photo, name: doctor.name, size: 'xl', status: doctor.online ? 'online' : 'offline' })}</div>` +
      `<h3 class="mt-4 font-semibold text-heading">${doctor.name}</h3>` +
      `<p class="mt-1 inline-flex items-center justify-center gap-1.5 text-sm font-medium" style="color:${sp.color}">${icon(
        sp.icon,
        { size: 15 }
      )}${t('specialties.items.' + sp.nameKey + '.name')}</p>` +
      `<p class="mt-1 text-xs text-muted">${doctor.crm}</p>` +
      `<div class="mt-2 flex items-center justify-center gap-3 text-xs text-muted"><span class="inline-flex items-center gap-1">${icon(
        'star',
        { size: 13, className: 'text-warning-500' }
      )} ${doctor.rating.toFixed(1)}</span><span class="inline-flex items-center gap-1.5">${presenceDot(
        doctor.online,
        doctor.online,
        'sm'
      )}${t(doctor.online ? 'doctors.online' : 'doctors.offline')}</span></div>` +
      (showBio ? `<p class="mt-3 text-sm text-muted">${doctor.bio}</p>` : '') +
      (showCta
        ? `<a href="registro.html" class="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition ${
            doctor.online
              ? 'bg-brand-500 text-white hover:bg-brand-600'
              : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
          }">${icon('video', { size: 16 })}${t(doctor.online ? 'doctors.consult' : 'doctors.schedule')}</a>`
        : '') +
      `</div>`
    );
  }

  // consultRow(c) — list row with status/type pills + enter/view action.
  function consultRow(c) {
    const patient = Data.patientById(c.patientId);
    const doctor = Data.doctorById(c.doctorId);
    const enterable = c.status === 'scheduled' || c.status === 'in_progress' || c.status === 'waiting';
    const live = c.status === 'in_progress';
    let action = '';
    if (enterable) {
      action = `<button type="button" data-enter-consult="${c.id}" class="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-white transition ${
        live ? 'bg-success-500 hover:bg-success-600' : 'bg-brand-500 hover:bg-brand-600'
      }">${icon('video', { size: 15 })} ${t(live ? 'agenda.enter' : 'agenda.start')}</button>`;
    } else if (patient) {
      action = `<a href="app-consulta.html?id=${c.id}" class="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(
        'eye',
        { size: 15 }
      )} ${t('common.view')}</a>`;
    }
    return (
      `<div class="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center">` +
      `<div class="flex w-20 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 py-2 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"><span class="text-base font-bold">${fmtTime(
        c.datetime
      )}</span></div>` +
      `<div class="flex min-w-0 flex-1 items-center gap-3">${avatar({ src: patient && patient.photo, name: patient && patient.name, size: 'sm' })}` +
      `<div class="min-w-0"><p class="truncate font-medium text-heading">${patient ? patient.name : '—'}</p>` +
      `<p class="truncate text-xs text-muted">${patient ? t('patients.ageYears', { count: age(patient.birthdate) }) + ' · ' : ''}${c.reason}</p>` +
      `<p class="mt-0.5 truncate text-xs text-muted">${doctor ? doctor.name : ''}</p></div></div>` +
      `<div class="flex flex-wrap items-center gap-2">${consultTypePill(c.type)}${consultStatusPill(c.status)}${action}</div></div>`
    );
  }

  // queueItem(entry, position) — waiting-room row with wait timer + call.
  function queueItem(entry, position) {
    const patient = Data.patientById(entry.patientId);
    const doctor = Data.doctorById(entry.doctorId);
    const wait = Query.waitMinutes(entry.enteredAt);
    const longWait = wait >= 15;
    return (
      `<div class="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center">` +
      `<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">${position}</span>` +
      `<div class="flex min-w-0 flex-1 items-center gap-3">${avatar({ src: patient && patient.photo, name: patient && patient.name, size: 'sm' })}` +
      `<div class="min-w-0"><p class="truncate font-medium text-heading">${patient ? patient.name : '—'}</p>` +
      `<p class="truncate text-xs text-muted">${patient ? t('patients.ageYears', { count: age(patient.birthdate) }) + ' · ' : ''}${entry.reason}</p>` +
      `<p class="mt-0.5 truncate text-xs text-muted">${doctor ? doctor.name : ''}</p></div></div>` +
      `<div class="flex flex-wrap items-center gap-2">` +
      (entry.priority === 'priority' ? badge(t('queue.priority'), { color: 'error', icon: 'alert-triangle' }) : '') +
      `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        longWait ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
      }">${icon('clock', { size: 13 })} ${fmtDuration(wait)}</span>` +
      `<button type="button" data-call-queue="${entry.id}" data-consult="${entry.consultId}" class="flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600">${icon(
        'video',
        { size: 15 }
      )} ${t('queue.call')}</button>` +
      `</div></div>`
    );
  }

  // prescriptionItem(rx, { showPatient }) — drugs list + validation code.
  function prescriptionItem(rx, opts) {
    opts = opts || {};
    const showPatient = opts.showPatient !== undefined ? opts.showPatient : true;
    const headName = showPatient
      ? (Data.patientById(rx.patientId) || {}).name || '—'
      : Data.doctorName(rx.doctorId);
    const drugs = rx.drugs
      .map(
        (d) =>
          `<li class="flex items-start gap-2 py-2">${icon('check', { size: 14, className: 'mt-1 text-brand-500' })}<div><p class="text-sm font-medium text-heading">${
            d.name
          }</p><p class="text-xs text-muted">${d.dosage} · ${d.duration}</p></div></li>`
      )
      .join('');
    return (
      `<div class="rounded-xl border border-themed p-4"><div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(
        'pill',
        { size: 18 }
      )}</span><div><p class="text-sm font-medium text-heading">${headName}</p><p class="text-xs text-muted">${fmtDate(
        rx.date
      )}</p></div></div><button type="button" class="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(
        'download',
        { size: 14 }
      )} ${t('prescriptions.print')}</button></div>` +
      `<ul class="mt-3 divide-y divide-themed">${drugs}</ul>` +
      (rx.notes ? `<p class="mt-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-muted dark:bg-gray-900/40">${rx.notes}</p>` : '') +
      `<div class="mt-3 flex items-center justify-between rounded-lg border border-dashed border-themed px-3 py-2"><div class="min-w-0"><p class="text-[11px] uppercase tracking-wide text-muted">${t(
        'prescriptions.validationCode'
      )}</p><p class="truncate font-mono text-sm font-semibold text-heading">${rx.validationCode}</p></div>` +
      `<button type="button" data-copy-code="${rx.validationCode}" aria-label="${t('prescriptions.copyCode')}" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800">${icon(
        'copy',
        { size: 15 }
      )}</button></div>` +
      `</div>`
    );
  }

  // videoCallMock(o) — o: { patient, doctor, timer }. 16:9 stage + PiP + controls.
  function videoCallMock(o) {
    o = o || {};
    const patient = o.patient;
    const doctor = o.doctor;
    const timer = o.timer;
    const control = (key, ic) =>
      `<button type="button" data-call-control="${key}" aria-pressed="false" aria-label="${t(
        'room.controls.' + (key === 'cam' ? 'cam' : key)
      )}" title="${t('room.controls.' + (key === 'cam' ? 'cam' : key))}" class="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20">${icon(
        ic,
        { size: 20 }
      )}</button>`;
    return (
      `<div class="overflow-hidden rounded-2xl border border-themed bg-gray-950" data-video-call>` +
      `<div class="relative aspect-video w-full bg-gradient-to-br from-gray-800 via-gray-900 to-black">` +
      `<div class="absolute left-4 top-4 z-10 flex items-center gap-2"><span class="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur"><span class="h-1.5 w-1.5 rounded-full bg-success-500"></span>${t(
        'room.connected'
      )}</span>` +
      (timer
        ? `<span class="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">${icon(
            'clock',
            { size: 12 }
          )} <span data-call-timer>${timer}</span></span>`
        : '') +
      `</div>` +
      `<div class="absolute right-4 top-4 z-10"><span class="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">${icon(
        'shield-lock',
        { size: 12 }
      )} ${t('room.encrypted')}</span></div>` +
      `<div class="absolute inset-0 flex flex-col items-center justify-center text-center">${avatar({
        src: patient && patient.photo,
        name: patient && patient.name,
        size: 'xl',
      })}<p class="mt-4 text-lg font-semibold text-white">${patient ? patient.name : t('room.guest')}</p><p class="mt-1 text-sm text-white/60">${t(
        'room.patientLabel'
      )}</p></div>` +
      // picture-in-picture: the doctor (local)
      `<div class="absolute bottom-4 right-4 z-10 w-32 overflow-hidden rounded-xl border border-white/15 bg-gray-800/80 shadow-theme-lg sm:w-40" data-pip><div class="flex aspect-video flex-col items-center justify-center" data-pip-body>` +
      `<span data-pip-camoff class="hidden flex-col items-center text-white/60">${icon('video-off', { size: 20 })}<span class="mt-1 text-[10px]">${t(
        'room.camOff'
      )}</span></span>` +
      `<span data-pip-doctor class="flex flex-col items-center">${avatar({ src: doctor && doctor.photo, name: doctor && doctor.name, size: 'md' })}<span class="mt-1.5 max-w-full truncate px-2 text-[11px] font-medium text-white">${t(
        'room.you'
      )}</span></span></div>` +
      `<span data-pip-micoff class="absolute left-1.5 top-1.5 hidden h-5 w-5 items-center justify-center rounded-full bg-error-500 text-white">${icon(
        'mic-off',
        { size: 11 }
      )}</span></div>` +
      `<div data-call-sharing class="absolute bottom-4 left-4 z-10 hidden items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1 text-xs font-medium text-white">${icon(
        'share-screen',
        { size: 12 }
      )} ${t('room.sharing')}</div>` +
      `</div>` +
      // control bar
      `<div class="flex items-center justify-center gap-3 bg-gray-900 px-4 py-4">` +
      control('mic', 'mic') +
      control('cam', 'video') +
      control('share', 'share-screen') +
      `<button type="button" data-end-call aria-label="${t('room.controls.end')}" title="${t(
        'room.controls.end'
      )}" class="flex h-12 items-center gap-2 rounded-full bg-error-500 px-6 font-medium text-white transition hover:bg-error-600">${icon(
        'phone-off',
        { size: 20 }
      )}<span class="hidden text-sm sm:inline">${t('room.controls.end')}</span></button>` +
      `</div></div>`
    );
  }

  // chatPanel(messages) — message thread + composer. Page wires onChatSend.
  function chatPanel(messages) {
    const list = messages.length
      ? messages
          .map((m) => {
            const mine = m.sender === 'doctor';
            return (
              `<div class="flex ${mine ? 'justify-end' : 'justify-start'}"><div class="flex max-w-[80%] flex-col ${
                mine ? 'items-end' : 'items-start'
              }"><div class="rounded-2xl px-3.5 py-2 text-sm ${
                mine ? 'rounded-br-sm bg-brand-500 text-white' : 'rounded-bl-sm bg-gray-100 text-body dark:bg-gray-800'
              }">${m.text}</div><span class="mt-1 px-1 text-[11px] text-muted">${fmtTime(m.at)}</span></div></div>`
            );
          })
          .join('')
      : `<p class="py-8 text-center text-sm text-muted">${t('chat.empty')}</p>`;
    return (
      `<div class="flex h-full flex-col" data-chat-panel>` +
      `<div class="flex-1 space-y-3 overflow-y-auto no-scrollbar pr-1" data-chat-messages>${list}<div data-chat-end></div></div>` +
      `<form class="mt-3 flex items-center gap-2" data-chat-form><input data-chat-input placeholder="${t(
        'chat.placeholder'
      )}" class="focus-ring h-11 flex-1 rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body"/>` +
      `<button type="submit" aria-label="${t('chat.send')}" class="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-500 text-white transition hover:bg-brand-600">${icon(
        'send',
        { size: 18 }
      )}</button></form></div>`
    );
  }

  // tabs(items) — items: [{ label, icon, content }]. Self-contained switcher.
  function tabs(items, active) {
    active = active || 0;
    const heads = items
      .map(
        (it, i) =>
          `<button type="button" data-tab="${i}" class="-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            i === active ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-muted hover:border-gray-300 hover:text-body dark:hover:border-gray-700'
          }">${it.icon ? icon(it.icon, { size: 16 }) : ''}${it.label}</button>`
      )
      .join('');
    return (
      `<div data-tabs><div class="flex gap-1 overflow-x-auto border-b border-themed no-scrollbar" role="tablist">${heads}</div>` +
      `<div data-tab-panel class="pt-5 text-sm text-body" role="tabpanel">${items[active] ? items[active].content : ''}</div></div>`
    );
  }

  // modal(id, opts) — opts: { title, subtitle, body, footer, size }. Hidden by default.
  const MODAL_SIZE = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-5xl' };
  function modal(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-modal>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-modal-close></div>` +
      `<div class="relative flex min-h-full items-center justify-center p-4"><div class="surface-card w-full ${
        MODAL_SIZE[opts.size] || MODAL_SIZE.md
      } rounded-2xl border shadow-theme-xl">` +
      `<div class="flex items-center justify-between border-b border-themed px-6 py-4"><div><h2 class="text-lg font-semibold text-heading">${
        opts.title || ''
      }</h2>${opts.subtitle ? `<p class="mt-0.5 text-sm text-muted">${opts.subtitle}</p>` : ''}</div><button type="button" data-modal-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t(
        'common.close'
      )}">${icon('x', { size: 20 })}</button></div>` +
      `<div class="px-6 py-5" data-modal-body>${opts.body || ''}</div>` +
      (opts.footer ? `<div class="flex justify-end gap-3 border-t border-themed px-6 py-4" data-modal-footer>${opts.footer}</div>` : '') +
      `</div></div></div>`
    );
  }
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // drawer(id, opts) — opts: { title, body }. Right-side slide-over, hidden by default.
  function drawer(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-drawer>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-modal-close></div>` +
      `<div class="surface-card absolute right-0 top-0 h-full w-full max-w-lg overflow-y-auto border-l shadow-theme-xl">` +
      `<div class="flex items-center justify-between border-b border-themed px-6 py-4"><h2 class="text-lg font-semibold text-heading">${
        opts.title || ''
      }</h2><button type="button" data-modal-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading">${icon(
        'x',
        { size: 20 }
      )}</button></div><div class="px-6 py-5" data-drawer-body>${opts.body || ''}</div></div></div>`
    );
  }
  function openDrawer(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeDrawer(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // dataTable(opts) — opts: { id, columns:[{key,header,sortable,render}], rows, pageSize, searchable, searchKeys }
  const TABLES = {};
  function dataTable(opts) {
    const id = opts.id;
    TABLES[id] = { ...opts, page: 1, sortKey: null, sortDir: 'asc', search: '' };
    return `<div id="${id}" data-table></div>`;
  }
  function pagination(page, pages) {
    if (pages <= 1) return '';
    return (
      `<div class="flex items-center justify-between border-t border-themed px-5 py-3"><span class="text-xs text-muted">${page} / ${pages}</span><div class="flex gap-2"><button type="button" data-table-prev ${
        page <= 1 ? 'disabled' : ''
      } class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${icon('chevron-right', {
        size: 14,
        className: 'rotate-180',
      })}${t('common.previous')}</button><button type="button" data-table-next ${
        page >= pages ? 'disabled' : ''
      } class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${t('common.next')}${icon('chevron-right', {
        size: 14,
      })}</button></div></div>`
    );
  }
  function renderTable(id) {
    const cfg = TABLES[id];
    const wrap = document.getElementById(id);
    if (!cfg || !wrap) return;
    const pageSize = cfg.pageSize || 10;
    const searchable = cfg.searchable !== false;
    const searchKeys = cfg.searchKeys || cfg.columns.filter((c) => c.key).map((c) => c.key);

    let rows = cfg.rows;
    if (searchable) rows = Query.searchRows(rows, cfg.search, searchKeys);
    rows = Query.sortRows(rows, cfg.sortKey, cfg.sortDir);
    const total = rows.length;
    const pages = Query.pageCount(total, pageSize);
    if (cfg.page > pages) cfg.page = pages;
    const view = Query.paginate(rows, cfg.page, pageSize);

    const head = cfg.columns
      .map((c) => {
        const sortable = c.sortable !== false && c.key;
        const arrow =
          sortable && cfg.sortKey === c.key ? icon(cfg.sortDir === 'asc' ? 'arrow-up' : 'arrow-down', { size: 12 }) : '';
        return `<th class="px-5 py-3.5 text-left font-medium text-muted ${sortable ? 'cursor-pointer select-none' : ''}" ${
          sortable ? `data-sort="${c.key}"` : ''
        }><span class="inline-flex items-center gap-1.5">${c.header}${arrow}</span></th>`;
      })
      .join('');

    const body = view.length
      ? view
          .map(
            (row, i) =>
              `<tr class="border-b border-themed last:border-0">` +
              cfg.columns.map((c) => `<td class="px-5 py-3.5 text-sm text-body">${c.render ? c.render(row, i) : row[c.key]}</td>`).join('') +
              `</tr>`
          )
          .join('')
      : `<tr><td colspan="${cfg.columns.length}" class="px-5 py-12 text-center text-sm text-muted">${t('common.noResults')}</td></tr>`;

    wrap.innerHTML =
      (searchable
        ? `<div class="mb-4"><div class="relative max-w-xs"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon(
            'search',
            { size: 16 }
          )}</span><input type="search" data-table-search value="${cfg.search}" placeholder="${t(
            'common.search'
          )}" class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"/></div></div>`
        : '') +
      `<div class="surface-card overflow-hidden rounded-2xl border"><div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="border-b border-themed bg-gray-50/50 dark:bg-gray-900/30">${head}</tr></thead><tbody>${body}</tbody></table></div>${pagination(
        cfg.page,
        pages
      )}</div>`;
  }

  // patientTable(rows, opts) — DataTable preset for the patients list.
  function patientTable(rows, opts) {
    opts = opts || {};
    const id = opts.id || 'patient-table';
    return dataTable({
      id,
      rows,
      pageSize: opts.pageSize || 8,
      searchable: opts.searchable === true,
      searchKeys: ['name', 'email', 'city'],
      columns: [
        {
          key: 'name',
          header: t('patients.columns.name'),
          render: (p) =>
            `<button type="button" data-select-patient="${p.id}" class="flex items-center gap-3 text-left">${avatar({ src: p.photo, name: p.name, size: 'sm' })}<div><p class="font-medium text-heading hover:text-brand-600">${p.name}</p><p class="text-xs text-muted">${p.email}</p></div></button>`,
        },
        {
          key: 'birthdate',
          header: t('patients.columns.age'),
          render: (p) => `<span class="text-muted">${t('patients.ageYears', { count: age(p.birthdate) })} · ${t('patients.sexes.' + p.sex)}</span>`,
        },
        {
          key: 'city',
          header: t('patients.columns.city'),
          render: (p) => `<span class="text-muted">${p.city}</span>`,
        },
        {
          key: 'teleconsults',
          header: t('patients.columns.teleconsults'),
          render: (p) => badge(p.teleconsults, { color: 'brand', icon: 'video' }),
        },
        {
          key: 'lastConsult',
          header: t('patients.columns.lastConsult'),
          render: (p) => (p.lastConsult ? `<span class="text-muted">${fmtDate(p.lastConsult)}</span>` : `<span class="text-xs text-muted">—</span>`),
        },
        {
          header: '',
          sortable: false,
          render: (p) =>
            `<div class="flex justify-end"><button type="button" data-select-patient="${p.id}" class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800" aria-label="${t(
              'patients.openHistory'
            )}">${icon('chevron-right', { size: 16 })}</button></div>`,
        },
      ],
    });
  }

  // ============================================================
  // Chrome: public navbar / footer
  // ============================================================
  function renderPublicNavbar() {
    const dark = UIState.get().darkMode;
    const isAuth = Auth.isAuthenticated();
    const LINKS = [
      { href: 'especialidades.html', key: 'nav.specialties' },
      { href: 'medicos.html', key: 'nav.doctors' },
      { href: 'como-funciona.html', key: 'nav.how' },
      { href: 'sobre.html', key: 'nav.about' },
      { href: 'contato.html', key: 'nav.contact' },
    ];
    const links = LINKS.map(
      (l) => `<a href="${l.href}" class="rounded-lg px-3 py-2 text-sm font-medium text-body transition hover:text-heading">${t(l.key)}</a>`
    ).join('');
    const mobileLinks = LINKS.map(
      (l) => `<a href="${l.href}" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t(l.key)}</a>`
    ).join('');
    const cta = isAuth
      ? `<a href="app.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.dashboard')}</a>`
      : `<a href="login.html" class="hidden h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex">${t('nav.login')}</a><a href="registro.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.bookConsult')}</a>`;
    const mobileCta = isAuth
      ? `<a href="app.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.dashboard')}</a>`
      : `<a href="login.html" class="flex h-11 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body">${t('nav.login')}</a><a href="registro.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.bookConsult')}</a>`;

    return (
      `<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">` +
      `<a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">${icon(
        'video',
        { size: 18 }
      )}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a>` +
      `<nav class="ml-6 hidden items-center gap-1 lg:flex">${links}</nav>` +
      `<div class="ml-auto flex items-center gap-1 sm:gap-2">` +
      `<button type="button" data-action="toggle-dark" aria-label="${t('common.theme')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(
        dark ? 'sun' : 'moon',
        { size: 18 }
      )}</button>` +
      langDropdown('tx-lang') +
      cta +
      `<button type="button" data-action="toggle-mobile-menu" class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden" aria-label="Menu">${icon('menu', { size: 22 })}</button>` +
      `</div></div>` +
      `<div id="tx-mobile-menu" class="surface-card border-t border-themed lg:hidden hidden"><nav class="flex flex-col gap-1 px-4 py-4 sm:px-6">${mobileLinks}<div class="mt-2 flex flex-col gap-2 border-t border-themed pt-3">${mobileCta}</div></nav></div>`
    );
  }

  function renderPublicFooter() {
    const year = new Date().getFullYear();
    const nav = [
      ['nav.specialties', 'especialidades.html'],
      ['nav.doctors', 'medicos.html'],
      ['nav.how', 'como-funciona.html'],
      ['nav.about', 'sobre.html'],
      ['nav.contact', 'contato.html'],
    ]
      .map((l) => `<li><a href="${l[1]}" class="text-muted transition hover:text-brand-600">${t(l[0])}</a></li>`)
      .join('');
    const access = [
      ['nav.login', 'login.html'],
      ['nav.bookConsult', 'registro.html'],
      ['landing.footer.privacy', '#'],
    ]
      .map((l) => `<li><a href="${l[1]}" class="text-muted transition hover:text-brand-600">${t(l[0])}</a></li>`)
      .join('');
    const social = ['globe', 'mail', 'phone']
      .map(
        (ic) =>
          `<a href="#" aria-label="${ic}" class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500">${icon(ic, { size: 16 })}</a>`
      )
      .join('');
    return (
      `<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">` +
      `<div class="grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr]">` +
      `<div class="max-w-sm"><a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">${icon(
        'video',
        { size: 18 }
      )}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a><p class="mt-4 text-sm text-muted">${t('landing.footer.tagline')}</p>` +
      `<ul class="mt-4 space-y-1.5 text-sm text-muted"><li class="flex items-center gap-2">${icon('map-pin', { size: 15 })}${t('landing.contactInfo.address')}</li><li class="flex items-center gap-2">${icon('phone', { size: 15 })}${t('landing.contactInfo.phone')}</li><li class="flex items-center gap-2">${icon('clock', { size: 15 })}${t('landing.contactInfo.hours')}</li></ul></div>` +
      `<div><h4 class="text-sm font-semibold text-heading">${t('landing.footer.navTitle')}</h4><ul class="mt-3 space-y-2 text-sm">${nav}</ul></div>` +
      `<div><h4 class="text-sm font-semibold text-heading">${t('landing.footer.accessTitle')}</h4><ul class="mt-3 space-y-2 text-sm">${access}</ul></div></div>` +
      `<div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('landing.footer.rights')}</p><div class="flex items-center gap-3">${social}</div></div>` +
      `</div>`
    );
  }

  // ============================================================
  // Chrome: app sidebar / topbar / footer
  // ============================================================
  const APP_SECTIONS = [
    {
      titleKey: 'appNav.main',
      items: [
        { href: 'app.html', labelKey: 'appNav.dashboard', icon: 'dashboard' },
        { href: 'app-agenda.html', labelKey: 'appNav.agenda', icon: 'calendar', match: ['app-agenda.html', 'app-consulta.html'] },
        { href: 'app-fila.html', labelKey: 'appNav.queue', icon: 'list', badge: 'queue' },
      ],
    },
    {
      titleKey: 'appNav.clinical',
      items: [
        { href: 'app-pacientes.html', labelKey: 'appNav.patients', icon: 'users' },
        { href: 'app-receitas.html', labelKey: 'appNav.prescriptions', icon: 'pill' },
      ],
    },
    {
      titleKey: 'appNav.system',
      items: [{ href: 'app-configuracoes.html', labelKey: 'appNav.settings', icon: 'settings' }],
    },
  ];

  function renderSidebar() {
    const collapsed = UIState.get().sidebarCollapsed;
    const here = window.location.pathname.split('/').pop() || 'app.html';
    const queueCount = TM.queue.length;
    const navCls = (active) =>
      `group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${
        active ? 'is-sidebar-active' : 'is-sidebar-inactive'
      }`;

    const sections = APP_SECTIONS.map(
      (section) =>
        `<nav>${
          collapsed ? '' : `<h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">${t(section.titleKey)}</h3>`
        }<ul class="flex flex-col gap-1">${section.items
          .map((item) => {
            const active = item.match ? item.match.indexOf(here) !== -1 : item.href === here;
            const badgeHtml =
              item.badge === 'queue' && queueCount > 0
                ? `<span class="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1.5 text-[11px] font-semibold text-white ${
                    collapsed ? 'absolute right-2 top-1' : ''
                  }">${queueCount}</span>`
                : '';
            return `<li><a href="${item.href}" class="${navCls(active)}" ${collapsed ? `title="${t(item.labelKey)}"` : ''}>${icon(item.icon, {
              size: 20,
            })}${collapsed ? '' : `<span class="flex-1">${t(item.labelKey)}</span>`}${badgeHtml}</a></li>`;
          })
          .join('')}</ul></nav>`
    ).join('');

    return (
      `<div class="flex items-center pt-7 pb-6 ${collapsed ? 'justify-center' : 'justify-between'}">` +
      `<a href="app.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">${icon(
        'video',
        { size: 18 }
      )}</span>${collapsed ? '' : `<span data-brand-text class="text-lg font-semibold">${t('brand')}</span>`}</a>` +
      (collapsed
        ? ''
        : `<button type="button" data-action="toggle-sidebar" class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex" title="${t('appNav.collapse')}">${icon('chevron-right', { size: 14, className: 'rotate-180' })}</button>`) +
      `</div>` +
      `<div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">${sections}</div>` +
      `<div class="mt-auto space-y-3 border-t border-themed py-4">` +
      (collapsed
        ? ''
        : `<div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10"><p class="text-xs font-medium text-muted">${t('appNav.proTitle')}</p><p class="mt-0.5 text-sm font-semibold text-heading">${t('appNav.proDesc')}</p><a href="app-fila.html" class="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-brand-500 text-xs font-medium text-white transition hover:bg-brand-600">${t('appNav.viewQueue')}</a></div>`) +
      `<button type="button" data-action="logout" class="${navCls(false)} w-full" ${collapsed ? `title="${t('appNav.logout')}"` : ''}>${icon('logout', {
        size: 20,
      })}${collapsed ? '' : `<span>${t('appNav.logout')}</span>`}</button>` +
      `</div>`
    );
  }

  const NOTIFICATIONS = [
    { id: 1, key: 'queueWaiting', name: 'Camila Rodrigues', time: 'Há 8 min', read: false },
    { id: 2, key: 'consultSoon', name: 'Eduardo Santos', time: 'Há 22 min', read: false },
    { id: 3, key: 'prescriptionRedeemed', name: 'Renata Dias', time: 'Há 1 hora', read: false },
  ];

  function renderTopbar() {
    const dark = UIState.get().darkMode;
    const user = Auth.getUser();
    const notifs = NOTIFICATIONS.map(
      (n) =>
        `<li class="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"><span class="mt-1 flex h-2 w-2 shrink-0 rounded-full ${
          n.read ? 'bg-gray-300' : 'bg-brand-500'
        }"></span><div class="flex-1"><p class="text-sm font-medium text-heading">${t('notifications.' + n.key, {
          name: n.name,
        })}</p><p class="text-xs text-muted">${n.time}</p></div></li>`
    ).join('');

    return (
      `<div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">` +
      `<div class="flex items-center gap-3">` +
      `<button type="button" data-action="toggle-sidebar-responsive" class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="Toggle sidebar">${icon('menu', { size: 20 })}</button>` +
      `<div class="hidden md:block"><div class="relative"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="text" placeholder="${t('appNav.searchPlaceholder')}" class="h-10 w-[260px] rounded-lg border border-themed bg-gray-50 pl-10 pr-12 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900 xl:w-[360px]"/><kbd class="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-themed bg-white px-1.5 py-0.5 text-xs text-muted dark:bg-gray-900">⌘ K</kbd></div></div>` +
      `</div>` +
      `<div class="flex items-center gap-2">` +
      langDropdown('tx-app-lang') +
      `<button type="button" data-action="toggle-dark" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('common.theme')}">${icon(
        dark ? 'sun' : 'moon',
        { size: 18 }
      )}</button>` +
      `<div class="relative" id="tx-notif"><button type="button" data-action="toggle-menu" data-menu="#tx-notif-menu" class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('appNav.notifications')}">${icon('bell', { size: 18 })}<span class="absolute top-1.5 right-1.5 flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-error-500"></span></span></button><div id="tx-notif-menu" class="surface-card absolute right-0 mt-3 w-80 rounded-xl border shadow-theme-lg hidden z-50"><div class="flex items-center justify-between border-b border-themed px-4 py-3"><p class="text-sm font-semibold text-heading">${t('appNav.notifications')}</p></div><ul class="max-h-72 divide-themed overflow-y-auto">${notifs}</ul></div></div>` +
      `<div class="relative" id="tx-profile"><button type="button" data-action="toggle-menu" data-menu="#tx-profile-menu" class="ml-1 flex items-center gap-3"><span class="hidden text-right lg:block"><span class="block text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</span><span class="block text-xs text-muted">${(user && user.role) || '—'}</span></span>${avatar((user && user.name) || '?', 'md')}${icon(
        'chevron-down',
        { size: 16, className: 'text-muted' }
      )}</button><div id="tx-profile-menu" class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg hidden z-50"><div class="border-b border-themed px-4 py-3"><p class="text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</p><p class="text-xs text-muted">${(user && user.email) || ''}</p></div><ul class="py-1"><li><a href="app-configuracoes.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('settings', { size: 16 })} ${t('appNav.settings')}</a></li></ul><div class="border-t border-themed py-1"><button type="button" data-action="logout" class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">${icon('logout', { size: 16 })} ${t('appNav.logout')}</button></div></div></div>` +
      `</div></div>`
    );
  }

  function renderAppFooter() {
    const year = new Date().getFullYear();
    return (
      `<div class="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('landing.footer.rights')}</p><div class="flex items-center gap-4 text-xs text-muted"><a href="#" class="hover:text-brand-500">${t('landing.footer.docs')}</a><a href="#" class="hover:text-brand-500">${t('landing.footer.help')}</a></div></div>`
    );
  }

  // ============================================================
  // Cookie banner + toasts
  // ============================================================
  function renderCookieBanner() {
    const ui = UIState.get();
    if (ui.cookiesAccepted && !ui.showCookieBanner) return '';
    if (!ui.showCookieBanner && ui.cookiesAccepted) return '';
    return (
      `<div class="surface-card fixed bottom-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl border p-5 shadow-theme-xl">` +
      `<div class="flex gap-3"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon('cookie', { size: 20 })}</span>` +
      `<div class="flex-1"><p class="text-sm font-semibold text-heading">${t('cookie.title')}</p><p class="mt-1 text-xs text-muted">${t('cookie.desc')} <a href="#" class="text-brand-500 hover:underline">${t('cookie.policy')}</a></p>` +
      `<div class="mt-3 flex gap-2"><button type="button" data-action="accept-cookies" class="h-9 rounded-lg bg-brand-500 px-4 text-xs font-medium text-white hover:bg-brand-600">${t('cookie.accept')}</button><button type="button" data-action="decline-cookies" class="h-9 rounded-lg border border-themed px-4 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('cookie.decline')}</button></div></div></div></div>`
    );
  }
  function updateCookieBanner() {
    const el = document.getElementById('tx-cookie');
    if (el) el.innerHTML = renderCookieBanner();
  }

  const TOAST_STYLES = {
    success: { border: 'border-success-200 dark:border-success-500/30', icon: 'check-circle', color: 'text-success-500' },
    error: { border: 'border-error-200 dark:border-error-500/30', icon: 'x', color: 'text-error-500' },
    warning: { border: 'border-warning-200 dark:border-warning-500/30', icon: 'bell', color: 'text-warning-500' },
    info: { border: 'border-blue-light-200 dark:border-blue-light-500/30', icon: 'bell', color: 'text-blue-light-500' },
  };
  function notify(message, type, duration) {
    type = type || 'info';
    duration = duration || 4000;
    const s = TOAST_STYLES[type] || TOAST_STYLES.info;
    const stack = document.getElementById('tx-toast-stack');
    if (!stack) {
      console.log('[notify]', message);
      return;
    }
    const el = document.createElement('div');
    el.className = 'pointer-events-auto flex w-80 items-start gap-3 rounded-lg border bg-white p-4 shadow-theme-md dark:bg-gray-dark ' + s.border;
    el.innerHTML =
      '<span class="' + s.color + '">' + icon(s.icon, { size: 20 }) + '</span>' +
      '<div class="flex-1"><p class="text-sm font-medium text-heading">' + message + '</p></div>' +
      '<button type="button" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">' + icon('x', { size: 16 }) + '</button>';
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  // ============================================================
  // DOM update helpers
  // ============================================================
  function updateNavbar() {
    const el = document.getElementById('tx-navbar');
    if (el) el.innerHTML = renderPublicNavbar();
  }
  function updateFooter() {
    const el = document.getElementById('tx-footer');
    if (el) el.innerHTML = renderPublicFooter();
  }
  function updateSidebar() {
    const el = document.getElementById('tx-sidebar');
    if (!el) return;
    el.style.width = UIState.get().sidebarCollapsed ? '90px' : '280px';
    el.innerHTML = renderSidebar();
  }
  function updateTopbar() {
    const el = document.getElementById('tx-topbar');
    if (el) el.innerHTML = renderTopbar();
  }
  function updateAppFooter() {
    const el = document.getElementById('tx-app-footer');
    if (el) el.innerHTML = renderAppFooter();
  }
  function updateSidebarMobile() {
    const el = document.getElementById('tx-sidebar');
    const overlay = document.getElementById('tx-sidebar-overlay');
    if (!el) return;
    const open = UIState.get().sidebarMobileOpen;
    el.classList.toggle('translate-x-0', open);
    el.classList.toggle('-translate-x-full', !open);
    if (overlay) overlay.classList.toggle('hidden', !open);
  }

  // ============================================================
  // Event delegation
  // ============================================================
  function closeAllMenus(except) {
    document.querySelectorAll('[id$="-menu"]').forEach((m) => {
      if (m !== except) m.classList.add('hidden');
    });
  }

  function handleClick(e) {
    const trigger = e.target.closest(
      '[data-action], [data-sort], [data-table-prev], [data-table-next], [data-tab], [data-modal-close], [data-enter-consult], [data-call-queue], [data-select-patient], [data-copy-code], [data-call-control], [data-end-call]'
    );

    if (!trigger || ((trigger.getAttribute('data-action') || '').indexOf('toggle-menu') === -1 && trigger.getAttribute('data-action') !== 'toggle-lang')) {
      closeAllMenus();
    }
    if (!trigger) return;

    // Tab switching (self-contained).
    if (trigger.hasAttribute('data-tab')) {
      const wrap = trigger.closest('[data-tabs]');
      if (wrap && typeof global.onTabChange === 'function') {
        global.onTabChange(Number(trigger.getAttribute('data-tab')), wrap);
      }
      return;
    }

    // Enter / start a consult (delegated to page handler).
    if (trigger.hasAttribute('data-enter-consult')) {
      if (typeof global.onEnterConsult === 'function') global.onEnterConsult(Number(trigger.getAttribute('data-enter-consult')));
      return;
    }

    // Call a queue entry (delegated to page handler).
    if (trigger.hasAttribute('data-call-queue')) {
      if (typeof global.onCallQueue === 'function')
        global.onCallQueue(Number(trigger.getAttribute('data-call-queue')), Number(trigger.getAttribute('data-consult')));
      return;
    }

    // Select a patient (delegated to page handler).
    if (trigger.hasAttribute('data-select-patient')) {
      if (typeof global.onSelectPatient === 'function') global.onSelectPatient(Number(trigger.getAttribute('data-select-patient')));
      return;
    }

    // Copy validation code.
    if (trigger.hasAttribute('data-copy-code')) {
      const code = trigger.getAttribute('data-copy-code');
      if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
      notify(t('prescriptions.codeCopied'), 'success');
      return;
    }

    // Video call control toggles (visual only).
    if (trigger.hasAttribute('data-call-control')) {
      const key = trigger.getAttribute('data-call-control');
      const pressed = trigger.getAttribute('aria-pressed') === 'true';
      trigger.setAttribute('aria-pressed', String(!pressed));
      trigger.classList.toggle('bg-error-500', !pressed);
      trigger.classList.toggle('hover:bg-error-600', !pressed);
      trigger.classList.toggle('bg-white/10', pressed);
      trigger.classList.toggle('hover:bg-white/20', pressed);
      // `on` = the new toggled state (true once the control is engaged).
      const on = !pressed;
      const stage = trigger.closest('[data-video-call]');
      if (stage) {
        if (key === 'cam') {
          const camoff = stage.querySelector('[data-pip-camoff]');
          const doc = stage.querySelector('[data-pip-doctor]');
          if (camoff && doc) {
            camoff.classList.toggle('hidden', !on);
            camoff.classList.toggle('flex', on);
            doc.classList.toggle('hidden', on);
          }
        } else if (key === 'mic') {
          const m = stage.querySelector('[data-pip-micoff]');
          if (m) {
            m.classList.toggle('hidden', !on);
            m.classList.toggle('flex', on);
          }
        } else if (key === 'share') {
          const sh = stage.querySelector('[data-call-sharing]');
          if (sh) {
            sh.classList.toggle('hidden', !on);
            sh.classList.toggle('flex', on);
          }
        }
      }
      return;
    }

    if (trigger.hasAttribute('data-end-call')) {
      if (typeof global.onEndCall === 'function') global.onEndCall();
      return;
    }

    // Table interactions.
    if (trigger.hasAttribute('data-sort')) {
      const wrap = trigger.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      const key = trigger.getAttribute('data-sort');
      if (cfg.sortKey === key) cfg.sortDir = cfg.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        cfg.sortKey = key;
        cfg.sortDir = 'asc';
      }
      renderTable(wrap.id);
      return;
    }
    if (trigger.hasAttribute('data-table-prev') || trigger.hasAttribute('data-table-next')) {
      const wrap = trigger.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      cfg.page += trigger.hasAttribute('data-table-next') ? 1 : -1;
      renderTable(wrap.id);
      return;
    }

    // Modal / drawer close.
    if (trigger.hasAttribute('data-modal-close')) {
      const m = trigger.closest('[data-modal], [data-drawer]');
      if (m) m.classList.add('hidden');
      return;
    }

    const action = trigger.getAttribute('data-action');
    switch (action) {
      case 'toggle-dark':
        UIState.toggleDarkMode();
        if (SHELL === 'public') updateNavbar();
        else if (SHELL === 'app') updateTopbar();
        if (typeof global.onThemeChange === 'function') setTimeout(global.onThemeChange, 50);
        break;
      case 'toggle-lang':
      case 'toggle-menu': {
        e.stopPropagation();
        const sel = trigger.getAttribute('data-menu');
        const menu = sel && document.querySelector(sel);
        closeAllMenus(menu);
        if (menu) menu.classList.toggle('hidden');
        break;
      }
      case 'set-lang':
        e.stopPropagation();
        closeAllMenus();
        if (global.I18n) global.I18n.setLang(trigger.getAttribute('data-lang'));
        break;
      case 'toggle-mobile-menu':
        document.getElementById('tx-mobile-menu') && document.getElementById('tx-mobile-menu').classList.toggle('hidden');
        break;
      case 'toggle-sidebar':
        UIState.toggleSidebar();
        updateSidebar();
        break;
      case 'toggle-sidebar-responsive':
        if (window.innerWidth < 1024) UIState.toggleSidebarMobile();
        else {
          UIState.toggleSidebar();
          updateSidebar();
        }
        break;
      case 'close-sidebar-mobile':
        UIState.toggleSidebarMobile(false);
        break;
      case 'logout':
        Auth.logout();
        window.location.href = 'login.html';
        break;
      case 'accept-cookies':
        UIState.acceptCookies();
        updateCookieBanner();
        break;
      case 'decline-cookies':
        UIState.declineCookies();
        updateCookieBanner();
        break;
      case 'open-cookie-banner':
        UIState.openCookieBanner();
        updateCookieBanner();
        break;
    }
  }

  function handleInput(e) {
    const search = e.target.closest('[data-table-search]');
    if (search) {
      const wrap = search.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      cfg.search = search.value;
      cfg.page = 1;
      renderTable(wrap.id);
      const input = document.querySelector(`#${wrap.id} [data-table-search]`);
      if (input) {
        input.focus();
        const v = input.value;
        input.setSelectionRange(v.length, v.length);
      }
    }
  }

  // ============================================================
  // Init
  // ============================================================
  function buildPublicShell(inner) {
    return (
      `<div class="flex min-h-screen flex-col" style="background-color:var(--tx-body-bg)">` +
      `<header id="tx-navbar" class="surface-header sticky top-0 z-40 border-b border-themed backdrop-blur"></header>` +
      `<main id="tx-main" class="flex-1">${inner}</main>` +
      `<footer id="tx-footer" class="border-t border-themed surface-card"></footer>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildAppShell(inner) {
    return (
      `<div class="flex h-screen overflow-hidden" style="background-color:var(--tx-body-bg)">` +
      `<aside id="tx-sidebar" class="surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-transform duration-300 -translate-x-full lg:static lg:translate-x-0" style="width:280px"></aside>` +
      `<div id="tx-sidebar-overlay" class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden hidden" data-action="close-sidebar-mobile"></div>` +
      `<div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">` +
      `<header id="tx-topbar" class="surface-header sticky top-0 z-30 flex w-full border-b"></header>` +
      `<main class="flex-1"><div class="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">${inner}</div></main>` +
      `<footer id="tx-app-footer" class="surface-header border-t px-4 py-4 md:px-6 2xl:px-10"></footer>` +
      `</div>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildBlankShell(inner) {
    return inner + `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>`;
  }

  function init() {
    const app = document.getElementById('app');
    if (!app) return;

    // Guard app shell + any page with data-guard="true".
    if (SHELL === 'app' || document.body.getAttribute('data-guard') === 'true') {
      if (!Auth.requireAuth()) return;
    }

    const inner = app.innerHTML;
    if (SHELL === 'app') app.outerHTML = buildAppShell(inner);
    else if (SHELL === 'blank') app.outerHTML = buildBlankShell(inner);
    else app.outerHTML = buildPublicShell(inner);

    global.UIToast = notify;
    global.notify = notify;

    const renderChrome = () => {
      if (SHELL === 'public') {
        updateNavbar();
        updateFooter();
        updateCookieBanner();
      } else if (SHELL === 'app') {
        updateSidebar();
        updateTopbar();
        updateAppFooter();
        updateSidebarMobile();
        updateCookieBanner();
      }
    };
    renderChrome();

    document.addEventListener('i18n:changed', () => {
      renderChrome();
      if (typeof global.renderPage === 'function') global.renderPage();
    });

    UIState.subscribe(() => {
      if (SHELL === 'app') updateSidebarMobile();
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMenus();
        document.querySelectorAll('[data-modal]:not(.hidden), [data-drawer]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        if (UIState.get().sidebarMobileOpen) UIState.toggleSidebarMobile(false);
      }
    });

    if (global.I18n) global.I18n.whenReady(() => typeof global.renderPage === 'function' && global.renderPage());
    else if (typeof global.renderPage === 'function') global.renderPage();
  }

  // Expose helpers for pages.
  global.UI = {
    t,
    lang,
    fmt,
    fmtCompact,
    fmtDate,
    fmtDateTime,
    fmtTime,
    fmtDuration,
    fromNow,
    age,
    icon,
    notify,
    avatar,
    presenceDot,
    badge,
    consultStatusPill,
    consultTypePill,
    kpiCard,
    emptyState,
    breadcrumb,
    pageHeader,
    switchToggle,
    filterBar,
    specialtyCard,
    doctorCard,
    consultRow,
    queueItem,
    prescriptionItem,
    videoCallMock,
    chatPanel,
    tabs,
    modal,
    openModal,
    closeModal,
    drawer,
    openDrawer,
    closeDrawer,
    dataTable,
    renderTable,
    patientTable,
    pagination,
  };
  global.Layout = { init, updateSidebar, updateTopbar, updateNavbar, updateFooter };

  if (document.getElementById('app')) init();
  else document.addEventListener('DOMContentLoaded', init);
})(window);
