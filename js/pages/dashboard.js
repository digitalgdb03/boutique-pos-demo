/* ================================================================ */
/*  Página: inicio (resumen)                                         */
/* ================================================================ */
Pages.dashboard = {
  render(c) {
    if (!AuthService.can('ventas')) { this.renderAlmacen(c); return; }
    const { fmtUSD, fmtBs, esc, fmtDateTime } = Utils;
    const tasa = ConfigService.tasa();
    const hoy = ReportesService.resumen(ReportesService.rango({ periodo: 'hoy' }));
    const mes = ReportesService.resumen(ReportesService.rango({ periodo: 'mes' }));
    const alertas = ProductosService.alertasStock();
    const semana = ReportesService.ventasUltimosDias(7);
    const recientes = VentasService.list().slice(0, 6);
    const metodos = ReportesService.toList(mes.porMetodo).map(x => x.label === CONST.METODO_CASHEA ? { ...x, color: 'var(--cashea)' } : x);

    c.innerHTML = `
    <div class="stack">
      <div class="grid g4">
        ${UI.stat({ label: 'Ventas de hoy', value: fmtUSD(hoy.total), sub: `${fmtBs(hoy.total * tasa)} · ${hoy.count} venta(s)`, tone: 'green' })}
        ${UI.stat({ label: 'Ventas del mes', value: fmtUSD(mes.total), sub: `${mes.count} venta(s) · ${mes.unidades} prenda(s)`, tone: 'accent' })}
        ${UI.stat({ label: 'Ventas con Cashea (mes)', value: fmtUSD(mes.cashea.total), sub: `${mes.cashea.count} venta(s)`, tone: 'cashea' })}
        ${UI.stat({ label: 'Alertas de stock', value: alertas.length, sub: 'tallas/colores por reponer', tone: alertas.length ? 'red' : 'green' })}
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>Ventas de los últimos 7 días</h3><span class="muted" style="font-size:12px">USD</span></div><div class="card-b">${UI.columns(semana)}</div></div>
        <div class="card"><div class="card-h"><h3>Métodos de pago del mes</h3></div><div class="card-b">${UI.bars(metodos, { countSuffix: 'venta(s)' })}</div></div>
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>Lo más vendido del mes</h3></div><div class="card-b">${UI.bars(ReportesService.topProductos(mes, 5).map(p => ({ label: p.label, total: p.count, count: null })), { color: 'var(--accent)', fmt: n => n + ' prenda(s)' })}</div></div>
        <div class="card">
          <div class="card-h"><h3>Por reponer</h3><span class="badge ${alertas.length ? 'red' : 'green'}">${alertas.length} alerta(s)</span></div>
          <div style="max-height:290px;overflow-y:auto">
            ${alertas.length ? alertas.slice(0, 20).map(a => `<div class="list-row">
              <div><div class="strong">${esc(a.producto.nombre)}</div><div class="muted" style="font-size:12px"><span class="mono">${esc(a.producto.codigo)}</span> · ${UI.variante(a.variante)}</div></div>
              <div class="right"><span class="badge ${a.variante.stock <= 0 ? 'red' : 'amber'}">${a.variante.stock <= 0 ? 'Agotado' : a.variante.stock + ' und'}</span><div class="muted" style="font-size:11px">mín. ${a.producto.stockMin}</div></div>
            </div>`).join('') : UI.empty('Todo el inventario está por encima del mínimo.')}
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-h"><h3>Ventas recientes</h3><button class="link" id="db-ver-ventas">Ver todas</button></div>
        <div class="tablewrap"><table>
          <thead><tr><th>N°</th><th>Cliente</th><th class="hide-sm">Fecha</th><th>Método</th><th class="right">Total</th></tr></thead>
          <tbody>${recientes.map(v => `<tr style="cursor:pointer" data-venta="${v.id}">
            <td class="mono strong">${v.numero}</td><td class="strong">${esc(v.clienteNombre)}</td>
            <td class="hide-sm muted">${fmtDateTime(v.ts)}</td><td>${UI.metodoBadge(v.metodo)}</td>
            <td>${UI.money(v.totalUSD, v.tasa)}</td></tr>`).join('') || '<tr><td colspan="5">' + UI.empty('Aún no hay ventas.') + '</td></tr>'}</tbody>
        </table></div>
      </div>
    </div>`;
    Utils.$('#db-ver-ventas').onclick = () => Router.go('ventas');
    Utils.$$('[data-venta]').forEach(r => r.onclick = () => VentaDetalle.open(VentasService.get(r.dataset.venta), { onChange: () => this.render(c) }));
  },

  /** Inicio para el rol Almacén: enfocado en inventario. */
  renderAlmacen(c) {
    const { fmtUSD, esc, fmtDateTime } = Utils;
    const val = ProductosService.valorInventario();
    const alertas = ProductosService.alertasStock();
    const movs = ProductosService.movimientosRecientes(8);
    c.innerHTML = `
    <div class="stack">
      <div class="grid g4">
        ${UI.stat({ label: 'Productos', value: ProductosService.list().length, sub: `${ProductosService.categorias().length} categorías` })}
        ${UI.stat({ label: 'Prendas en existencia', value: val.unidades, sub: 'todas las tallas y colores', tone: 'accent' })}
        ${UI.stat({ label: 'Valor al costo', value: fmtUSD(val.costo), sub: 'Valor a precio de venta: ' + fmtUSD(val.venta), tone: 'green' })}
        ${UI.stat({ label: 'Alertas de stock', value: alertas.length, sub: 'tallas/colores por reponer', tone: alertas.length ? 'red' : 'green' })}
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>Por reponer</h3></div><div style="max-height:360px;overflow-y:auto">
          ${alertas.map(a => `<div class="list-row"><div><div class="strong">${esc(a.producto.nombre)}</div><div class="muted" style="font-size:12px">${UI.variante(a.variante)}</div></div><span class="badge ${a.variante.stock <= 0 ? 'red' : 'amber'}">${a.variante.stock} und</span></div>`).join('') || UI.empty('Sin alertas.')}
        </div></div>
        <div class="card"><div class="card-h"><h3>Movimientos recientes</h3></div><div>
          ${movs.map(m => `<div class="list-row"><div><div class="strong">${esc(m.tipo)} · ${esc(m.detalle)}</div><div class="muted" style="font-size:12px">${fmtDateTime(m.ts)} · ${esc(m.usuario)}${m.nota ? ' · ' + esc(m.nota) : ''}</div></div><span class="badge ${m.cantidad > 0 ? 'green' : 'red'}">${m.cantidad > 0 ? '+' : ''}${m.cantidad}</span></div>`).join('') || UI.empty('Sin movimientos.')}
        </div></div>
      </div>
    </div>`;
  },
};
