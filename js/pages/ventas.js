/* ================================================================ */
/*  Página: historial de ventas                                      */
/* ================================================================ */
Pages.ventas = {
  render(c) {
    c.innerHTML = `
    <div class="stack">
      <div class="row wrap">
        ${UI.search('vt-q', 'Buscar por N°, cliente, cédula, vendedor u orden Cashea…', Store.ui.ventaQ, 420)}
        <select class="input" id="vt-met" style="max-width:200px"><option value="">Todos los métodos</option>${UI.options(CONST.METODOS_PAGO, Store.ui.ventaMetodo)}</select>
      </div>
      <div class="card"><div class="tablewrap"><table>
        <thead><tr><th>N°</th><th>Fecha</th><th>Cliente</th><th class="hide-sm">Vendedor</th><th>Método</th><th class="center hide-sm">Prendas</th><th class="right">Total</th><th></th></tr></thead>
        <tbody id="vt-tbody"></tbody>
      </table></div></div>
    </div>`;
    Utils.$('#vt-q').oninput = e => { Store.ui.ventaQ = e.target.value; this.paintRows(); };
    Utils.$('#vt-met').onchange = e => { Store.ui.ventaMetodo = e.target.value; this.paintRows(); };
    UI.wireClear(c);
    this.paintRows();
  },

  paintRows() {
    const { esc, fmtDateTime } = Utils;
    const list = VentasService.filtrar({ q: Store.ui.ventaQ, metodo: Store.ui.ventaMetodo });
    const tbody = Utils.$('#vt-tbody');
    tbody.innerHTML = list.length ? list.map(v => `<tr>
      <td class="mono strong">${v.numero}</td>
      <td class="muted nowrap" style="font-size:13px">${fmtDateTime(v.ts)}</td>
      <td><div class="strong">${esc(v.clienteNombre)}</div><div class="muted" style="font-size:12px">${esc(v.clienteDoc || '')}</div></td>
      <td class="hide-sm muted">${esc(v.vendedorNombre || '—')}</td>
      <td>${UI.metodoBadge(v.metodo)}</td>
      <td class="center hide-sm">${v.items.reduce((s, i) => s + i.cantidad, 0)}</td>
      <td>${UI.money(v.totalUSD, v.tasa)}</td>
      <td class="right nowrap"><button class="iconbtn view" title="Ver detalle" data-view="${v.id}">${Icons.view}</button><button class="iconbtn" title="Descargar PDF" data-pdf="${v.id}">${Icons.download}</button></td>
    </tr>`).join('') : `<tr><td colspan="8">${UI.empty('No hay ventas que coincidan.')}</td></tr>`;
    tbody.querySelectorAll('[data-view]').forEach(b => b.onclick = () => VentaDetalle.open(VentasService.get(b.dataset.view), { onChange: () => Router.refresh() }));
    tbody.querySelectorAll('[data-pdf]').forEach(b => b.onclick = () => PdfService.notaVenta(VentasService.get(b.dataset.pdf)));
  },
};
