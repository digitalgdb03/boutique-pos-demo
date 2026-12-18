/* ================================================================ */
/*  Formulario de cliente (se usa en Clientes y en Facturación)      */
/* ================================================================ */
const ClienteForm = {
  open(cliente, { prefillDoc, onSaved } = {}) {
    const f = cliente || { nombre: '', doc: prefillDoc || '', telefono: '', email: '', direccion: '' };
    const d = Utils.splitDoc(f.doc);
    const esc = Utils.esc;
    Modal.open({
      title: cliente ? 'Editar cliente' : 'Nuevo cliente',
      saveLabel: cliente ? 'Guardar cambios' : 'Registrar cliente',
      body: `
        <div class="stack" style="gap:14px">
          <label class="field"><span>Nombre / Razón social</span><input id="c-nom" value="${esc(f.nombre)}"></label>
          <div class="row wrap" style="gap:14px">
            <label class="field" style="flex:0 0 80px"><span>Tipo</span><select id="c-tipo">${UI.options(Utils.DOC_TIPOS, d.tipo)}</select></label>
            <label class="field" style="flex:1 1 160px"><span>Cédula / RIF</span><input id="c-doc" value="${esc(d.numero)}" placeholder="12345678" data-numeric="int"></label>
            <label class="field" style="flex:1 1 160px"><span>Teléfono</span><input id="c-tel" value="${esc(f.telefono)}" placeholder="0414-1234567"></label>
          </div>
          <label class="field"><span>Correo <span class="muted" style="font-weight:400">(opcional)</span></span><input id="c-mail" value="${esc(f.email)}" placeholder="cliente@correo.com"></label>
          <label class="field"><span>Dirección <span class="muted" style="font-weight:400">(opcional)</span></span><input id="c-dir" value="${esc(f.direccion)}"></label>
        </div>`,
      onSave: () => {
        const res = ClientesService.save({
          nombre: Utils.$('#c-nom').value, docTipo: Utils.$('#c-tipo').value, docNumero: Utils.$('#c-doc').value,
          telefono: Utils.$('#c-tel').value, email: Utils.$('#c-mail').value, direccion: Utils.$('#c-dir').value,
        }, cliente ? cliente.id : null);
        if (!res.ok) { Modal.errors(res.errors); return false; }
        Toast.show(cliente ? 'Cliente actualizado.' : 'Cliente registrado.');
        if (onSaved) setTimeout(() => onSaved(res.cliente), 0);
        return true;
      },
    });
  },
};
