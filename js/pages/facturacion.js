/* ================================================================ */
/*  Página: punto de venta                                           */
/*  Catálogo en cuadrícula + carrito a la derecha. Al tocar una      */
/*  prenda se elige talla y color; "Cobrar" (F2) abre el cobro.      */
/* ================================================================ */
Pages.facturacion = {
  filtro: { q: '', cat: 'Todas', genero: 'Todos' },

  render(c) {
    const { esc } = Utils;
    c.innerHTML = `
    <div>
      <div class="pos">
        <section class="card pos-cat">
          <div class="cat-head">
            ${UI.search('fac-q', 'Buscar prenda, código o marca…  (F3)', this.filtro.q)}
            <div class="tabs" style="margin-top:8px">${['Todos', ...CONST.GENEROS].map(g => `<button class="btn btn-sm ${g === this.filtro.genero ? 'btn-primary' : ''}" data-gen="${esc(g)}">${esc(g)}</button>`).join('')}</div>
            <div class="chips" id="fac-cats"></div>
          </div>
          <div class="prod-grid" id="fac-grid"></div>
        </section>
        <section class="card pos-cart">
          <div id="fac-cli"></div>
          <div class="cart-scroll" id="fac-lines"></div>
          <label class="desc-row">Descuento (%) <input class="input" id="fac-desc" type="text" inputmode="decimal" data-numeric="decimal" value="${Store.ui.cart.descuentoPct || ''}" placeholder="0"></label>
          <div id="fac-tots"></div>
          <div class="pos-btns">
            <button class="btn" id="fac-vaciar">Vaciar</button>
            <button class="btn btn-primary btn-lg grow" id="fac-cobrar">Cobrar <kbd>F2</kbd></button>
          </div>
        </section>
      </div>
      <div class="pos-barra">
        <button class="btn" id="fac-ver">Carrito <b id="pb-n"></b></button>
        <div class="pb-total"><b id="pb-total"></b><small id="pb-bs"></small></div>
        <button class="btn btn-primary" id="fac-cobrar-m">Cobrar</button>
      </div>
    </div>`;

    const q = Utils.$('#fac-q');
    q.oninput = () => { this.filtro.q = q.value; this.paintGrid(); };
    q.onkeydown = e => { if (e.key === 'Enter') { const first = Utils.$('#fac-grid .prod:not([disabled])'); if (first) first.click(); } };
    UI.wireClear(c);
    c.querySelectorAll('[data-gen]').forEach(b => b.onclick = () => {
      this.filtro.genero = b.dataset.gen;
      c.querySelectorAll('[data-gen]').forEach(x => x.classList.toggle('btn-primary', x === b));
      this.paintCats(); this.paintGrid();
    });
    Utils.$('#fac-desc').oninput = e => { Store.ui.cart.descuentoPct = Math.min(100, Number(e.target.value) || 0); this.paintTotales(); };
    Utils.$('#fac-vaciar').onclick = () => {
      if (!Store.ui.cart.items.length) return;
      Confirm.ask({ title: '¿Vaciar la venta actual?', message: 'Se quitarán todas las prendas del carrito.', confirmLabel: 'Vaciar', onConfirm: () => { Store.ui.resetCart(); Router.refresh(); } });
    };
    Utils.$('#fac-cobrar').onclick = () => this.cobrar();
    Utils.$('#fac-cobrar-m').onclick = () => this.cobrar();
    Utils.$('#fac-ver').onclick = () => Utils.$('.pos-cart').scrollIntoView({ behavior: 'smooth' });

    this.paintCats(); this.paintGrid(); this.paintCliente(); this.paintCart();
    if (window.innerWidth > 700) setTimeout(() => q.focus(), 0);
  },

  /* ---------------- Catálogo ---------------- */
  /** Solo las categorías que tienen prendas del género elegido. */
  paintCats() {
    const { esc } = Utils;
    const el = Utils.$('#fac-cats'); if (!el) return;
    const g = this.filtro.genero;
    const cats = ['Todas', ...new Set(ProductosService.list().filter(p => g === 'Todos' || p.genero === g).map(p => p.categoria))];
    if (!cats.includes(this.filtro.cat)) this.filtro.cat = 'Todas';
    el.innerHTML = cats.map(k => `<button class="chip-btn ${k === this.filtro.cat ? 'on' : ''}" data-cat="${esc(k)}">${esc(k)}</button>`).join('');
    el.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => {
      this.filtro.cat = b.dataset.cat;
      el.querySelectorAll('[data-cat]').forEach(x => x.classList.toggle('on', x === b));
      this.paintGrid();
    });
  },

  paintGrid() {
    const { esc, fmtUSD, fmtBs } = Utils;
    const grid = Utils.$('#fac-grid'); if (!grid) return;
    const tasa = ConfigService.tasa();
    const lista = ProductosService.filtrar({ q: this.filtro.q, cat: this.filtro.cat, genero: this.filtro.genero });
    grid.innerHTML = lista.map(p => {
      const stock = ProductosService.stockTotal(p) - this.enCarritoProducto(p.id);
      const agotado = stock <= 0;
      const bajo = !agotado && ProductosService.tieneAlerta(p);
      const tallas = [...new Set(p.variantes.map(v => v.talla))].join(' · ');
      return `<button class="prod ${agotado ? 'agotado' : ''}" data-p="${p.id}" ${agotado ? 'disabled' : ''}>
        <span class="prod-name">${esc(p.nombre)}</span>
        <span class="prod-meta"><b class="prod-gen">${esc(p.genero)}</b> · ${esc(p.codigo)} · ${esc(tallas)}</span>
        <span class="prod-price">${fmtUSD(p.precioUSD)}</span>
        <span class="prod-bs">${fmtBs(p.precioUSD * tasa)}</span>
        <span class="prod-stock ${agotado ? 'out' : bajo ? 'low' : ''}">${agotado ? 'Agotado' : `Quedan ${stock}`}</span>
      </button>`;
    }).join('') || UI.empty('Sin prendas que coincidan.');
    grid.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const p = ProductosService.get(b.dataset.p);
      VariantePicker.open(p, { enCarrito: vid => this.enCarritoVariante(vid), onPick: (v, cant) => this.agregar(p, v, cant) });
    });
  },
  enCarritoVariante(vid) { return Store.ui.cart.items.filter(i => i.varianteId === vid).reduce((s, i) => s + i.cantidad, 0); },
  enCarritoProducto(pid) { return Store.ui.cart.items.filter(i => i.productoId === pid).reduce((s, i) => s + i.cantidad, 0); },

  agregar(p, v, cantidad) {
    const items = Store.ui.cart.items;
    const ex = items.find(i => i.varianteId === v.id);
    if (ex) ex.cantidad += cantidad;
    else items.push({ productoId: p.id, varianteId: v.id, codigo: p.codigo, nombre: p.nombre, categoria: p.categoria, talla: v.talla, color: v.color, precioUSD: p.precioUSD, costoUSD: p.costoUSD, cantidad, stock: v.stock });
    Toast.show(`${p.nombre} (${v.talla} / ${v.color}) agregado.`);
    this.paintCart(); this.paintGrid();
  },

  /* ---------------- Cliente ---------------- */
  paintCliente() {
    const { esc, fmtUSD, initials } = Utils;
    const el = Utils.$('#fac-cli'); if (!el) return;
    const cli = ClientesService.get(Store.ui.cart.clienteId);
    if (!cli) {
      el.innerHTML = `<button class="cliente-chip vacio" id="fac-cli-btn"><span class="avatar sm" style="background:var(--warn)">?</span><span><b>Seleccionar cliente</b><small>Busca por cédula/RIF o registra uno nuevo</small></span><span class="muted">elegir ▾</span></button>`;
    } else {
      const r = ClientesService.resumenCompras(cli.id);
      el.innerHTML = `<button class="cliente-chip" id="fac-cli-btn"><span class="avatar sm">${initials(cli.nombre)}</span><span><b>${esc(cli.nombre)}</b><small>${esc(cli.doc)}${r.compras ? ` · ${r.compras} compra(s), ${fmtUSD(r.total)}` : ' · cliente nuevo'}</small></span><span class="muted">cambiar ▾</span></button>`;
    }
    Utils.$('#fac-cli-btn').onclick = () => this.elegirCliente();
  },
  elegirCliente(despues) {
    ClientePicker.open({
      onPick: cli => {
        Store.ui.cart.clienteId = cli.id;
        this.paintCliente();
        if (despues) despues();
      },
    });
  },

  /* ---------------- Carrito ---------------- */
  paintCart() {
    const { esc, fmtUSD, fmtBs } = Utils;
    const el = Utils.$('#fac-lines'); if (!el) return;
    const items = Store.ui.cart.items;
    const tasa = ConfigService.tasa();
    el.innerHTML = items.length ? items.map((i, idx) => `
      <div class="cart-line">
        <div>
          <div class="cl-name">${esc(i.nombre)}</div>
          <div class="cl-sub">${UI.variante(i)} <span>${fmtUSD(i.precioUSD)} · ${fmtBs(i.precioUSD * tasa)}</span></div>
        </div>
        <div class="cl-qty"><button class="btn-q" data-menos="${idx}">−</button><span>${i.cantidad}</span><button class="btn-q" data-mas="${idx}" ${i.cantidad >= i.stock ? 'disabled' : ''}>+</button></div>
        <div class="cl-total">${fmtUSD(i.precioUSD * i.cantidad)}</div>
        <button class="iconbtn danger" data-rm="${idx}" title="Quitar">${Icons.x}</button>
      </div>`).join('') : '<div class="cart-empty">Toca una prenda del catálogo y elige talla y color para agregarla.</div>';
    el.querySelectorAll('[data-mas]').forEach(b => b.onclick = () => {
      const it = items[Number(b.dataset.mas)];
      if (it.cantidad >= it.stock) { Toast.show(`Solo hay ${it.stock} disponible(s) de ${it.nombre} (${it.talla} / ${it.color}).`, 'error'); return; }
      it.cantidad++; this.paintCart(); this.paintGrid();
    });
    el.querySelectorAll('[data-menos]').forEach(b => b.onclick = () => {
      const idx = Number(b.dataset.menos);
      if (--items[idx].cantidad <= 0) items.splice(idx, 1);
      this.paintCart(); this.paintGrid();
    });
    el.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { items.splice(Number(b.dataset.rm), 1); this.paintCart(); this.paintGrid(); });
    this.paintTotales();
  },

  paintTotales() {
    const { fmtUSD, fmtBs } = Utils;
    const el = Utils.$('#fac-tots'); if (!el) return;
    const cart = Store.ui.cart;
    const t = VentasService.calcular(cart.items, cart.descuentoPct);
    const tasa = ConfigService.tasa();
    el.innerHTML = `<div class="totals">
      <div class="tl"><span class="muted">${t.unidades} prenda(s) · Subtotal</span><span>${fmtUSD(t.subtotalUSD)}</span></div>
      ${t.descuentoUSD > 0 ? `<div class="tl desc"><span>Descuento (${t.descuentoPct}%)</span><span>- ${fmtUSD(t.descuentoUSD)}</span></div>` : ''}
      <div class="tl big"><span>Total</span><span>${fmtUSD(t.totalUSD)}</span></div>
      <div class="tl bs"><span>Total Bs</span><span>${fmtBs(t.totalUSD * tasa)}</span></div>
    </div>`;
    const vacio = !cart.items.length;
    Utils.$('#fac-cobrar').disabled = vacio;
    Utils.$('#fac-cobrar-m').disabled = vacio;
    Utils.$('#pb-n').textContent = vacio ? '' : `(${t.unidades})`;
    Utils.$('#pb-total').textContent = fmtUSD(t.totalUSD);
    Utils.$('#pb-bs').textContent = fmtBs(t.totalUSD * tasa);
  },

  /* ---------------- Cobro ---------------- */
  cobrar() {
    const cart = Store.ui.cart;
    if (!cart.items.length) { Toast.show('Agrega al menos una prenda.', 'error'); return; }
    if (!ClientesService.get(cart.clienteId)) {
      Toast.show('Selecciona el cliente para la nota de venta.', 'info');
      this.elegirCliente(() => this.cobrar());
      return;
    }
    PagoModal.open({ cart, onDone: v => this.exito(v) });
  },

  exito(v) {
    const { fmtUSD, esc } = Utils;
    Store.ui.resetCart();
    Router.refresh();
    Modal.open({
      title: 'Venta registrada', footer: false,
      body: `
        <div class="center" style="padding:6px 0 4px">
          <div style="width:56px;height:56px;border-radius:50%;background:var(--green-bg);color:var(--green);display:flex;align-items:center;justify-content:center;margin:0 auto 12px"><span style="width:28px;height:28px;display:inline-flex">${Icons.check}</span></div>
          <div class="section-title" style="font-size:18px">${v.numero} · ${fmtUSD(v.totalUSD)}</div>
          <div class="muted" style="margin-top:4px">${esc(v.clienteNombre)} · ${esc(v.metodo)}</div>
          ${v.cashea ? `<div class="cashea-box" style="margin-top:14px;text-align:left;font-size:13px">Cobra hoy la inicial de <b>${fmtUSD(v.cashea.inicialUSD)}</b> (${esc(v.cashea.metodoInicial)}). Cashea financia el resto en ${v.cashea.cuotas.length} cuotas.</div>` : ''}
        </div>
        <div class="modal-foot" style="justify-content:center">
          <button class="btn" id="ok-nueva">Nueva venta</button>
          <button class="btn btn-primary" id="ok-pdf"><span class="ic">${Icons.download}</span>Descargar nota de venta</button>
        </div>`,
      onMount: () => {
        Utils.$('#ok-nueva').onclick = () => { Modal.close(); const q = Utils.$('#fac-q'); if (q) q.focus(); };
        Utils.$('#ok-pdf').onclick = () => { PdfService.notaVenta(v); Modal.close(); };
      },
    });
  },
};

// Atajos del punto de venta: F2 cobrar, F3 buscar.
document.addEventListener('keydown', e => {
  if (Store.ui.route !== 'facturacion' || !AuthService.isLogged()) return;
  if (document.getElementById('modal-root').children.length || document.getElementById('confirm-root').children.length) return;
  if (e.key === 'F2') { e.preventDefault(); Pages.facturacion.cobrar(); }
  if (e.key === 'F3') { e.preventDefault(); const q = document.getElementById('fac-q'); if (q) q.focus(); }
});
