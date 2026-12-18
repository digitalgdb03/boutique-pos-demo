/* ================================================================ */
/*  Selector de cliente: busca por cédula/RIF o nombre, o registra   */
/*  uno nuevo al momento.                                            */
/* ================================================================ */
const ClientePicker = {
  /** onPick(cliente) se llama al elegir o registrar un cliente. */
  open({ onPick }) {
    const { esc } = Utils;
    const filas = q => ClientesService.list(q).slice(0, 30).map(c => `
      <tr data-c="${c.id}" style="cursor:pointer"><td class="mono">${esc(c.doc)}</td><td class="strong">${esc(c.nombre)}</td><td class="muted hide-sm">${esc(c.telefono)}</td></tr>`).join('')
      || `<tr><td colspan="3">${UI.empty('Sin coincidencias. Puedes registrarlo con "+ Nuevo".')}</td></tr>`;
    Modal.open({
      title: 'Cliente',
      footer: false,
      body: `
        <div class="row" style="gap:8px"><input class="input grow" id="cp-q" placeholder="Cédula / RIF o nombre" autocomplete="off"><button class="btn" id="cp-nuevo">+ Nuevo</button></div>
        <div class="tablewrap" style="max-height:50vh;overflow-y:auto;margin-top:8px"><table>
          <thead><tr><th>Cédula/RIF</th><th>Nombre</th><th class="hide-sm">Teléfono</th></tr></thead>
          <tbody id="cp-body">${filas('')}</tbody>
        </table></div>`,
      onMount: () => {
        const q = Utils.$('#cp-q'), body = Utils.$('#cp-body');
        const wire = () => body.querySelectorAll('[data-c]').forEach(tr => tr.onclick = () => { Modal.close(); onPick(ClientesService.get(tr.dataset.c)); });
        q.oninput = () => { body.innerHTML = filas(q.value); wire(); };
        q.onkeydown = e => { if (e.key === 'Enter') { const first = body.querySelector('[data-c]'); if (first) first.click(); } };
        wire();
        Utils.$('#cp-nuevo').onclick = () => {
          const v = q.value.trim();
          const esDoc = /\d/.test(v);
          ClienteForm.open(null, {
            prefillDoc: esDoc ? (/^[VEJP]-/i.test(v) ? v.toUpperCase() : 'V-' + v.replace(/\D/g, '')) : '',
            onSaved: cli => onPick(cli),
          });
          if (!esDoc && v) Utils.$('#c-nom').value = v;
        };
      },
    });
  },
};
