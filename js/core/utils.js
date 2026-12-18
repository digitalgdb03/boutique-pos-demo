/* ================================================================ */
/*  Utilidades generales: formato, fechas, DOM y validación         */
/* ================================================================ */
const Utils = (() => {
  const round2 = n => Math.round((Number(n) || 0) * 100) / 100;
  const fmtUSD = n => '$' + (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtBs = n => 'Bs ' + (Number(n) || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtNum = n => (Number(n) || 0).toLocaleString('es-VE');
  const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);

  const pad = n => String(n).padStart(2, '0');
  const toISODate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fmtDate = d => new Date(d).toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const fmtDateTime = ts => new Date(ts).toLocaleString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const fmtDayShort = d => new Date(d).toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit' });
  const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const endOfDay = d => { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

  const uid = () => Math.random().toString(36).slice(2, 10);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = nombre => (nombre || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const matches = (q, ...campos) => { const n = norm(q).trim(); return !n || campos.some(c => norm(c).includes(n)); };

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  const DOC_TIPOS = ['V', 'E', 'J', 'P'];
  const splitDoc = doc => { const m = /^([VEJP])-(.*)$/i.exec(doc || ''); return m ? { tipo: m[1].toUpperCase(), numero: m[2] } : { tipo: 'V', numero: doc || '' }; };

  /** Limpia en vivo los inputs marcados con data-numeric="int" | "decimal". */
  function installNumericGuard() {
    document.addEventListener('input', e => {
      const el = e.target;
      if (!el.matches || !el.matches('[data-numeric]')) return;
      const val = el.value;
      let cleaned;
      if (el.dataset.numeric === 'decimal') {
        cleaned = val.replace(/,/g, '.').replace(/[^0-9.]/g, '');
        const parts = cleaned.split('.');
        if (parts.length > 2) cleaned = parts[0] + '.' + parts.slice(1).join('');
      } else {
        cleaned = val.replace(/[^0-9]/g, '');
      }
      if (cleaned !== val) el.value = cleaned;
    });
  }

  return {
    round2, fmtUSD, fmtBs, fmtNum, pct,
    toISODate, fmtDate, fmtDateTime, fmtDayShort, startOfDay, endOfDay, addDays,
    uid, esc, initials, norm, matches, $, $$,
    DOC_TIPOS, splitDoc, installNumericGuard,
  };
})();
