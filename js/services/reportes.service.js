/* ================================================================ */
/*  Reportes de ventas                                               */
/* ================================================================ */
const ReportesService = {
  PERIODOS: [{ v: 'hoy', l: 'Hoy' }, { v: 'semana', l: 'Esta semana' }, { v: 'mes', l: 'Este mes' }, { v: '30d', l: 'Últimos 30 días' }],

  rango({ periodo, desde, hasta }) {
    const { startOfDay, endOfDay, addDays } = Utils;
    const now = new Date();
    if (desde && hasta) {
      const s = new Date(desde + 'T00:00:00'), e = new Date(hasta + 'T23:59:59');
      return s <= e ? { start: s, end: e, label: 'Personalizado', custom: true } : { start: e, end: s, label: 'Personalizado', custom: true };
    }
    if (periodo === 'hoy') return { start: startOfDay(now), end: endOfDay(now), label: 'Hoy' };
    if (periodo === 'semana') { const dow = (now.getDay() + 6) % 7; const s = startOfDay(addDays(now, -dow)); return { start: s, end: endOfDay(addDays(s, 6)), label: 'Esta semana' }; }
    if (periodo === '30d') return { start: startOfDay(addDays(now, -29)), end: endOfDay(now), label: 'Últimos 30 días' };
    return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: endOfDay(new Date(now.getFullYear(), now.getMonth() + 1, 0)), label: 'Este mes' };
  },

  ventasEn(rango) {
    return Store.data.ventas.filter(v => v.ts >= rango.start.getTime() && v.ts <= rango.end.getTime());
  },

  resumen(rango) {
    const ventas = this.ventasEn(rango);
    const r = {
      ventas, count: ventas.length, total: 0, costo: 0, descuentos: 0, unidades: 0,
      porMetodo: {}, caja: {}, porCategoria: {}, porVendedor: {}, porProducto: {}, porTalla: {},
      cashea: { count: 0, total: 0, inicial: 0, financiado: 0 },
    };
    const add = (map, k, monto, cant) => { map[k] = map[k] || { total: 0, count: 0 }; map[k].total += monto; map[k].count += cant || 0; };

    ventas.forEach(v => {
      r.total += v.totalUSD; r.descuentos += v.descuentoUSD || 0;
      add(r.porMetodo, v.metodo, v.totalUSD, 1);
      add(r.porVendedor, v.vendedorNombre || '—', v.totalUSD, 1);
      if (v.cashea) {
        r.cashea.count++; r.cashea.total += v.totalUSD; r.cashea.inicial += v.cashea.inicialUSD; r.cashea.financiado += v.cashea.financiadoUSD;
        add(r.caja, v.cashea.metodoInicial, v.cashea.inicialUSD, 1);
      } else add(r.caja, v.metodo, v.totalUSD, 1);

      const factor = v.subtotalUSD > 0 ? v.totalUSD / v.subtotalUSD : 1;
      v.items.forEach(i => {
        const monto = i.precioUSD * i.cantidad * factor;
        r.costo += (i.costoUSD || 0) * i.cantidad; r.unidades += i.cantidad;
        add(r.porCategoria, i.categoria || 'Sin categoría', monto, i.cantidad);
        add(r.porTalla, i.talla, monto, i.cantidad);
        const k = i.productoId;
        r.porProducto[k] = r.porProducto[k] || { codigo: i.codigo, nombre: i.nombre, total: 0, count: 0, costo: 0 };
        r.porProducto[k].total += monto; r.porProducto[k].count += i.cantidad; r.porProducto[k].costo += (i.costoUSD || 0) * i.cantidad;
      });
    });
    r.utilidad = r.total - r.costo;
    r.margen = Utils.pct(r.utilidad, r.total);
    r.ticket = r.count ? r.total / r.count : 0;
    r.cobradoEnTienda = r.total - r.cashea.financiado;
    r.serie = this.serie(rango, ventas);
    return r;
  },

  /** Serie para gráfico de columnas: por día (≤ 31 días) o por semana. */
  serie(rango, ventas) {
    const { startOfDay, addDays, fmtDayShort } = Utils;
    const dias = Math.round((startOfDay(rango.end) - startOfDay(rango.start)) / 864e5) + 1;
    const paso = dias <= 31 ? 1 : 7;
    const out = [];
    for (let d = startOfDay(rango.start); d <= rango.end; d = addDays(d, paso)) {
      const fin = Math.min(addDays(d, paso).getTime() - 1, rango.end.getTime());
      const total = ventas.filter(v => v.ts >= d.getTime() && v.ts <= fin).reduce((s, v) => s + v.totalUSD, 0);
      out.push({ label: fmtDayShort(d), total });
    }
    return out;
  },

  /** Convierte un mapa {clave:{total,count}} en lista ordenada. */
  toList(map, by) {
    return Object.entries(map).map(([k, x]) => ({ label: k, ...x })).sort((a, b) => b[by || 'total'] - a[by || 'total']);
  },
  topProductos(r, n) { return Object.values(r.porProducto).sort((a, b) => b.count - a.count).slice(0, n || 5).map(p => ({ label: p.nombre, ...p })); },

  ventasUltimosDias(n) {
    const { startOfDay, endOfDay, addDays } = Utils;
    const rango = { start: startOfDay(addDays(new Date(), -(n - 1))), end: endOfDay(new Date()) };
    return this.serie(rango, this.ventasEn(rango));
  },
};
