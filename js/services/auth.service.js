/* ================================================================ */
/*  Autenticación y permisos por rol                                 */
/*  Demo: todos los usuarios entran con la contraseña "1234".        */
/* ================================================================ */
const AuthService = {
  DEMO_PASSWORD: '1234',

  login(usuario, password) {
    const u = Store.data.usuarios.find(x => x.usuario.toLowerCase() === String(usuario || '').trim().toLowerCase());
    if (!usuario || !password) return { ok: false, error: 'Ingresa usuario y contraseña.' };
    if (!u || password !== this.DEMO_PASSWORD) return { ok: false, error: 'Usuario o contraseña incorrectos.' };
    if (!u.activo) return { ok: false, error: 'Este usuario está inactivo. Contacta a un administrador.' };
    Store.session.userId = u.id;
    return { ok: true, user: u };
  },
  logout() { Store.session.userId = ''; Store.ui.resetCart(); },

  currentUser() { return Store.data.usuarios.find(x => x.id === Store.session.userId) || null; },
  isLogged() { const u = this.currentUser(); return !!(u && u.activo); },

  /** ¿El usuario actual puede entrar al módulo indicado? */
  can(modulo, user) {
    const u = user || this.currentUser();
    return !!u && (CONST.PERMISOS[u.rol] || []).includes(modulo);
  },
};
