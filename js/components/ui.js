/* ================================================================ */
/*  Piezas de interfaz reutilizables (devuelven HTML)                */
/* ================================================================ */
const UI = {
  stat({ label, value, sub, tone }) {
    return `<div class="stat ${tone || ''}"><div class="l">${Utils.esc(label)}</div><div class="v tnum">${value}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;
  },

  /** Monto en USD con su equivalente en Bs debajo. */
  money(usd, tasa) {
    const t = tasa || ConfigService.tasa();
    return `<div class="money"><div class="u tnum">${Utils.fmtUSD(usd)}</div><div class="b tnum">${Utils.fmtBs(usd * t)}</div></div>`;
  },

  /** Barras horizontales. list: [{label,total,count}] */
  bars(list, { color, fmt, countSuffix, empty } = {}) {
    if (!list.length || !list.some(x => x.total > 0)) return this.empty(empty || 'Sin datos para este período.');
    const max = Math.max(...list.map(x => x.total), 1);
    const f = fmt || Utils.fmtUSD;
    return list.map(x => `<div class="bar-row">
      <div class="bar-lbl"><span>${Utils.esc(x.label)}${x.badge || ''}</span><span class="tnum muted">${f(x.total)}${countSuffix && x.count != null ? ` · ${x.count} ${countSuffix}` : ''}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round(x.total / max * 100)}%;background:${x.color || color || 'var(--ink-700)'}"></div></div>
    </div>`).join('');
  },

  /** Gráfico de columnas simple. serie: [{label,total}] */
  columns(serie) {
    if (!serie.some(x => x.total > 0)) return this.empty('Sin ventas en este período.');
    const max = Math.max(...serie.map(x => x.total), 1);
    const step = Math.ceil(serie.length / 12);
    return `<div class="cols">${serie.map((x, i) => `<div class="col" title="${Utils.esc(x.label)}: ${Utils.fmtUSD(x.total)}">
      ${serie.length <= 14 && x.total > 0 ? `<div class="col-val tnum">$${Math.round(x.total)}</div>` : ''}
      <div class="col-bar ${x.total ? '' : 'zero'}" style="height:${Math.max(2, Math.round(x.total / max * 100))}%"></div>
      <div class="col-lbl">${i % step === 0 ? Utils.esc(x.label) : '&nbsp;'}</div>
    </div>`).join('')}</div>`;
  },

  search(id, placeholder, value, maxWidth) {
    return `<div class="search-wrap" style="${maxWidth ? `max-width:${maxWidth}px;` : ''}flex:1"><input class="input" id="${id}" placeholder="${Utils.esc(placeholder)}" value="${Utils.esc(value)}" autocomplete="off"><button type="button" class="search-clear" data-clear="${id}" title="Limpiar">&times;</button></div>`;
  },
  wireClear(root) {
    (root || document).querySelectorAll('[data-clear]').forEach(b => b.onclick = () => {
      const inp = document.getElementById(b.dataset.clear); if (!inp) return;
      inp.value = ''; inp.dispatchEvent(new Event('input')); inp.focus();
    });
  },

  colorDot(color) {
    const c = CONST.COLORES[color];
    return `<span class="dot" style="background:${c || 'var(--slate-300)'}"></span>`;
  },
  variante(v) { return `<span class="chip">${this.colorDot(v.color)}${Utils.esc(v.talla)} · ${Utils.esc(v.color)}</span>`; },

  metodoBadge(metodo) {
    if (metodo === CONST.METODO_CASHEA) return '<span class="badge cashea">Cashea</span>';
    return `<span class="badge ${CONST.METODOS_DIVISA.includes(metodo) ? 'green' : 'slate'}">${Utils.esc(metodo)}</span>`;
  },

  empty(msg) { return `<div class="empty">${Utils.esc(msg)}</div>`; },
  errors(list) { return `<div class="err" style="margin-bottom:14px">${list.map(Utils.esc).join('<br>')}</div>`; },
  options(list, selected, { valueKey, labelKey, placeholder } = {}) {
    const opts = list.map(x => {
      const v = valueKey ? x[valueKey] : x, l = labelKey ? x[labelKey] : x;
      return `<option value="${Utils.esc(v)}" ${String(v) === String(selected) ? 'selected' : ''}>${Utils.esc(l)}</option>`;
    }).join('');
    return (placeholder ? `<option value="">${Utils.esc(placeholder)}</option>` : '') + opts;
  },
};
