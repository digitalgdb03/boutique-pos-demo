/* ================================================================ */
/*  Documentos PDF (jsPDF + autotable)                               */
/* ================================================================ */
const PdfService = {
  INK: [19, 78, 74], ACCENT: [5, 150, 105],

  _doc() {
    if (!window.jspdf) { Toast.show('No se pudo cargar el generador de PDF (revisa la conexión a internet).', 'error'); return null; }
    return new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' });
  },

  _header(doc, titulo, sub) {
    const W = doc.internal.pageSize.getWidth();
    const n = Store.data.config.negocio;
    doc.setFillColor(...this.INK); doc.rect(0, 0, W, 6, 'F');
    doc.setTextColor(...this.INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(16);
    doc.text(n.nombre, 40, 42);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(110, 110, 110);
    doc.text(`RIF ${n.rifTipo}-${n.rifNumero} · ${n.telefono}${n.email ? ' · ' + n.email : ''}`, 40, 56);
    doc.text(n.direccion || '', 40, 68, { maxWidth: 300 });
    doc.setTextColor(...this.ACCENT); doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
    doc.text(titulo, W - 40, 42, { align: 'right' });
    if (sub) { doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(90, 90, 90); doc.text(sub, W - 40, 56, { align: 'right' }); }
    doc.setDrawColor(...this.INK); doc.setLineWidth(1.2); doc.line(40, 82, W - 40, 82);
    return W;
  },

  notaVenta(v) {
    const doc = this._doc(); if (!doc) return;
    const { fmtUSD, fmtBs, fmtDateTime, fmtDate } = Utils;
    const W = this._header(doc, 'NOTA DE VENTA', `N° ${v.numero} · ${fmtDateTime(v.ts)}`);
    const cli = ClientesService.get(v.clienteId) || { nombre: v.clienteNombre, doc: v.clienteDoc, telefono: '' };

    doc.setDrawColor(225, 225, 225); doc.setLineWidth(1); doc.roundedRect(40, 96, W - 80, 62, 4, 4);
    doc.setFontSize(8); doc.setTextColor(140, 140, 140);
    doc.text('CLIENTE', 52, 112); doc.text('CÉDULA / RIF', 260, 112); doc.text('ATENDIDO POR', 400, 112);
    doc.setFontSize(10); doc.setTextColor(40, 40, 40); doc.setFont('helvetica', 'bold');
    doc.text(cli.nombre, 52, 126, { maxWidth: 200 }); doc.text(cli.doc || '—', 260, 126); doc.text(v.vendedorNombre || '—', 400, 126, { maxWidth: 150 });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    doc.text(`Forma de pago: ${v.metodo}${v.referencia ? ' · Ref. ' + v.referencia : ''}`, 52, 146);

    doc.autoTable({
      startY: 172,
      head: [['Código', 'Descripción', 'Talla', 'Color', 'Cant.', 'P. Unit.', 'Total']],
      body: v.items.map(i => [i.codigo, i.nombre, i.talla, i.color, String(i.cantidad), fmtUSD(i.precioUSD), fmtUSD(i.precioUSD * i.cantidad)]),
      theme: 'striped', headStyles: { fillColor: this.INK, textColor: 255, fontSize: 8 }, bodyStyles: { fontSize: 8.5, textColor: 50 },
      columnStyles: { 0: { cellWidth: 52 }, 2: { halign: 'center', cellWidth: 40 }, 4: { halign: 'center', cellWidth: 36 }, 5: { halign: 'right' }, 6: { halign: 'right' } },
      margin: { left: 40, right: 40 },
    });
    let y = doc.lastAutoTable.finalY + 18; const bx = W - 250;
    const line = (lbl, val, bold) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.text(lbl, bx, y); doc.text(val, W - 40, y, { align: 'right' }); y += 15; };
    doc.setFontSize(9); doc.setTextColor(80, 80, 80);
    line('Subtotal:', fmtUSD(v.subtotalUSD));
    if (v.descuentoUSD > 0) line(`Descuento (${v.descuentoPct}%):`, '- ' + fmtUSD(v.descuentoUSD));
    doc.setDrawColor(...this.INK); doc.line(bx, y - 8, W - 40, y - 8); y += 6;
    doc.setFontSize(13); doc.setTextColor(...this.INK); line('TOTAL:', fmtUSD(v.totalUSD), true);
    doc.setFontSize(9); doc.setTextColor(110, 110, 110); line('Equivalente en Bs:', fmtBs(v.totalUSD * v.tasa));
    doc.setFontSize(8); doc.text(`Tasa BCV: ${fmtBs(v.tasa)} / $`, W - 40, y, { align: 'right' }); y += 18;

    if (v.cashea) {
      const c = v.cashea;
      doc.setFillColor(254, 249, 195); doc.setDrawColor(253, 230, 138);
      const h = 56 + c.cuotas.length * 13;
      doc.roundedRect(40, y, W - 80, h, 4, 4, 'FD');
      doc.setTextColor(113, 63, 18); doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
      doc.text(`Financiado con Cashea · Orden ${c.orden}`, 52, y + 18);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
      doc.text(`Inicial pagada en tienda (${c.inicialPct}%): ${fmtUSD(c.inicialUSD)} vía ${c.metodoInicial}${c.refInicial ? ' · Ref. ' + c.refInicial : ''}`, 52, y + 33);
      doc.text(`Monto financiado por Cashea: ${fmtUSD(c.financiadoUSD)} en ${c.cuotas.length} cuota(s):`, 52, y + 46);
      c.cuotas.forEach((q, idx) => doc.text(`Cuota ${q.n}: ${fmtUSD(q.monto)} — aprox. ${fmtDate(q.fecha)}`, 64, y + 59 + idx * 13));
      y += h + 14;
    }

    const ph = doc.internal.pageSize.getHeight();
    doc.setFontSize(8.5); doc.setTextColor(120, 120, 120);
    if (Store.data.config.negocio.mensajeNota) doc.text(Store.data.config.negocio.mensajeNota, W / 2, ph - 62, { align: 'center', maxWidth: W - 80 });
    doc.setDrawColor(225, 225, 225); doc.line(40, ph - 50, W - 40, ph - 50);
    doc.setFontSize(7.5); doc.text('Documento no fiscal. No sustituye a la factura legal.', W / 2, ph - 36, { align: 'center' });
    doc.save(v.numero + '.pdf');
  },

  reporteVentas(r, rango) {
    const doc = this._doc(); if (!doc) return;
    const { fmtUSD, fmtDate } = Utils;
    const W = this._header(doc, 'REPORTE DE VENTAS', `${rango.label} · ${fmtDate(rango.start)} – ${fmtDate(rango.end)}`);
    const table = (startY, head, body, colStyles) => {
      doc.autoTable({ startY, head: [head], body: body.length ? body : [head.map(() => '—')], theme: 'striped',
        headStyles: { fillColor: this.INK, textColor: 255, fontSize: 8 }, bodyStyles: { fontSize: 8.5, textColor: 50 },
        columnStyles: colStyles || {}, margin: { left: 40, right: 40 } });
      return doc.lastAutoTable.finalY;
    };
    const title = (txt, y) => { doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...this.INK); doc.text(txt, 40, y); return y + 8; };

    let y = table(98, ['Indicador', 'Valor'], [
      ['Ventas totales', fmtUSD(r.total)], ['N° de ventas', String(r.count)], ['Ticket promedio', fmtUSD(r.ticket)],
      ['Prendas vendidas', String(r.unidades)], ['Descuentos otorgados', fmtUSD(r.descuentos)],
      ['Costo de mercancía', fmtUSD(r.costo)], ['Utilidad bruta', `${fmtUSD(r.utilidad)} (${r.margen}%)`],
      ['Cobrado en tienda', fmtUSD(r.cobradoEnTienda)], ['Financiado por Cashea', fmtUSD(r.cashea.financiado)],    ], { 1: { halign: 'right' } });

    y = title('Ventas por método de pago', y + 24);
    y = table(y, ['Método', 'N° ventas', 'Total'], ReportesService.toList(r.porMetodo).map(x => [x.label, String(x.count), fmtUSD(x.total)]), { 1: { halign: 'center' }, 2: { halign: 'right' } });
    y = title('Ventas por categoría', y + 24);
    y = table(y, ['Categoría', 'Prendas', 'Total'], ReportesService.toList(r.porCategoria).map(x => [x.label, String(x.count), fmtUSD(x.total)]), { 1: { halign: 'center' }, 2: { halign: 'right' } });
    y = title('Productos más vendidos', y + 24);
    y = table(y, ['Código', 'Producto', 'Prendas', 'Total', 'Utilidad'], ReportesService.topProductos(r, 10).map(p => [p.codigo, p.nombre, String(p.count), fmtUSD(p.total), fmtUSD(p.total - p.costo)]), { 2: { halign: 'center' }, 3: { halign: 'right' }, 4: { halign: 'right' } });
    y = title('Ventas por vendedor', y + 24);
    table(y, ['Vendedor', 'N° ventas', 'Total'], ReportesService.toList(r.porVendedor).map(x => [x.label, String(x.count), fmtUSD(x.total)]), { 1: { halign: 'center' }, 2: { halign: 'right' } });

    doc.save(`Reporte-ventas-${Utils.toISODate(rango.start)}_${Utils.toISODate(rango.end)}.pdf`);
    ActividadService.log('Descargó reporte de ventas', `${rango.label} · ${fmtDate(rango.start)} – ${fmtDate(rango.end)}`);
  },
};
