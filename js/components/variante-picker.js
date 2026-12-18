/* ================================================================ */
/*  Selector de talla y color al agregar una prenda al carrito       */
/* ================================================================ */
const VariantePicker = {
  /**
   * @param producto
   * @param {object} o  enCarrito(varianteId) → unidades ya en el carrito; onPick(variante, cantidad)
   */
  open(producto, { enCarrito, onPick }) {
    const { esc, fmtUSD } = Utils;
    let sel = null;
    const disp = v => v.stock - (enCarrito ? enCarrito(v.id) : 0);
    const opts = producto.variantes.map(v => {
      const d = disp(v);
      return `<button type="button" class="size-opt" data-var="${v.id}" ${d <= 0 ? 'disabled' : ''}>
        <div class="t">${esc(v.talla)}</div>
        <div class="c">${UI.colorDot(v.color)}${esc(v.color)}</div>
        <div class="s">${d <= 0 ? 'Agotado' : d + ' disponible(s)'}</div>
      </button>`;
    }).join('');

    Modal.open({
      title: producto.nombre,
      saveLabel: 'Agregar al carrito',
      body: `
        <div class="row between" style="margin-bottom:14px">
          <div class="muted" style="font-size:13px"><span class="mono">${esc(producto.codigo)}</span> · ${esc(producto.categoria)} · ${esc(producto.genero)}${producto.marca ? ' · ' + esc(producto.marca) : ''}</div>
          <div class="strong tnum" style="font-size:18px">${fmtUSD(producto.precioUSD)}</div>
        </div>
        <div class="field"><span>Elige talla y color</span></div>
        <div class="size-grid">${opts}</div>
        <label class="field" style="margin-top:16px;max-width:140px"><span>Cantidad</span><input id="vp-cant" type="text" inputmode="numeric" data-numeric="int" value="1"></label>`,
      onMount: () => {
        Utils.$$('[data-var]').forEach(b => b.onclick = () => {
          Utils.$$('[data-var]').forEach(x => x.classList.remove('sel'));
          b.classList.add('sel');
          sel = producto.variantes.find(v => v.id === b.dataset.var);
        });
        const disponibles = producto.variantes.filter(v => disp(v) > 0);
        if (disponibles.length === 1) Utils.$(`[data-var="${disponibles[0].id}"]`).click();
        Utils.$('#vp-cant').onkeydown = e => { if (e.key === 'Enter') Utils.$('#modal-save').click(); };
      },
      onSave: () => {
        const cant = Number(Utils.$('#vp-cant').value);
        if (!sel) { Modal.errors(['Selecciona una talla y color.']); return false; }
        if (!(cant > 0)) { Modal.errors(['La cantidad debe ser mayor a 0.']); return false; }
        if (cant > disp(sel)) { Modal.errors([`Solo hay ${disp(sel)} disponible(s) en ${sel.talla} / ${sel.color}.`]); return false; }
        onPick(sel, cant);
        return true;
      },
    });
  },
};
