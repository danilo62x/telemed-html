/* ===== Locale-aware formatting helpers — ports React src/lib/format.ts ===== */
(function (global) {
  const LOCALE_MAP = {
    'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
    en: { locale: 'en-US', currency: 'USD' },
    es: { locale: 'es-ES', currency: 'EUR' },
  };

  function cfg(lang) {
    return LOCALE_MAP[lang] || LOCALE_MAP['pt-BR'];
  }

  function formatCurrency(value, lang) {
    const c = cfg(lang);
    return new Intl.NumberFormat(c.locale, {
      style: 'currency',
      currency: c.currency,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  }

  function formatCompact(value, lang) {
    const c = cfg(lang);
    return new Intl.NumberFormat(c.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }

  function formatDate(iso, lang) {
    const c = cfg(lang);
    return new Intl.DateTimeFormat(c.locale, { dateStyle: 'medium' }).format(new Date(iso));
  }

  function formatDateTime(iso, lang) {
    const c = cfg(lang);
    return new Intl.DateTimeFormat(c.locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
  }

  function formatTime(iso, lang) {
    const c = cfg(lang);
    return new Intl.DateTimeFormat(c.locale, { timeStyle: 'short' }).format(new Date(iso));
  }

  // Age in whole years from an ISO birthdate.
  function age(birthdate) {
    const b = new Date(birthdate);
    const now = new Date();
    let years = now.getFullYear() - b.getFullYear();
    const m = now.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < b.getDate())) years--;
    return years;
  }

  // Duration in minutes as "Xmin" or "Xh Ymin".
  function formatDuration(minutes) {
    if (minutes <= 0) return '—';
    if (minutes < 60) return `${minutes}min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m ? `${h}h ${m}min` : `${h}h`;
  }

  // Elapsed time since `iso` as a mm:ss clock (for the live consult timer).
  function elapsedClock(iso) {
    const secs = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function fromNow(iso, lang) {
    const c = cfg(lang);
    const rtf = new Intl.RelativeTimeFormat(c.locale, { numeric: 'auto' });
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.round(diff / 60000);
    if (Math.abs(mins) < 60) return rtf.format(-mins, 'minute');
    const hours = Math.round(mins / 60);
    if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour');
    const days = Math.round(hours / 24);
    return rtf.format(-days, 'day');
  }

  global.Format = {
    formatCurrency,
    formatCompact,
    formatDate,
    formatDateTime,
    formatTime,
    formatDuration,
    elapsedClock,
    age,
    fromNow,
  };
})(window);
