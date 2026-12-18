/* ================================================================ */
/*  Layout: menú lateral y barra superior (tasa BCV y usuario)       */
/* ================================================================ */
const Layout = {
  render({ nav, active, user, onNavigate, onLogout, onProfile }) {
    const cfg = Store.data.config;
    const { esc } = Utils;
    Utils.$('#app').innerHTML = `
    <div class="layout">
      <aside class="sidebar">
        <div class="brand"><div class="logo">${Icons.hanger}</div><div><div class="t1">${esc(cfg.negocio.nombre)}</div><div class="t2">Sistema de ventas</div></div></div>
        <nav class="nav">${nav.map(n => `<button data-nav="${n.key}" class="${active.key === n.key ? 'active' : ''}"><span class="ico">${n.icon}</span><span class="lbl">${esc(n.label)}</span></button>`).join('')}</nav>
        <div class="side-foot"><span class="badge">${esc(user.rol)}</span>${CasheaService.config().activo ? '<span class="badge">Cashea</span>' : ''}</div>
      </aside>
      <div class="main">
        <header class="topbar">
          <div><h2>${esc(active.label)}</h2><div class="page-sub">${esc(active.sub)}</div></div>
          <div class="top-right" id="top-right">${this.topRight(user)}</div>
        </header>
        <main class="content" id="content"></main>
      </div>
    </div>`;

    Utils.$$('[data-nav]').forEach(b => b.onclick = () => onNavigate(b.dataset.nav));
    Utils.$('#top-right').onclick = e => {
      if (e.target.closest('[data-logout]')) onLogout();
      else if (e.target.closest('[data-perfil]')) onProfile();
      else if (e.target.closest('[data-tasa]')) TasaModal.open();
    };
    return Utils.$('#content');
  },

  topRight(user) {
    const { esc, initials } = Utils;
    const tasa = ConfigService.tasa();
    const deHoy = !!ConfigService.tasaDeHoy();
    const puedeTasa = AuthService.can('config', user);
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const pill = `<span class="tasa-lbl">Tasa BCV</span><b>${tasa.toFixed(2)}</b><small>Bs/$</small>`;
    const titulo = deHoy ? 'Tasa del día registrada' : 'Aún no se registra la tasa de hoy';
    return `
      ${puedeTasa
        ? `<button class="tasa-pill ${deHoy ? '' : 'vieja'}" data-tasa title="${titulo}. Clic para actualizar.">${pill}</button>`
        : `<div class="tasa-pill ${deHoy ? '' : 'vieja'}" title="${titulo}">${pill}</div>`}
      <span class="net ${offline ? 'off' : ''}">● ${offline ? 'Sin internet' : 'En línea'}</span>
      <div class="user-chip">
        <button class="who" data-perfil title="Ver mi actividad"><span class="avatar sm">${initials(user.nombre)}</span>
          <span><b>${esc(user.nombre)}</b><small>${esc(user.rol)}</small></span></button>
        <button class="btn btn-sm" data-logout>Salir</button>
      </div>`;
  },

  /** Repinta solo la parte derecha de la barra superior (p. ej. al cambiar la tasa). */
  refreshTop() {
    const el = Utils.$('#top-right'); const user = AuthService.currentUser();
    if (el && user) el.innerHTML = this.topRight(user);
  },
};

window.addEventListener('online', () => Layout.refreshTop());
window.addEventListener('offline', () => Layout.refreshTop());
