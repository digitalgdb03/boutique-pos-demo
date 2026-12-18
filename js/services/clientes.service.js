/* ================================================================ */
/*  Clientes                                                         */
/* ================================================================ */
const ClientesService = {
  list(q) { return Store.data.clientes.filter(c => Utils.matches(q, c.nombre, c.doc, c.telefono, c.email)); },
  get(id) { return Store.data.clientes.find(c => c.id === id) || null; },
  findByDoc(doc) { return Store.data.clientes.find(c => c.doc.toLowerCase() === String(doc || '').trim().toLowerCase()) || null; },

  /** Compras del cliente: cantidad, total y última fecha. */
  resumenCompras(id) {
    const vs = Store.data.ventas.filter(v => v.clienteId === id);
    return { compras: vs.length, total: vs.reduce((s, v) => s + v.totalUSD, 0), ultima: vs.length ? Math.max(...vs.map(v => v.ts)) : null };
  },

  save(input, id) {
    const errs = [];
    const nombre = String(input.nombre || '').trim();
    const numero = String(input.docNumero || '').trim();
    const doc = input.docTipo + '-' + numero;
    const telefono = String(input.telefono || '').trim();
    const email = String(input.email || '').trim();
    if (!nombre) errs.push('El nombre es obligatorio.');
    if (!numero) errs.push('El número de documento es obligatorio.');
    else if (!/^[0-9][0-9-]{4,14}$/.test(numero)) errs.push('El documento debe contener solo números (y guiones).');
    else if (Store.data.clientes.some(c => c.doc.toLowerCase() === doc.toLowerCase() && c.id !== id)) errs.push('Ya existe un cliente con esa cédula/RIF.');
    if (!telefono) errs.push('El teléfono es obligatorio.');
    else if (!/^[0-9+()\s-]{7,20}$/.test(telefono)) errs.push('El teléfono no tiene un formato válido.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push('El correo no tiene un formato válido.');
    if (errs.length) return { ok: false, errors: errs };

    const data = { nombre, doc, telefono, email, direccion: String(input.direccion || '').trim() };
    let cliente = id ? this.get(id) : null;
    if (cliente) Object.assign(cliente, data);
    else { cliente = { id: Utils.uid(), ...data }; Store.data.clientes.push(cliente); }
    Store.save();
    ActividadService.log(id ? 'Editó cliente' : 'Creó cliente', nombre + ' (' + doc + ')');
    return { ok: true, cliente };
  },

  remove(id) {
    const c = this.get(id); if (!c) return { ok: false, error: 'Cliente no encontrado.' };
    if (Store.data.ventas.some(v => v.clienteId === id)) return { ok: false, error: `No se puede eliminar a "${c.nombre}" porque tiene ventas registradas.` };
    Store.data.clientes = Store.data.clientes.filter(x => x.id !== id);
    Store.save();
    ActividadService.log('Eliminó cliente', c.nombre + ' (' + c.doc + ')');
    return { ok: true };
  },
};
