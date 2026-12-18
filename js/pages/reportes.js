/* ================================================================ */
/*  Página: reportes de ventas                                       */
/* ================================================================ */
Pages.reportes = {
  render(c) {
    const f = Store.ui.rep;
    const rango = ReportesService.rango(f);
    const r = ReportesService.resumen(rango);
    const { fmtUSD, fmtBs, fmtDate } = Utils;
    const tasa = ConfigService.tasa();
    const L = (map, by) => ReportesService.toList(map, by);
    const conCashea = list => list.map(x => x.label === CONST.METODO_CASHEA ? { ...x, color: 'var(--cashea)' } : x);

    c.innerHTML = `
    <div class="stack">
      <div class="card" style="padding:14px 16px">
        <div class="row between wrap" style="align-items:flex-end">
          <div class="tabs">${ReportesService.PERIODOS.map(p => `<button class="btn btn-sm ${!rango.custom && f.periodo === p.v ? 'btn-primary' : 'btn-ghost'}" data-per="${p.v}">${p.l}</button>`).join('')}</div>
          <div class="row wrap" style="align-items:flex-end;gap:10px">
            <label class="field"><span>Desde</span><input class="input" type="date" id="rp-desde" value="${f.desde}"></label>
            <label class="field"><span>Hasta</span><input class="input" type="date" id="rp-hasta" value="${f.hasta}"></label>
            <button class="btn btn-accent" id="rp-pdf"><span class="ic">${Icons.download}</span>Descargar PDF</button>
          </div>
        </div>
        <div class="muted" style="font-size:13px;margin-top:10px">Mostrando <b>${rango.label}</b>: ${fmtDate(rango.start)} – ${fmtDate(rango.end)}${rango.custom ? ' · <button class="link" id="rp-clear">Quitar rango personalizado</button>' : ''}${f.desde && !f.hasta || !f.desde && f.hasta ? ' · <span style="color:var(--accent-600)">Completa ambas fechas para usar un rango personalizado.</span>' : ''}</div>
      </div>

      <div class="grid g4">
        ${UI.stat({ label: 'Ventas totales', value: fmtUSD(r.total), sub: fmtBs(r.total * tasa), tone: 'green' })}
        ${UI.stat({ label: 'N° de ventas', value: r.count, sub: 'Ticket promedio ' + fmtUSD(r.ticket), tone: 'accent' })}
        ${UI.stat({ label: 'Prendas vendidas', value: r.unidades, sub: r.descuentos > 0 ? 'Descuentos: ' + fmtUSD(r.descuentos) : 'Sin descuentos' })}
        ${UI.stat({ label: 'Utilidad bruta', value: fmtUSD(r.utilidad), sub: `margen ${r.margen}% · costo ${fmtUSD(r.costo)}`, tone: r.utilidad >= 0 ? 'green' : 'red' })}
      </div>
      <div class="grid g2">
        ${UI.stat({ label: 'Cobrado en tienda', value: fmtUSD(r.cobradoEnTienda), sub: 'ventas normales + iniciales de Cashea' })}
        ${UI.stat({ label: 'Financiado por Cashea', value: fmtUSD(r.cashea.financiado), sub: `${r.cashea.count} venta(s) con Cashea · ${fmtUSD(r.cashea.total)} vendidos`, tone: 'cashea' })}
      </div>

      <div class="card"><div class="card-h"><h3>Ventas en el período</h3><span class="muted" style="font-size:12px">USD ${(rango.end - rango.start) / 864e5 > 31 ? 'por semana' : 'por día'}</span></div><div class="card-b">${UI.columns(r.serie)}</div></div>

      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>Ventas por método de pago</h3></div><div class="card-b">${UI.bars(conCashea(L(r.porMetodo)), { countSuffix: 'venta(s)' })}</div></div>
        <div class="card"><div class="card-h"><h3>Dinero recibido en tienda por método</h3><span class="muted" style="font-size:12px">incluye iniciales Cashea</span></div><div class="card-b">${UI.bars(L(r.caja), { color: 'var(--green)', countSuffix: 'pago(s)' })}</div></div>
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>Ventas por categoría</h3></div><div class="card-b">${UI.bars(L(r.porCategoria), { color: 'var(--accent)', countSuffix: 'prenda(s)' })}</div></div>
        <div class="card"><div class="card-h"><h3>Prendas más vendidas</h3></div><div class="card-b">${UI.bars(ReportesService.topProductos(r, 8).map(p => ({ label: p.label, total: p.count, count: null })), { color: 'var(--ink-600)', fmt: n => n + ' und' })}</div></div>
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>Ventas por vendedor</h3></div><div class="card-b">${UI.bars(L(r.porVendedor), { color: 'var(--ink-700)', countSuffix: 'venta(s)' })}</div></div>
        <div class="card"><div class="card-h"><h3>Tallas más vendidas</h3></div><div class="card-b">${UI.bars(L(r.porTalla, 'count').slice(0, 8).map(x => ({ label: 'Talla ' + x.label, total: x.count, count: null })), { color: 'var(--accent-400)', fmt: n => n + ' und' })}</div></div>
      </div>
    </div>`;

    c.querySelectorAll('[data-per]').forEach(b => b.onclick = () => { f.periodo = b.dataset.per; f.desde = ''; f.hasta = ''; this.render(c); });
    Utils.$('#rp-desde').onchange = e => { f.desde = e.target.value; this.render(c); };
    Utils.$('#rp-hasta').onchange = e => { f.hasta = e.target.value; this.render(c); };
    const clear = Utils.$('#rp-clear'); if (clear) clear.onclick = () => { f.desde = ''; f.hasta = ''; this.render(c); };
    Utils.$('#rp-pdf').onclick = () => {
      if (!r.count) { Toast.show('No hay ventas en el período seleccionado.', 'error'); return; }
      PdfService.reporteVentas(r, rango);
      Toast.show('Reporte descargado.');
    };
  },
};
