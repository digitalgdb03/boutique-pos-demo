/* ================================================================ */
/*  Detalle de una venta (incluye el plan de Cashea)                 */
/* ================================================================ */
const VentaDetalle = {
  open(v) {
    const { esc, fmtUSD, fmtBs, fmtDateTime, fmtDate } = Utils;
    const rows = v.items.map(i => `<tr>
      <td><div class="strong">${esc(i.nombre)}</div><div class="muted mono">${esc(i.codigo)}</div></td>
      <td>${UI.variante(i)}</td>
      <td class="center">${i.cantidad}</td>
      <td class="right tnum">${fmtUSD(i.precioUSD)}</td>
      <td class="right tnum strong">${fmtUSD(i.precioUSD * i.cantidad)}</td>
    </tr>`).join('');

    let cashea = '';
    if (v.cashea) {
      const c = v.cashea;
      cashea = `<div class="cashea-box" style="margin-top:18px">
        <div class="h">Cashea · Orden ${esc(c.orden)}</div>
        <div class="grid g2" style="gap:6px 16px;font-size:13px">
          <div>Inicial en tienda (${c.inicialPct}%): <b>${fmtUSD(c.inicialUSD)}</b></div>
          <div>Pagada con: <b>${esc(c.metodoInicial)}</b>${c.refInicial ? ' · ' + esc(c.refInicial) : ''}</div>
          <div>Financiado por Cashea: <b>${fmtUSD(c.financiadoUSD)}</b></div>
        </div>
        <div style="font-size:12px;margin-top:10px">Cuotas del cliente con Cashea: ${c.cuotas.map(q => `<span class="chip" style="background:#fff;margin:2px 4px 0 0">${q.n}) ${fmtUSD(q.monto)} · ${fmtDate(q.fecha)}</span>`).join('')}</div>
      </div>`;
    }

    Modal.open({
      title: 'Venta ' + v.numero, size: 'lg',
      body: `
        <div class="grid g4" style="gap:12px 18px;margin-bottom:16px">
          <div><div class="muted" style="font-size:12px">Cliente</div><div class="strong">${esc(v.clienteNombre)}</div><div class="muted" style="font-size:12px">${esc(v.clienteDoc || '')}</div></div>
          <div><div class="muted" style="font-size:12px">Fecha</div><div>${fmtDateTime(v.ts)}</div></div>
          <div><div class="muted" style="font-size:12px">Método de pago</div><div>${UI.metodoBadge(v.metodo)}${v.referencia ? ` <span class="muted" style="font-size:12px">${esc(v.referencia)}</span>` : ''}</div></div>
          <div><div class="muted" style="font-size:12px">Vendedor</div><div>${esc(v.vendedorNombre || '—')}</div></div>
        </div>
        <div class="tablewrap card"><table>
          <thead><tr><th>Producto</th><th>Talla / color</th><th class="center">Cant.</th><th class="right">P. unit.</th><th class="right">Total</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
        <div style="margin-left:auto;max-width:300px;margin-top:14px;font-size:14px">
          <div class="row between"><span class="muted">Subtotal</span><span class="tnum">${fmtUSD(v.subtotalUSD)}</span></div>
          ${v.descuentoUSD > 0 ? `<div class="row between" style="color:var(--accent-600)"><span>Descuento (${v.descuentoPct}%)</span><span class="tnum">- ${fmtUSD(v.descuentoUSD)}</span></div>` : ''}
          <div class="row between" style="border-top:1px solid var(--slate-200);margin-top:6px;padding-top:6px"><b>Total</b><b class="tnum">${fmtUSD(v.totalUSD)}</b></div>
          <div class="row between muted" style="font-size:12px"><span>Tasa ${v.tasa.toFixed(2)}</span><span class="tnum">${fmtBs(v.totalUSD * v.tasa)}</span></div>
        </div>
        ${cashea}`,
      footer: `<div class="modal-foot">
        <button class="btn btn-primary" id="vd-pdf"><span class="ic">${Icons.download}</span>Descargar PDF</button>
      </div>`,
      onMount: () => {
        Utils.$('#vd-pdf').onclick = () => PdfService.notaVenta(v);
      },
    });
  },
};
