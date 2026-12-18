/* ================================================================ */
/*  Ventas / facturación                                             */
/* ================================================================ */
const VentasService = {
  list() { return [...Store.data.ventas].sort((a, b) => b.ts - a.ts); },
  get(id) { return Store.data.ventas.find(v => v.id === id) || null; },

  filtrar({ q, metodo }) {
    return this.list().filter(v =>
      (!metodo || v.metodo === metodo) &&
      Utils.matches(q, v.numero, v.clienteNombre, v.clienteDoc, v.vendedorNombre, v.cashea ? v.cashea.orden : ''));
  },

  /** Totales de un carrito. */
  calcular(items, descuentoPct) {
    const { round2 } = Utils;
    const subtotalUSD = round2(items.reduce((s, i) => s + i.precioUSD * i.cantidad, 0));
    const pct = Math.min(100, Math.max(0, Number(descuentoPct) || 0));
    const descuentoUSD = round2(subtotalUSD * pct / 100);
    return { subtotalUSD, descuentoPct: pct, descuentoUSD, totalUSD: round2(subtotalUSD - descuentoUSD), unidades: items.reduce((s, i) => s + i.cantidad, 0) };
  },

  /** Valida el carrito contra el stock actual. Devuelve lista de errores. */
  validar(cart) {
    const errs = [];
    if (!cart.items.length) errs.push('Agrega al menos un producto.');
    if (!ClientesService.get(cart.clienteId)) errs.push('Busca o registra al cliente por su cédula/RIF.');
    if (!cart.metodo) errs.push('Selecciona el método de pago.');
    cart.items.forEach(i => {
      const p = ProductosService.get(i.productoId); const v = p && p.variantes.find(x => x.id === i.varianteId);
      if (!v) errs.push(`"${i.nombre}" ya no existe en el inventario.`);
      else if (i.cantidad > v.stock) errs.push(`"${i.nombre}" (${v.talla} / ${v.color}): solo hay ${v.stock} disponible(s).`);
    });
    if (cart.metodo === CONST.METODO_CASHEA) {
      const cfg = CasheaService.config();
      if (!cfg.activo) errs.push('Cashea está desactivado en Configuración.');
      if (!String(cart.casheaOrden || '').trim()) errs.push('Ingresa el número de orden de Cashea.');
      if (!cfg.iniciales.includes(Number(cart.casheaInicialPct))) errs.push('Selecciona el porcentaje de inicial de Cashea.');
      if (!cart.casheaMetodoInicial) errs.push('Indica con qué método pagó el cliente la inicial.');
    }
    return errs;
  },

  /** Registra la venta, descuenta stock y devuelve la venta creada. */
  crear(cart) {
    const errs = this.validar(cart);
    if (errs.length) return { ok: false, errors: errs };
    const cli = ClientesService.get(cart.clienteId);
    const vendedor = AuthService.currentUser();
    const t = this.calcular(cart.items, cart.descuentoPct);
    const tasa = Store.data.config.tasaBCV;
    const now = Date.now();
    const numero = 'NV-' + String(Store.data.ventas.length + 1).padStart(5, '0');

    let cashea = null;
    if (cart.metodo === CONST.METODO_CASHEA) {
      const cfg = CasheaService.config();
      const plan = CasheaService.plan(t.totalUSD, cart.casheaInicialPct, cfg.cuotas, cfg.diasEntreCuotas, new Date(now));
      cashea = {
        orden: cart.casheaOrden.trim(), inicialPct: plan.inicialPct, metodoInicial: cart.casheaMetodoInicial, refInicial: (cart.casheaRefInicial || '').trim(),
        inicialUSD: plan.inicialUSD, financiadoUSD: plan.financiadoUSD, cuotas: plan.cuotas,
      };
    }

    const venta = {
      id: Utils.uid(), numero, ts: now,
      clienteId: cli.id, clienteNombre: cli.nombre, clienteDoc: cli.doc,
      items: cart.items.map(i => ({ productoId: i.productoId, varianteId: i.varianteId, codigo: i.codigo, nombre: i.nombre, categoria: i.categoria, talla: i.talla, color: i.color, precioUSD: i.precioUSD, costoUSD: i.costoUSD, cantidad: i.cantidad })),
      subtotalUSD: t.subtotalUSD, descuentoPct: t.descuentoPct, descuentoUSD: t.descuentoUSD, totalUSD: t.totalUSD, tasa,
      metodo: cart.metodo, referencia: (cart.referencia || '').trim(),
      vendedorId: vendedor ? vendedor.id : '', vendedorNombre: vendedor ? vendedor.nombre : '', cashea,
    };
    venta.items.forEach(i => ProductosService.descontarVenta(i, numero));
    Store.data.ventas.push(venta);
    Store.save();
    ActividadService.log('Registró venta', `${numero} — ${cli.nombre} · ${Utils.fmtUSD(t.totalUSD)} · ${cart.metodo}${cashea ? ' (orden ' + cashea.orden + ')' : ''}`);
    return { ok: true, venta };
  },

  /** Costo de mercancía de una venta. */
  costo(v) { return v.items.reduce((s, i) => s + (i.costoUSD || 0) * i.cantidad, 0); },
};
