/* ================================================================ */
/*  Página: inicio de sesión                                         */
/*  Los usuarios de prueba se muestran abajo; tocar uno llena datos. */
/* ================================================================ */
Pages.login = {
  render(root) {
    const { esc, initials } = Utils;
    const demo = Store.data.usuarios.filter(u => u.activo);
    root.innerHTML = `
    <div class="login">
      <form class="login-card" id="lg-form" autocomplete="off">
        <div class="login-brand">
          <div class="logo">${Icons.hanger}</div>
          <div><h1>${esc(Store.data.config.negocio.nombre)}</h1><p>Sistema de ventas e inventario</p></div>
        </div>
        <label class="field"><span>Usuario</span><input id="lg-user" required></label>
        <label class="field"><span>Contraseña</span><input id="lg-pass" type="password" inputmode="numeric" required></label>
        <div id="lg-err" style="margin-bottom:12px"></div>
        <button class="btn btn-primary btn-lg btn-block" type="submit">Ingresar</button>
        <div class="login-hint">
          <b>Usuarios de prueba</b> (toque uno para llenar los datos)
          <div class="user-grid">${demo.map(u => `
            <button type="button" class="user-btn" data-demo="${u.id}"><span class="avatar">${initials(u.nombre)}</span>
              <b>${esc(u.rol)}</b><small>Usuario: ${esc(u.usuario)} · Clave: ${AuthService.DEMO_PASSWORD}</small></button>`).join('')}
          </div>
        </div>
      </form>
    </div>`;
    const f = Utils.$('#lg-form');
    f.querySelectorAll('[data-demo]').forEach(b => b.onclick = () => {
      const u = Store.data.usuarios.find(x => x.id === b.dataset.demo);
      Utils.$('#lg-user').value = u.usuario;
      Utils.$('#lg-pass').value = AuthService.DEMO_PASSWORD;
      f.querySelectorAll('[data-demo]').forEach(x => x.classList.toggle('on', x === b));
    });
    f.onsubmit = e => {
      e.preventDefault();
      const r = AuthService.login(Utils.$('#lg-user').value, Utils.$('#lg-pass').value);
      if (!r.ok) { Utils.$('#lg-err').innerHTML = `<div class="err">${esc(r.error)}</div>`; return; }
      // Vendedores entran directo al punto de venta; los demás al inicio.
      Store.ui.route = AuthService.can('facturacion', r.user) && r.user.rol === 'Vendedor' ? 'facturacion' : 'dashboard';
      Router.render();
    };
    setTimeout(() => Utils.$('#lg-user').focus(), 30);
  },
};
