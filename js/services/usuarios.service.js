/* ================================================================ */
/*  Usuarios del sistema                                             */
/* ================================================================ */
const UsuariosService = {
  list() { return Store.data.usuarios; },
  get(id) { return Store.data.usuarios.find(u => u.id === id) || null; },

  save(input, id) {
    const errs = [];
    const usuario = String(input.usuario || '').trim().toLowerCase();
    const nombre = String(input.nombre || '').trim();
    const me = AuthService.currentUser();
    if (!usuario) errs.push('El usuario es obligatorio.');
    else if (!/^[a-z0-9._-]{3,20}$/.test(usuario)) errs.push('El usuario debe tener de 3 a 20 caracteres (letras, números, punto o guion).');
    else if (Store.data.usuarios.some(u => u.usuario === usuario && u.id !== id)) errs.push('Ya existe ese nombre de usuario.');
    if (!nombre) errs.push('El nombre completo es obligatorio.');
    if (!CONST.ROLES.includes(input.rol)) errs.push('Selecciona un rol válido.');
    if (id && me && id === me.id && !input.activo) errs.push('No puedes desactivar tu propio usuario.');
    if (id && me && id === me.id && input.rol !== 'Administrador') errs.push('No puedes quitarte el rol de Administrador.');
    if (errs.length) return { ok: false, errors: errs };

    const data = { usuario, nombre, rol: input.rol, telefono: String(input.telefono || '').trim(), activo: !!input.activo };
    let u = id ? this.get(id) : null;
    if (u) Object.assign(u, data);
    else { u = { id: Utils.uid(), ...data }; Store.data.usuarios.push(u); }
    Store.save();
    ActividadService.log(id ? 'Editó usuario' : 'Creó usuario', usuario + ' — ' + nombre);
    return { ok: true, usuario: u };
  },

  remove(id) {
    const u = this.get(id); const me = AuthService.currentUser();
    if (!u) return { ok: false, error: 'Usuario no encontrado.' };
    if (me && me.id === id) return { ok: false, error: 'No puedes eliminar tu propio usuario.' };
    if (Store.data.ventas.some(v => v.vendedorId === id)) return { ok: false, error: `"${u.nombre}" tiene ventas registradas. Desactívalo en lugar de eliminarlo.` };
    Store.data.usuarios = Store.data.usuarios.filter(x => x.id !== id);
    Store.save();
    ActividadService.log('Eliminó usuario', u.usuario + ' — ' + u.nombre);
    return { ok: true };
  },
};
