/* ================================================================ */
/*  Store: único punto de acceso a los datos.                        */
/*  - data: se guarda en localStorage (persiste entre recargas).     */
/*  - session: usuario conectado (sessionStorage).                   */
/*  - ui: estado temporal de pantallas (filtros, carrito...).        */
/*  Para conectar un backend real, solo cambian load/save.           */
/* ================================================================ */
const Store = (() => {
  const DATA_KEY = 'tiendaRopaDemo.data.v1';
  const SESSION_KEY = 'tiendaRopaDemo.session.v1';
  let data = null;

  function load() {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      data = raw ? JSON.parse(raw) : null;
    } catch (e) { data = null; }
    // Si cambia la forma de los datos de ejemplo se sube la versión y se regeneran.
    if (!data || data.version !== 2) { data = buildSeedData(); save(); }
  }
  function save() {
    try { localStorage.setItem(DATA_KEY, JSON.stringify(data)); } catch (e) { /* almacenamiento lleno o bloqueado */ }
  }
  function reset() { data = buildSeedData(); save(); }

  const session = {
    get userId() { return sessionStorage.getItem(SESSION_KEY) || ''; },
    set userId(v) { if (v) sessionStorage.setItem(SESSION_KEY, v); else sessionStorage.removeItem(SESSION_KEY); },
  };

  const freshCart = () => ({ items: [], clienteId: '', docTipo: 'V', docNumero: '', descuentoPct: 0, metodo: '', referencia: '', casheaOrden: '', casheaInicialPct: null, casheaMetodoInicial: '', casheaRefInicial: '' });

  const ui = {
    route: 'dashboard', sidebar: false,
    inv: { q: '', cat: 'Todas', genero: 'Todos', soloBajo: false },
    cliQ: '', ventaQ: '', ventaMetodo: '', usrPerfil: '',
    rep: { periodo: 'mes', desde: '', hasta: '' },
    cart: freshCart(),
    resetCart() { this.cart = freshCart(); },
  };

  return { get data() { return data; }, load, save, reset, session, ui };
})();
