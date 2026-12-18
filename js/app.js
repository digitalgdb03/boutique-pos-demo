/* ================================================================ */
/*  Arranque de la aplicación                                        */
/* ================================================================ */
(function boot() {
  Utils.installNumericGuard();
  Store.load();
  Router.render();
})();
