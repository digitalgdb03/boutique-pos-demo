/* ================================================================ */
/*  Registro de actividad (auditoría por usuario)                    */
/* ================================================================ */
const ActividadService = {
  log(accion, detalle) {
    const u = AuthService.currentUser();
    Store.data.actividad.push({ id: Utils.uid(), ts: Date.now(), usuarioId: u ? u.id : '', usuario: u ? u.nombre : 'Sistema', accion, detalle: detalle || '' });
    Store.save();
  },
  byUser(userId) {
    return Store.data.actividad.filter(a => a.usuarioId === userId).sort((a, b) => b.ts - a.ts);
  },
};
