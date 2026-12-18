/* ================================================================ */
/*  Navegación: menú por rol y render de la página activa            */
/* ================================================================ */
const Pages = {};

const NAV = [
  { key: 'dashboard', label: 'Inicio', sub: 'Resumen del día y de la tienda', icon: Icons.home },
  { key: 'facturacion', label: 'Nueva venta', sub: 'Catálogo, carrito y cobro', icon: Icons.cart },
  { key: 'ventas', label: 'Ventas', sub: 'Historial de ventas', icon: Icons.receipt },
  { key: 'inventario', label: 'Inventario', sub: 'Prendas, tallas, colores y existencias', icon: Icons.box },
  { key: 'clientes', label: 'Clientes', sub: 'Directorio y compras de tus clientes', icon: Icons.user },
  { key: 'reportes', label: 'Reportes', sub: 'Ventas, utilidad y métodos de pago', icon: Icons.chart },
  { key: 'usuarios', label: 'Usuarios', sub: 'Cuentas, roles y actividad', icon: Icons.users },
  { key: 'config', label: 'Configuración', sub: 'Tasa BCV, datos de la tienda y Cashea', icon: Icons.gear },
];

const Router = {
  go(route) {
    Store.ui.route = route;
    this.render();
  },

  render() {
    Modal.close();
    document.title = Store.data.config.negocio.nombre + ' — Sistema de ventas';
    if (!AuthService.isLogged()) { Pages.login.render(Utils.$('#app')); return; }
    const user = AuthService.currentUser();
    const nav = NAV.filter(n => AuthService.can(n.key, user));
    const active = nav.find(n => n.key === Store.ui.route) || nav[0];
    Store.ui.route = active.key;
    const content = Layout.render({
      nav, active, user,
      onNavigate: key => this.go(key),
      onLogout: () => { AuthService.logout(); Store.ui.route = 'dashboard'; this.render(); },
      onProfile: () => Pages.usuarios.openActividad(user),
    });
    content.classList.add('fade');
    Pages[active.key].render(content);
  },

  /** Vuelve a pintar solo el contenido de la página actual. */
  refresh() {
    const c = Utils.$('#content');
    if (c && Pages[Store.ui.route]) Pages[Store.ui.route].render(c); else this.render();
  },
};
