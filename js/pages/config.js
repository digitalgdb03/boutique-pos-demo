/* ================================================================ */
/*  Página: configuración (tasa BCV, tienda y Cashea)                */
/* ================================================================ */
Pages.config = {
  render(c) {
    const { esc, fmtDate } = Utils;
    const cfg = ConfigService.get();
    const n = cfg.negocio, cs = cfg.cashea;
    const hoy = ConfigService.tasaDeHoy();
    c.innerHTML = `
    <div class="stack">
      <div class="grid g2" style="align-items:start">
        <div class="stack">
          <div class="card card-b">
            <div class="section-title">Tasa del dólar (BCV)</div>
            <div class="section-sub">Se usa para mostrar todos los montos en bolívares.</div>
            <div class="note amber" style="margin-bottom:14px">Sábados y domingos se aplica la tasa del <b>lunes</b> (el BCV la publica el viernes).</div>
            ${hoy ? `
              <label class="field"><span>Tasa de hoy (Bs por USD)</span><input class="input" value="${hoy.tasa.toFixed(2)}" disabled></label>
              <div class="note ink" style="margin-top:10px">Ya hay una tasa registrada para hoy (${hoy.origen === 'AUTO' ? 'automática' : 'manual'}). Podrás cambiarla mañana.</div>` : `
              <label class="field"><span>Tasa de hoy (Bs por USD)</span><input class="input" id="cf-tasa" type="text" inputmode="decimal" data-numeric="decimal" value="${cfg.tasaBCV}"></label>
              <div class="row wrap" style="gap:8px;margin-top:12px">
                <button class="btn btn-primary" id="cf-tasa-save">Guardar tasa manual</button>
                <button class="btn btn-ghost" id="cf-tasa-bcv">⟲ Actualizar desde BCV</button>
              </div>`}
          </div>
          <div class="card">
            <div class="card-h"><h3>Historial de tasas</h3></div>
            <div class="tablewrap" style="max-height:280px;overflow-y:auto"><table>
              <thead><tr><th>Fecha</th><th class="right">Bs/USD</th><th>Origen</th></tr></thead>
              <tbody>${ConfigService.historialTasas().map(t => `<tr><td>${fmtDate(t.fecha + 'T00:00:00')}</td><td class="right tnum strong">${t.tasa.toFixed(2)}</td><td><span class="badge ${t.origen === 'AUTO' ? 'info' : 'amber'}">${t.origen === 'AUTO' ? 'Automática' : 'Manual'}</span></td></tr>`).join('')}</tbody>
            </table></div>
          </div>
        </div>

        <div class="stack">
          <div class="card card-b">
            <div class="row" style="align-items:center;gap:10px;margin-bottom:2px"><span class="badge cashea">Cashea</span><div class="section-title">Pagos con Cashea</div></div>
            <div class="section-sub">Ajusta estos valores según el acuerdo de tu tienda con Cashea.</div>
            <div id="cs-err"></div>
            <div class="stack" style="gap:12px">
              <label class="row" style="align-items:center;gap:8px;color:var(--slate-600)"><input type="checkbox" id="cs-activo" ${cs.activo ? 'checked' : ''}> Aceptar Cashea como método de pago</label>
              <label class="field"><span>Porcentajes de inicial permitidos (separados por coma)</span><input class="input" id="cs-ini" value="${cs.iniciales.join(', ')}"></label>
              <div class="grid g2" style="gap:12px">
                <label class="field"><span>N° de cuotas</span><input class="input" id="cs-cuotas" data-numeric="int" value="${cs.cuotas}"></label>
                <label class="field"><span>Días entre cuotas</span><input class="input" id="cs-dias" data-numeric="int" value="${cs.diasEntreCuotas}"></label>
              </div>
            </div>
            <button class="btn btn-primary" id="cs-save" style="margin-top:14px">Guardar configuración de Cashea</button>
          </div>

          <div class="card card-b">
            <div class="section-title">Datos de la tienda</div>
            <div class="section-sub">Aparecen en el menú, el inicio de sesión y las notas de venta.</div>
            <div id="ng-err"></div>
            <div class="stack" style="gap:12px">
              <label class="field"><span>Nombre comercial</span><input class="input" id="ng-nombre" value="${esc(n.nombre)}"></label>
              <div class="grid g2" style="gap:12px">
                <div class="field"><span>RIF</span><div class="row" style="gap:8px"><select class="input" id="ng-rif-t" style="max-width:66px">${UI.options(Utils.DOC_TIPOS, n.rifTipo)}</select><input class="input" id="ng-rif" value="${esc(n.rifNumero)}"></div></div>
                <label class="field"><span>Teléfono</span><input class="input" id="ng-tel" value="${esc(n.telefono)}"></label>
              </div>
              <label class="field"><span>Dirección</span><input class="input" id="ng-dir" value="${esc(n.direccion)}"></label>
              <label class="field"><span>Correo</span><input class="input" id="ng-mail" value="${esc(n.email)}"></label>
              <label class="field"><span>Mensaje al pie de la nota de venta</span><input class="input" id="ng-msg" value="${esc(n.mensajeNota)}"></label>
            </div>
            <button class="btn btn-primary" id="ng-save" style="margin-top:14px">Guardar datos</button>
          </div>
        </div>
      </div>

      <div class="card card-b">
        <div class="row between wrap">
          <div class="row" style="align-items:center;gap:14px">
            <img src="static/images/gdb_logo.png" alt="Digital Gdb S.A" style="width:48px;height:48px;object-fit:contain;border-radius:10px">
            <div><div class="section-title">Contacto con Digital Gdb S.A</div><div class="muted" style="font-size:12px">Soporte técnico y desarrollo del sistema.</div></div>
          </div>
          <div class="row wrap" style="gap:18px">
            <a class="vendor-contact-row" href="mailto:digitalgdbsa@gmail.com"><span class="vendor-contact-ico">${Icons.mail}</span>digitalgdbsa@gmail.com</a>
            <a class="vendor-contact-row" href="https://wa.me/584125237035" target="_blank" rel="noopener"><span class="vendor-contact-ico">${Icons.whatsapp}</span>+58 412-5237035</a>
          </div>
        </div>
      </div>

      <div class="card card-b row between wrap">
        <div><div class="section-title">Datos de demostración</div><div class="muted" style="font-size:12px">Los cambios se guardan en este navegador. Puedes volver a los datos de ejemplo cuando quieras.</div></div>
        <button class="btn btn-ghost" id="cf-reset" style="color:var(--red)">Restablecer datos de ejemplo</button>
      </div>
    </div>`;

    if (!hoy) {
      Utils.$('#cf-tasa-save').onclick = () => {
        const r = ConfigService.setTasaManual(Utils.$('#cf-tasa').value);
        if (!r.ok) { Toast.show(r.error, 'error'); return; }
        Toast.show('Tasa actualizada.'); Router.render();
      };
      Utils.$('#cf-tasa-bcv').onclick = async e => {
        e.target.disabled = true; e.target.textContent = 'Consultando…';
        const r = await ConfigService.actualizarTasaDesdeBCV();
        if (!r.ok) { Toast.show(r.error, 'error'); Router.render(); return; }
        Toast.show(r.simulada ? 'Sin conexión con la fuente oficial: se generó una tasa simulada para la demo.' : 'Tasa BCV actualizada.', r.simulada ? 'info' : undefined);
        Router.render();
      };
    }
    Utils.$('#cs-save').onclick = () => {
      const r = CasheaService.saveConfig({ activo: Utils.$('#cs-activo').checked, iniciales: Utils.$('#cs-ini').value, cuotas: Utils.$('#cs-cuotas').value, diasEntreCuotas: Utils.$('#cs-dias').value });
      if (!r.ok) { Utils.$('#cs-err').innerHTML = UI.errors(r.errors); return; }
      Toast.show('Configuración de Cashea guardada.'); this.render(c);
    };
    Utils.$('#ng-save').onclick = () => {
      const r = ConfigService.saveNegocio({ nombre: Utils.$('#ng-nombre').value, rifTipo: Utils.$('#ng-rif-t').value, rifNumero: Utils.$('#ng-rif').value, telefono: Utils.$('#ng-tel').value, direccion: Utils.$('#ng-dir').value, email: Utils.$('#ng-mail').value, mensajeNota: Utils.$('#ng-msg').value });
      if (!r.ok) { Utils.$('#ng-err').innerHTML = UI.errors([r.error]); return; }
      Toast.show('Datos de la tienda guardados.'); Router.render();
    };
    Utils.$('#cf-reset').onclick = () => Confirm.ask({
      title: 'Restablecer datos de ejemplo', confirmLabel: 'Restablecer',
      message: 'Se borrarán todos los productos, ventas, clientes y usuarios creados en esta demo y se cargarán los datos de ejemplo.',
      onConfirm: () => { Store.reset(); AuthService.logout(); Store.ui.route = 'dashboard'; Router.render(); Toast.show('Datos de ejemplo restablecidos.'); },
    });
  },
};
