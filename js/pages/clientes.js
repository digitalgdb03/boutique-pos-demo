/* ================================================================ */
/*  Página: clientes                                                 */
/* ================================================================ */
Pages.clientes = {
  render(c) {
    c.innerHTML = `
    <div class="stack">
      <div class="row between wrap">
        ${UI.search('cli-q', 'Buscar por nombre, cédula, teléfono o correo…', Store.ui.cliQ, 420)}
        <button class="btn btn-primary" id="cli-new"><span class="ic">${Icons.plus}</span>Nuevo cliente</button>
      </div>
      <div class="card"><div class="tablewrap"><table>
        <thead><tr><th>Cliente</th><th>Cédula / RIF</th><th class="hide-sm">Contacto</th><th class="center">Compras</th><th class="right">Total comprado</th><th class="hide-sm">Última compra</th><th></th></tr></thead>
        <tbody id="cli-tbody"></tbody>
      </table></div></div>
    </div>`;
    Utils.$('#cli-q').oninput = e => { Store.ui.cliQ = e.target.value; this.paintRows(); };
    Utils.$('#cli-new').onclick = () => ClienteForm.open(null, { onSaved: () => this.paintRows() });
    UI.wireClear(c);
    this.paintRows();
  },

  paintRows() {
    const { esc, fmtUSD, fmtDate } = Utils;
    const list = ClientesService.list(Store.ui.cliQ);
    const tbody = Utils.$('#cli-tbody'); if (!tbody) return;
    tbody.innerHTML = list.length ? list.map(cl => {
      const r = ClientesService.resumenCompras(cl.id);
      return `<tr>
        <td class="strong">${esc(cl.nombre)}</td>
        <td class="mono muted">${esc(cl.doc)}</td>
        <td class="hide-sm"><div>${esc(cl.telefono)}</div><div class="muted" style="font-size:12px">${esc(cl.email || '')}</div></td>
        <td class="center"><span class="badge ${r.compras ? 'ink' : 'slate'}">${r.compras}</span></td>
        <td class="right tnum strong">${fmtUSD(r.total)}</td>
        <td class="hide-sm muted">${r.ultima ? fmtDate(r.ultima) : '—'}</td>
        <td class="right nowrap">
          <button class="iconbtn view" title="Historial de compras" data-hist="${cl.id}">${Icons.receipt}</button>
          <button class="iconbtn edit" title="Editar" data-edit="${cl.id}">${Icons.edit}</button>
          <button class="iconbtn danger" title="Eliminar" data-del="${cl.id}">${Icons.trash}</button>
        </td>
      </tr>`;
    }).join('') : `<tr><td colspan="7">${UI.empty('No hay clientes que coincidan.')}</td></tr>`;

    tbody.querySelectorAll('[data-hist]').forEach(b => b.onclick = () => this.openHistorial(ClientesService.get(b.dataset.hist)));
    tbody.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => ClienteForm.open(ClientesService.get(b.dataset.edit), { onSaved: () => this.paintRows() }));
    tbody.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      const cl = ClientesService.get(b.dataset.del);
      Confirm.ask({
        title: 'Eliminar cliente', confirmLabel: 'Eliminar', message: `¿Eliminar a "${cl.nombre}" (${cl.doc})?`,
        onConfirm: () => {
          const r = ClientesService.remove(cl.id);
          if (!r.ok) { Toast.show(r.error, 'error'); return; }
          Toast.show('Cliente eliminado.'); this.paintRows();
        },
      });
    });
  },

  openHistorial(cl) {
    const { esc, fmtUSD, fmtDateTime } = Utils;
    const ventas = VentasService.list().filter(v => v.clienteId === cl.id);
    const r = ClientesService.resumenCompras(cl.id);
    Modal.open({
      title: 'Compras de ' + cl.nombre, size: 'lg', footer: false,
      body: `
        <div class="grid g3c" style="margin-bottom:16px">
          ${UI.stat({ label: 'Compras', value: r.compras })}
          ${UI.stat({ label: 'Total comprado', value: fmtUSD(r.total), tone: 'green' })}
          ${UI.stat({ label: 'Ticket promedio', value: fmtUSD(r.compras ? r.total / r.compras : 0), tone: 'accent' })}
        </div>
        <div class="card tablewrap"><table>
          <thead><tr><th>N°</th><th>Fecha</th><th>Prendas</th><th>Método</th><th class="right">Total</th></tr></thead>
          <tbody>${ventas.map(v => `<tr style="cursor:pointer" data-v="${v.id}">
            <td class="mono strong">${v.numero}</td><td class="muted">${fmtDateTime(v.ts)}</td>
            <td style="font-size:12px">${v.items.map(i => esc(`${i.cantidad}× ${i.nombre} (${i.talla}/${i.color})`)).join('<br>')}</td>
            <td>${UI.metodoBadge(v.metodo)}</td><td class="right tnum strong">${fmtUSD(v.totalUSD)}</td>
          </tr>`).join('') || `<tr><td colspan="5">${UI.empty('Este cliente aún no tiene compras.')}</td></tr>`}</tbody>
        </table></div>`,
      onMount: () => Utils.$$('[data-v]').forEach(r => r.onclick = () => VentaDetalle.open(VentasService.get(r.dataset.v))),
    });
  },
};
