/* ================================================================ */
/*  Modal genérico y diálogo de confirmación                         */
/* ================================================================ */
const Modal = {
  /**
   * @param {object} o
   *   title, body (html), size ('lg'), saveLabel, cancelLabel,
   *   onSave(): devuelve true para cerrar el modal,
   *   footer: false para ocultar los botones, o html propio,
   *   onMount(): se ejecuta después de pintar el modal.
   */
  open(o) {
    const root = document.getElementById('modal-root');
    const foot = o.footer === false ? '' : (o.footer || `<div class="modal-foot"><button class="btn btn-ghost" id="modal-cancel">${Utils.esc(o.cancelLabel || 'Cancelar')}</button>${o.onSave ? `<button class="btn btn-primary" id="modal-save">${Utils.esc(o.saveLabel || 'Guardar')}</button>` : ''}</div>`);
    root.innerHTML = `
      <div class="modal-bg" id="modal-bg">
        <div class="modal ${o.size || ''}" role="dialog" aria-modal="true">
          <div class="modal-h"><h3>${Utils.esc(o.title)}</h3><button class="modal-x" id="modal-x" aria-label="Cerrar">&times;</button></div>
          <div class="modal-b"><div id="modal-err"></div>${o.body}${foot}</div>
        </div>
      </div>`;
    Utils.$('#modal-x').onclick = () => this.close();
    const cancel = Utils.$('#modal-cancel'); if (cancel) cancel.onclick = () => this.close();
    const save = Utils.$('#modal-save'); if (save) save.onclick = () => { if (o.onSave()) this.close(); };
    Utils.$('#modal-bg').onmousedown = e => { if (e.target.id === 'modal-bg') this.close(); };
    if (o.onMount) o.onMount();
    const first = root.querySelector('input:not([disabled]),select'); if (first) first.focus();
  },
  close() { document.getElementById('modal-root').innerHTML = ''; },
  errors(list) {
    const el = Utils.$('#modal-err'); if (!el) return;
    el.innerHTML = list && list.length ? UI.errors(list) : '';
    if (list && list.length) el.scrollIntoView({ block: 'nearest' });
  },
};

const Confirm = {
  ask({ title = '¿Confirmar acción?', message = '', confirmLabel = 'Confirmar', danger = true, onConfirm }) {
    const root = document.getElementById('confirm-root');
    root.innerHTML = `
      <div class="modal-bg" style="z-index:70">
        <div class="confirm-modal">
          <h3>${Utils.esc(title)}</h3><p>${Utils.esc(message)}</p>
          <div class="foot"><button class="btn btn-ghost" id="cf-cancel">Cancelar</button><button class="btn ${danger ? 'btn-danger' : 'btn-accent'}" id="cf-ok">${Utils.esc(confirmLabel)}</button></div>
        </div>
      </div>`;
    const close = () => { root.innerHTML = ''; };
    Utils.$('#cf-cancel').onclick = close;
    Utils.$('#cf-ok').onclick = () => { close(); onConfirm(); };
  },
};
