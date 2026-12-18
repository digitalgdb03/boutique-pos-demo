/* ================================================================ */
/*  Ventana de cobro: método de pago, referencia, Cashea y vuelto.   */
/*  Escribe los datos del pago en el carrito y llama a               */
/*  VentasService.crear(); no toca Store.data directamente.          */
/* ================================================================ */
const PagoModal = {
  /** Moneda o tipo que se muestra debajo de cada método. */
  SUB: { 'Efectivo (USD)': 'USD', 'Efectivo (Bs)': 'Bs', 'Pago móvil': 'Bs', 'Transferencia': 'Bs', 'Punto de venta': 'Bs', 'Zelle': 'USD', 'Cashea': 'Financiado' },

  open({ cart, onDone }) {
    const { esc, fmtUSD, fmtBs } = Utils;
    const cfgCashea = CasheaService.config();
    const metodos = CONST.METODOS_PAGO.filter(m => m !== CONST.METODO_CASHEA || cfgCashea.activo);
    const tasa = ConfigService.tasa();
    const t = VentasService.calcular(cart.items, cart.descuentoPct);
    const cli = ClientesService.get(cart.clienteId);
    if (!cart.metodo || !metodos.includes(cart.metodo)) cart.metodo = metodos[0];
    let recibido = '';

    Modal.open({
      title: 'Cobrar',
      size: 'xl',
      body: `
        <div class="pago">
          <div>
            <div class="pago-cli"><b>${esc(cli.nombre)}</b> · ${esc(cli.doc)} <span class="muted">· Tasa ${tasa.toFixed(2)} (BCV)</span></div>
            <div class="metodos">${metodos.map(m => `
              <button type="button" class="metodo ${m === CONST.METODO_CASHEA ? 'cashea' : ''}" data-m="${esc(m)}"><b>${esc(m)}</b><small>${this.SUB[m] || ''}</small></button>`).join('')}
            </div>
            <div class="stack" style="gap:10px" id="pg-form"></div>
          </div>
          <div class="pago-right" id="pg-resumen"></div>
        </div>`,
      footer: `<div class="modal-foot"><span class="muted grow" id="pg-msg" style="font-size:12px;align-self:center"></span><button class="btn" id="modal-cancel">Cancelar</button><button class="btn btn-primary btn-lg" id="pg-ok">Confirmar venta</button></div>`,
      onMount: () => {
        const pintarForm = () => {
          Utils.$$('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === cart.metodo));
          const form = Utils.$('#pg-form');
          if (cart.metodo === CONST.METODO_CASHEA) {
            if (!cart.casheaInicialPct) cart.casheaInicialPct = cfgCashea.inicialDefault;
            form.innerHTML = `<div class="cashea-box">
              <div class="h">Pago con Cashea</div>
              <div style="font-size:12px;margin-bottom:10px">El cliente paga la inicial en tienda y Cashea financia el resto en ${cfgCashea.cuotas} cuotas. Verifica la orden en la app de comercios de Cashea.</div>
              <div class="stack" style="gap:10px">
                <label class="field"><span>N° de orden Cashea</span><input id="cs-orden" value="${esc(cart.casheaOrden)}" placeholder="Ej: CSH-490001"></label>
                <div class="grid g2" style="gap:10px">
                  <label class="field"><span>Inicial (%)</span><select id="cs-pct">${cfgCashea.iniciales.map(p => `<option value="${p}" ${Number(cart.casheaInicialPct) === p ? 'selected' : ''}>${p}%</option>`).join('')}</select></label>
                  <label class="field"><span>Inicial pagada con</span><select id="cs-met">${UI.options(CONST.METODOS_INICIAL, cart.casheaMetodoInicial, { placeholder: 'Seleccione…' })}</select></label>
                </div>
                <label class="field"><span>Referencia de la inicial <span class="muted" style="font-weight:400">(opcional)</span></span><input id="cs-ref" value="${esc(cart.casheaRefInicial)}" placeholder="Ej: 004512"></label>
              </div>
            </div>`;
            Utils.$('#cs-orden').oninput = e => { cart.casheaOrden = e.target.value; pintarResumen(); };
            Utils.$('#cs-pct').onchange = e => { cart.casheaInicialPct = Number(e.target.value); pintarResumen(); };
            Utils.$('#cs-met').onchange = e => { cart.casheaMetodoInicial = e.target.value; pintarResumen(); };
            Utils.$('#cs-ref').oninput = e => { cart.casheaRefInicial = e.target.value; };
            setTimeout(() => Utils.$('#cs-orden').focus(), 20);
          } else if (cart.metodo.startsWith('Efectivo')) {
            const usd = cart.metodo.includes('USD');
            form.innerHTML = `
              <label class="field"><span>Monto recibido (${usd ? '$' : 'Bs'}) <span class="muted" style="font-weight:400">(opcional, para calcular el vuelto)</span></span>
                <input id="pg-recibido" type="text" inputmode="decimal" data-numeric="decimal" value="${esc(recibido)}" placeholder="${usd ? t.totalUSD.toFixed(2) : (t.totalUSD * tasa).toFixed(2)}"></label>
              <div id="pg-vuelto"></div>`;
            const inp = Utils.$('#pg-recibido');
            const vuelto = () => {
              recibido = inp.value;
              const r = Number(inp.value) || 0;
              const totalMon = usd ? t.totalUSD : t.totalUSD * tasa;
              const box = Utils.$('#pg-vuelto');
              if (!r) { box.innerHTML = ''; return; }
              if (r + 1e-9 < totalMon) { box.innerHTML = `<div class="warn-msg">Faltan ${usd ? fmtUSD(totalMon - r) : fmtBs(totalMon - r)}.</div>`; return; }
              const v = r - totalMon;
              box.innerHTML = `<div class="ok-msg">Vuelto: ${usd ? `${fmtUSD(v)} <span style="font-weight:500">(${fmtBs(v * tasa)})</span>` : fmtBs(v)}</div>`;
            };
            inp.oninput = vuelto; vuelto();
            setTimeout(() => inp.focus(), 20);
          } else {
            form.innerHTML = `<label class="field"><span>Referencia / N° de operación <span class="muted" style="font-weight:400">(opcional)</span></span><input id="pg-ref" value="${esc(cart.referencia)}" placeholder="Últimos dígitos"></label>`;
            Utils.$('#pg-ref').oninput = e => { cart.referencia = e.target.value; };
            setTimeout(() => Utils.$('#pg-ref').focus(), 20);
          }
          form.querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') Utils.$('#pg-ok').click(); }));
          pintarResumen();
        };

        const pintarResumen = () => {
          let cashea = '';
          if (cart.metodo === CONST.METODO_CASHEA && t.totalUSD > 0) {
            const plan = CasheaService.plan(t.totalUSD, cart.casheaInicialPct || cfgCashea.inicialDefault, cfgCashea.cuotas, cfgCashea.diasEntreCuotas);
            cashea = `<div class="cashea-plan">
              <div class="r"><span>Inicial hoy (${plan.inicialPct}%)</span><b class="tnum">${fmtUSD(plan.inicialUSD)}</b></div>
              <div class="r" style="font-size:12px"><span>En bolívares</span><span class="tnum">${fmtBs(plan.inicialUSD * tasa)}</span></div>
              <div class="r"><span>Financia Cashea</span><b class="tnum">${fmtUSD(plan.financiadoUSD)}</b></div>
              <div class="r" style="font-size:12px"><span>${plan.cuotas.length} cuotas del cliente</span><span class="tnum">${plan.cuotas.map(q => fmtUSD(q.monto)).join(' · ')}</span></div>
              <div class="r" style="font-size:12px"><span>Última cuota aprox.</span><span>${Utils.fmtDate(plan.cuotas[plan.cuotas.length - 1].fecha)}</span></div>
            </div>`;
          }
          Utils.$('#pg-resumen').innerHTML = `
            <div class="pr-row"><span>Prendas</span><span>${t.unidades}</span></div>
            <div class="pr-row"><span>Subtotal</span><span>${fmtUSD(t.subtotalUSD)}</span></div>
            ${t.descuentoUSD > 0 ? `<div class="pr-row" style="color:var(--primary)"><span>Descuento (${t.descuentoPct}%)</span><span>- ${fmtUSD(t.descuentoUSD)}</span></div>` : ''}
            <div class="pr-total"><span>Total a cobrar</span><b>${fmtUSD(t.totalUSD)}</b><small>${fmtBs(t.totalUSD * tasa)}</small></div>
            ${cashea}`;
          const errs = VentasService.validar(cart);
          Utils.$('#pg-ok').disabled = errs.length > 0;
          Utils.$('#pg-msg').textContent = errs.length ? errs[0] : 'Se descontará el stock y se generará la nota de venta.';
        };

        Utils.$$('[data-m]').forEach(b => b.onclick = () => {
          cart.metodo = b.dataset.m;
          if (cart.metodo.startsWith('Efectivo') || cart.metodo === CONST.METODO_CASHEA) cart.referencia = '';
          pintarForm();
        });
        Utils.$('#modal-cancel').onclick = () => Modal.close();
        Utils.$('#pg-ok').onclick = () => {
          const r = VentasService.crear(cart);
          if (!r.ok) { Modal.errors(r.errors); return; }
          onDone(r.venta);
        };
        pintarForm();
      },
    });
  },
};
