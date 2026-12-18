/* ================================================================ */
/*  Página: usuarios y roles                                         */
/* ================================================================ */
Pages.usuarios = {
  render(c) {
    const { esc } = Utils;
    const me = AuthService.currentUser();
    c.innerHTML = `
    <div class="stack">
      <div class="card card-b">
        <div class="section-title">Roles del sistema</div>
        <div class="grid g3c" style="margin-top:12px;gap:12px">
          <div class="note ink"><span class="badge ink">Administrador</span><div style="margin-top:6px">Acceso completo: inventario, ventas, reportes, usuarios y configuración (incluida la de Cashea).</div></div>
          <div class="note ink"><span class="badge info">Vendedor</span><div style="margin-top:6px">Factura ventas, consulta su historial y gestiona clientes.</div></div>
          <div class="note ink"><span class="badge amber">Almacén</span><div style="margin-top:6px">Gestiona productos, tallas, colores, entradas y ajustes de stock.</div></div>
        </div>
      </div>
      <div class="row" style="justify-content:flex-end"><button class="btn btn-primary" id="usr-new"><span class="ic">${Icons.plus}</span>Nuevo usuario</button></div>
      <div class="card"><div class="tablewrap"><table>
        <thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th class="hide-sm">Teléfono</th><th class="center">Estado</th><th></th></tr></thead>
        <tbody>${UsuariosService.list().map(u => `<tr>
          <td class="mono muted">@${esc(u.usuario)}</td>
          <td class="strong">${esc(u.nombre)}${me && u.id === me.id ? ' <span class="badge ink">Tú</span>' : ''}</td>
          <td><span class="badge ${CONST.ROLE_BADGE[u.rol] || 'slate'}">${esc(u.rol)}</span></td>
          <td class="hide-sm muted">${esc(u.telefono || '—')}</td>
          <td class="center"><span class="badge ${u.activo ? 'green' : 'slate'}">${u.activo ? 'Activo' : 'Inactivo'}</span></td>
          <td class="right nowrap">
            <button class="iconbtn view" title="Actividad" data-act="${u.id}">${Icons.user}</button>
            <button class="iconbtn edit" title="Editar" data-edit="${u.id}">${Icons.edit}</button>
            <button class="iconbtn danger" title="Eliminar" data-del="${u.id}">${Icons.trash}</button>
          </td>
        </tr>`).join('')}</tbody>
      </table></div></div>
    </div>`;
    Utils.$('#usr-new').onclick = () => this.openForm(null);
    c.querySelectorAll('[data-act]').forEach(b => b.onclick = () => this.openActividad(UsuariosService.get(b.dataset.act)));
    c.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => this.openForm(UsuariosService.get(b.dataset.edit)));
    c.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      const u = UsuariosService.get(b.dataset.del);
      Confirm.ask({
        title: 'Eliminar usuario', confirmLabel: 'Eliminar', message: `¿Eliminar a "${u.nombre}" (@${u.usuario})?`,
        onConfirm: () => { const r = UsuariosService.remove(u.id); if (!r.ok) { Toast.show(r.error, 'error'); return; } Toast.show('Usuario eliminado.'); this.render(c); },
      });
    });
  },

  openForm(u) {
    const { esc } = Utils;
    const f = u || { usuario: '', nombre: '', rol: 'Vendedor', telefono: '', activo: true };
    Modal.open({
      title: u ? 'Editar usuario' : 'Nuevo usuario',
      body: `
        <div class="stack" style="gap:14px">
          <div class="grid g2" style="gap:14px">
            <label class="field"><span>Usuario</span><input id="u-usr" value="${esc(f.usuario)}" placeholder="vende03"></label>
            <label class="field"><span>Rol</span><select id="u-rol">${UI.options(CONST.ROLES, f.rol)}</select></label>
          </div>
          <label class="field"><span>Nombre completo</span><input id="u-nom" value="${esc(f.nombre)}"></label>
          <label class="field"><span>Teléfono</span><input id="u-tel" value="${esc(f.telefono)}" placeholder="0414-1234567"></label>
          <label class="row" style="align-items:center;gap:8px;color:var(--slate-600)"><input id="u-act" type="checkbox" ${f.activo ? 'checked' : ''}> Usuario activo</label>
          ${u ? '' : `<div class="note amber">En esta demo todos los usuarios entran con la contraseña <b>${AuthService.DEMO_PASSWORD}</b>.</div>`}
        </div>`,
      onSave: () => {
        const r = UsuariosService.save({ usuario: Utils.$('#u-usr').value, nombre: Utils.$('#u-nom').value, rol: Utils.$('#u-rol').value, telefono: Utils.$('#u-tel').value, activo: Utils.$('#u-act').checked }, u ? u.id : null);
        if (!r.ok) { Modal.errors(r.errors); return false; }
        Toast.show(u ? 'Usuario actualizado.' : 'Usuario creado.');
        setTimeout(() => Router.render(), 0);
        return true;
      },
    });
  },

  openActividad(u) {
    const { esc, fmtDateTime } = Utils;
    const acts = ActividadService.byUser(u.id);
    Modal.open({
      title: 'Actividad de ' + u.nombre, size: 'lg', footer: false,
      body: `
        <div class="row" style="align-items:center;gap:14px;margin-bottom:16px">
          <div class="avatar" style="width:48px;height:48px;font-size:16px">${Utils.initials(u.nombre)}</div>
          <div><div class="strong" style="font-size:16px">${esc(u.nombre)}</div><div class="muted" style="font-size:13px">@${esc(u.usuario)} · <span class="badge ${CONST.ROLE_BADGE[u.rol] || 'slate'}">${esc(u.rol)}</span></div></div>
        </div>
        <div class="card tablewrap" style="max-height:420px;overflow-y:auto"><table>
          <thead><tr><th>Fecha</th><th>Acción</th><th>Detalle</th></tr></thead>
          <tbody>${acts.map(a => `<tr><td class="muted nowrap" style="font-size:13px">${fmtDateTime(a.ts)}</td><td class="strong">${esc(a.accion)}</td><td class="muted">${esc(a.detalle)}</td></tr>`).join('') || `<tr><td colspan="3">${UI.empty('Sin actividad registrada.')}</td></tr>`}</tbody>
        </table></div>`,
    });
  },
};
