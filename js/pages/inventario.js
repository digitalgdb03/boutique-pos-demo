/* ================================================================ */
/*  Página: inventario (prendas con tallas y colores)                */
/* ================================================================ */
Pages.inventario = {
  render(c) {
    const f = Store.ui.inv;
    const val = ProductosService.valorInventario();
    const alertas = ProductosService.alertasStock().length;
    const { fmtUSD } = Utils;
    c.innerHTML = `
    <div class="stack">
      <div class="grid g4">
        ${UI.stat({ label: 'Productos', value: ProductosService.list().length, sub: `${ProductosService.categorias().length} categorías` })}
        ${UI.stat({ label: 'Prendas en existencia', value: val.unidades, sub: 'todas las tallas y colores', tone: 'accent' })}
        ${UI.stat({ label: 'Valor del inventario', value: fmtUSD(val.costo), sub: 'al costo · a precio de venta ' + fmtUSD(val.venta), tone: 'green' })}
        ${UI.stat({ label: 'Alertas de stock', value: alertas, sub: 'tallas/colores en o bajo el mínimo', tone: alertas ? 'red' : 'green' })}
      </div>
      <div class="card" style="padding:14px 16px">
        <div class="row between wrap">
          <div class="row wrap" style="flex:1;min-width:280px">
            ${UI.search('inv-q', 'Buscar por nombre, código o marca…', f.q, 320)}
            <select class="input" id="inv-cat" style="max-width:170px"><option>Todas</option>${UI.options(ProductosService.categorias().map(x => x.nombre), f.cat)}</select>
            <select class="input" id="inv-gen" style="max-width:140px"><option>Todos</option>${UI.options(CONST.GENEROS, f.genero)}</select>
            <label class="row" style="align-items:center;gap:6px;font-size:13px;color:var(--slate-600)"><input type="checkbox" id="inv-bajo" ${f.soloBajo ? 'checked' : ''}> Solo por reponer</label>
          </div>
          <div class="row wrap" style="gap:8px">
            <button class="btn btn-ghost" id="inv-cats">Categorías</button>
            <button class="btn btn-ghost" id="inv-entrada"><span class="ic">${Icons.stockIn}</span>Entrada de mercancía</button>
            <button class="btn btn-primary" id="inv-new"><span class="ic">${Icons.plus}</span>Nuevo producto</button>
          </div>
        </div>
      </div>
      <div class="card"><div class="tablewrap"><table>
        <thead><tr><th>Código</th><th>Producto</th><th class="hide-sm">Categoría</th><th>Tallas / colores</th><th class="center">Stock</th><th class="right hide-sm">Costo</th><th class="right">Precio</th><th></th></tr></thead>
        <tbody id="inv-tbody"></tbody>
      </table></div></div>
      <div class="card">
        <div class="card-h"><h3>Movimientos de inventario recientes</h3></div>
        <div class="tablewrap"><table>
          <thead><tr><th>Fecha</th><th>Tipo</th><th>Prenda</th><th class="center">Cant.</th><th class="hide-sm">Usuario</th><th class="hide-sm">Nota</th></tr></thead>
          <tbody>${this.movRows()}</tbody>
        </table></div>
      </div>
    </div>`;

    const refresh = () => this.renderRows();
    Utils.$('#inv-q').oninput = e => { f.q = e.target.value; refresh(); };
    Utils.$('#inv-cat').onchange = e => { f.cat = e.target.value; refresh(); };
    Utils.$('#inv-gen').onchange = e => { f.genero = e.target.value; refresh(); };
    Utils.$('#inv-bajo').onchange = e => { f.soloBajo = e.target.checked; refresh(); };
    Utils.$('#inv-new').onclick = () => this.openProducto(null);
    Utils.$('#inv-entrada').onclick = () => this.openMovimiento(null);
    Utils.$('#inv-cats').onclick = () => this.openCategorias();
    UI.wireClear(c);
    this.renderRows();
  },

  renderRows() {
    const { esc, fmtUSD } = Utils;
    const list = ProductosService.filtrar(Store.ui.inv);
    const tbody = Utils.$('#inv-tbody');
    tbody.innerHTML = list.length ? list.map(p => {
      const total = ProductosService.stockTotal(p);
      const alerta = ProductosService.tieneAlerta(p);
      const tallas = [...new Set(p.variantes.map(v => v.talla))].join(' · ');
      const colores = [...new Set(p.variantes.map(v => v.color))];
      return `<tr>
        <td class="mono muted">${esc(p.codigo)}</td>
        <td><div class="strong">${esc(p.nombre)}</div><div class="muted" style="font-size:12px">${esc(p.genero)}${p.marca ? ' · ' + esc(p.marca) : ''}</div></td>
        <td class="hide-sm muted">${esc(p.categoria)}</td>
        <td><div style="font-size:13px">${esc(tallas)}</div><div class="row" style="gap:4px;margin-top:3px" title="${esc(colores.join(', '))}">${colores.map(col => UI.colorDot(col)).join('')}</div></td>
        <td class="center"><span class="badge ${total <= 0 ? 'red' : alerta ? 'amber' : 'green'}">${total} und</span>${alerta ? '<div class="muted" style="font-size:11px;margin-top:2px">por reponer</div>' : ''}</td>
        <td class="right hide-sm tnum muted">${fmtUSD(p.costoUSD)}</td>
        <td class="right">${UI.money(p.precioUSD)}</td>
        <td class="right nowrap">
          <button class="iconbtn view" title="Ver existencias" data-view="${p.id}">${Icons.view}</button>
          <button class="iconbtn ok" title="Entrada / ajuste de stock" data-mov="${p.id}">${Icons.stockIn}</button>
          <button class="iconbtn edit" title="Editar" data-edit="${p.id}">${Icons.edit}</button>
          <button class="iconbtn danger" title="Eliminar" data-del="${p.id}">${Icons.trash}</button>
        </td>
      </tr>`;
    }).join('') : `<tr><td colspan="8">${UI.empty('No hay productos que coincidan con la búsqueda.')}</td></tr>`;

    tbody.querySelectorAll('[data-view]').forEach(b => b.onclick = () => this.openExistencias(ProductosService.get(b.dataset.view)));
    tbody.querySelectorAll('[data-mov]').forEach(b => b.onclick = () => this.openMovimiento(ProductosService.get(b.dataset.mov)));
    tbody.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => this.openProducto(ProductosService.get(b.dataset.edit)));
    tbody.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      const p = ProductosService.get(b.dataset.del);
      Confirm.ask({
        title: 'Eliminar producto', confirmLabel: 'Eliminar',
        message: `¿Eliminar "${p.nombre}" (${p.codigo}) con todas sus tallas y colores? Las ventas anteriores se conservan.`,
        onConfirm: () => { ProductosService.remove(p.id); Toast.show('Producto eliminado.'); Router.refresh(); },
      });
    });
  },

  movRows() {
    const { esc, fmtDateTime } = Utils;
    const movs = ProductosService.movimientosRecientes(10);
    if (!movs.length) return `<tr><td colspan="6">${UI.empty('Sin movimientos todavía.')}</td></tr>`;
    const tone = { Entrada: 'green', Venta: 'info', Ajuste: 'amber' };
    return movs.map(m => `<tr>
      <td class="muted nowrap" style="font-size:13px">${fmtDateTime(m.ts)}</td>
      <td><span class="badge ${tone[m.tipo] || 'slate'}">${esc(m.tipo)}</span></td>
      <td>${esc(m.detalle)}</td>
      <td class="center tnum strong" style="color:${m.cantidad > 0 ? 'var(--green)' : 'var(--red)'}">${m.cantidad > 0 ? '+' : ''}${m.cantidad}</td>
      <td class="hide-sm muted">${esc(m.usuario)}</td>
      <td class="hide-sm muted">${esc(m.nota)}</td>
    </tr>`).join('');
  },

  /* ---------------- Existencias por talla/color ---------------- */
  openExistencias(p) {
    const { esc } = Utils;
    const tallas = [...new Set(p.variantes.map(v => v.talla))];
    const colores = [...new Set(p.variantes.map(v => v.color))];
    const cell = (t, col) => {
      const v = p.variantes.find(x => x.talla === t && x.color === col);
      if (!v) return '<td class="center muted">—</td>';
      return `<td class="center"><span class="badge ${v.stock <= 0 ? 'red' : v.stock <= p.stockMin ? 'amber' : 'green'}">${v.stock}</span></td>`;
    };
    Modal.open({
      title: `${p.nombre} · existencias`, size: 'lg', footer: false,
      body: `
        <div class="muted" style="font-size:13px;margin-bottom:12px"><span class="mono">${esc(p.codigo)}</span> · ${esc(p.categoria)} · ${esc(p.genero)} · stock mínimo por variante: <b>${p.stockMin}</b></div>
        <div class="card tablewrap"><table>
          <thead><tr><th>Color \\ Talla</th>${tallas.map(t => `<th class="center">${esc(t)}</th>`).join('')}<th class="center">Total</th></tr></thead>
          <tbody>${colores.map(col => `<tr><td class="nowrap">${UI.colorDot(col)} ${esc(col)}</td>${tallas.map(t => cell(t, col)).join('')}<td class="center strong">${p.variantes.filter(v => v.color === col).reduce((s, v) => s + v.stock, 0)}</td></tr>`).join('')}</tbody>
        </table></div>
        <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" id="ex-mov"><span class="ic">${Icons.stockIn}</span>Registrar entrada o ajuste</button></div>`,
      onMount: () => { Utils.$('#ex-mov').onclick = () => this.openMovimiento(p); },
    });
  },

  /* ---------------- Entrada / ajuste de stock ---------------- */
  openMovimiento(producto) {
    const { esc } = Utils;
    const prods = ProductosService.list();
    const varOpts = p => p ? p.variantes.map(v => `<option value="${v.id}">${esc(v.talla)} / ${esc(v.color)} — stock: ${v.stock}</option>`).join('') : '';
    Modal.open({
      title: 'Entrada o ajuste de mercancía', saveLabel: 'Registrar',
      body: `
        <div class="stack" style="gap:14px">
          <label class="field"><span>Producto</span><select id="mv-prod">${UI.options(prods.map(p => ({ id: p.id, l: p.codigo + ' — ' + p.nombre })), producto ? producto.id : '', { valueKey: 'id', labelKey: 'l', placeholder: 'Seleccione…' })}</select></label>
          <label class="field"><span>Talla / color</span><select id="mv-var">${varOpts(producto)}</select></label>
          <div class="grid g2" style="gap:14px">
            <label class="field"><span>Tipo de movimiento</span><select id="mv-tipo">
              <option value="entrada">Entrada de mercancía (+)</option>
              <option value="sumar">Ajuste: sumar (+)</option>
              <option value="restar">Ajuste: restar (−)</option>
            </select></label>
            <label class="field"><span>Cantidad</span><input id="mv-cant" type="text" inputmode="numeric" data-numeric="int" value="1"></label>
          </div>
          <label class="field"><span>Nota <span class="muted" style="font-weight:400">(proveedor, motivo del ajuste…)</span></span><input id="mv-nota" placeholder="Ej: Compra a proveedor / prenda dañada"></label>
        </div>`,
      onMount: () => {
        Utils.$('#mv-prod').onchange = e => { Utils.$('#mv-var').innerHTML = varOpts(ProductosService.get(e.target.value)); };
      },
      onSave: () => {
        const tipo = Utils.$('#mv-tipo').value;
        const cant = Number(Utils.$('#mv-cant').value) || 0;
        const r = ProductosService.moverStock(Utils.$('#mv-prod').value, Utils.$('#mv-var').value, tipo === 'entrada' ? 'Entrada' : 'Ajuste', tipo === 'restar' ? -cant : cant, Utils.$('#mv-nota').value.trim());
        if (!r.ok) { Modal.errors([r.error]); return false; }
        Toast.show('Movimiento registrado.');
        setTimeout(() => Router.refresh(), 0);
        return true;
      },
    });
  },

  /* ---------------- Formulario de producto ---------------- */
  openProducto(p) {
    const { esc, fmtUSD } = Utils;
    const f = p || { codigo: '', nombre: '', categoria: '', genero: '', marca: '', costoUSD: '', precioUSD: '', stockMin: 2, variantes: [] };
    let variantes = f.variantes.map(v => ({ ...v }));
    if (!variantes.length) variantes.push({ talla: '', color: '', stock: '' });

    const readVariantes = () => {
      variantes = Utils.$$('[data-vrow]').map(r => ({
        id: r.dataset.vid || undefined,
        talla: r.querySelector('[data-k="talla"]').value.trim(),
        color: r.querySelector('[data-k="color"]').value.trim(),
        stock: r.querySelector('[data-k="stock"]').value,
      }));
    };
    const paintVariantes = () => {
      Utils.$('#pv-body').innerHTML = variantes.map((v, i) => `<tr data-vrow data-vid="${v.id || ''}">
        <td><input data-k="talla" list="dl-tallas" value="${esc(v.talla)}" placeholder="M"></td>
        <td><input data-k="color" list="dl-colores" value="${esc(v.color)}" placeholder="Negro"></td>
        <td style="width:110px"><input data-k="stock" type="text" inputmode="numeric" data-numeric="int" value="${esc(v.stock)}" placeholder="0"></td>
        <td style="width:44px"><button type="button" class="iconbtn danger" data-vdel="${i}" title="Quitar">${Icons.x}</button></td>
      </tr>`).join('');
      Utils.$$('[data-vdel]').forEach(b => b.onclick = () => { readVariantes(); variantes.splice(Number(b.dataset.vdel), 1); paintVariantes(); });
      Utils.$('#pv-count').textContent = variantes.length + ' variante(s)';
    };
    const margen = () => {
      const c = Number(Utils.$('#p-costo').value), pr = Number(Utils.$('#p-precio').value);
      Utils.$('#p-margen').innerHTML = c > 0 && pr > 0 ? `Ganancia por prenda: <b>${fmtUSD(pr - c)}</b> · margen <b>${Utils.pct(pr - c, pr)}%</b> · en Bs: <b>${Utils.fmtBs(ConfigService.bs(pr))}</b>` : 'Indica costo y precio para ver la ganancia.';
    };

    Modal.open({
      title: p ? 'Editar producto' : 'Nuevo producto', size: 'lg', saveLabel: p ? 'Guardar cambios' : 'Crear producto',
      body: `
        <div class="grid g3c" style="gap:14px">
          <label class="field"><span>Código</span><input id="p-cod" value="${esc(f.codigo)}" placeholder="BL-010"></label>
          <label class="field" style="grid-column:span 2"><span>Nombre de la prenda</span><input id="p-nom" value="${esc(f.nombre)}" placeholder="Blusa de lino manga corta"></label>
          <label class="field"><span>Categoría</span><select id="p-cat">${UI.options(ProductosService.categorias().map(x => x.nombre), f.categoria, { placeholder: 'Seleccione…' })}</select></label>
          <label class="field"><span>Género</span><select id="p-gen">${UI.options(CONST.GENEROS, f.genero, { placeholder: 'Seleccione…' })}</select></label>
          <label class="field"><span>Marca <span class="muted" style="font-weight:400">(opcional)</span></span><input id="p-marca" value="${esc(f.marca)}"></label>
          <label class="field"><span>Costo (USD)</span><input id="p-costo" type="text" inputmode="decimal" data-numeric="decimal" value="${esc(f.costoUSD)}"></label>
          <label class="field"><span>Precio de venta (USD)</span><input id="p-precio" type="text" inputmode="decimal" data-numeric="decimal" value="${esc(f.precioUSD)}"></label>
          <label class="field"><span>Stock mínimo por variante</span><input id="p-min" type="text" inputmode="numeric" data-numeric="int" value="${esc(f.stockMin)}"></label>
        </div>
        <div class="note ink" id="p-margen" style="margin-top:12px"></div>

        <div class="row between wrap" style="margin-top:20px;margin-bottom:8px">
          <div><div class="section-title">Tallas, colores y existencias</div><div class="muted" style="font-size:12px" id="pv-count"></div></div>
          <button type="button" class="btn btn-ghost btn-sm" id="pv-add"><span class="ic">${Icons.plus}</span>Agregar variante</button>
        </div>
        <div class="card" style="padding:12px;background:var(--slate-50);margin-bottom:10px">
          <div class="row wrap" style="align-items:flex-end;gap:10px">
            <label class="field" style="flex:1 1 170px"><span>Generar rápido: grupo de tallas</span><select id="pv-grupo">${UI.options(Object.keys(CONST.TALLAS))}</select></label>
            <label class="field" style="flex:1 1 150px"><span>Color</span><input id="pv-color" list="dl-colores" placeholder="Negro"></label>
            <button type="button" class="btn btn-primary btn-sm" id="pv-gen" style="margin-bottom:2px">Generar</button>
          </div>
        </div>
        <div class="tablewrap"><table class="var-table">
          <thead><tr><th>Talla</th><th>Color</th><th>Stock</th><th></th></tr></thead>
          <tbody id="pv-body"></tbody>
        </table></div>
        <datalist id="dl-tallas">${[...new Set(Object.values(CONST.TALLAS).flat())].map(t => `<option value="${t}">`).join('')}</datalist>
        <datalist id="dl-colores">${Object.keys(CONST.COLORES).map(c => `<option value="${c}">`).join('')}</datalist>`,
      onMount: () => {
        paintVariantes(); margen();
        Utils.$('#p-costo').addEventListener('input', margen);
        Utils.$('#p-precio').addEventListener('input', margen);
        Utils.$('#pv-add').onclick = () => { readVariantes(); variantes.push({ talla: '', color: '', stock: '' }); paintVariantes(); };
        Utils.$('#pv-gen').onclick = () => {
          const color = Utils.$('#pv-color').value.trim();
          if (!color) { Modal.errors(['Escribe el color para generar las tallas.']); return; }
          readVariantes();
          variantes = variantes.filter(v => v.talla || v.color || v.stock);
          CONST.TALLAS[Utils.$('#pv-grupo').value].forEach(t => {
            if (!variantes.some(v => v.talla === t && v.color.toLowerCase() === color.toLowerCase())) variantes.push({ talla: t, color, stock: 0 });
          });
          Modal.errors([]); paintVariantes();
        };
      },
      onSave: () => {
        readVariantes();
        const r = ProductosService.save({
          codigo: Utils.$('#p-cod').value, nombre: Utils.$('#p-nom').value, categoria: Utils.$('#p-cat').value,
          genero: Utils.$('#p-gen').value, marca: Utils.$('#p-marca').value, costoUSD: Utils.$('#p-costo').value,
          precioUSD: Utils.$('#p-precio').value, stockMin: Utils.$('#p-min').value, variantes,
        }, p ? p.id : null);
        if (!r.ok) { Modal.errors(r.errors); return false; }
        Toast.show(p ? 'Producto actualizado.' : 'Producto creado.');
        setTimeout(() => Router.refresh(), 0);
        return true;
      },
    });
  },

  /* ---------------- Categorías ---------------- */
  openCategorias() {
    const { esc } = Utils;
    const paint = () => {
      const cats = ProductosService.categorias();
      Utils.$('#cat-list').innerHTML = cats.map(c => {
        const n = ProductosService.list().filter(p => p.categoria === c.nombre).length;
        return `<div class="list-row" style="padding:8px 4px">
          <div><span class="strong">${esc(c.nombre)}</span> <span class="muted" style="font-size:12px">· ${n} producto(s)</span></div>
          <div class="nowrap"><button class="iconbtn edit" data-cedit="${c.id}" title="Renombrar">${Icons.edit}</button><button class="iconbtn danger" data-cdel="${c.id}" title="Eliminar">${Icons.trash}</button></div>
        </div>`;
      }).join('') || UI.empty('Sin categorías.');
      Utils.$$('[data-cedit]').forEach(b => b.onclick = () => {
        const cat = cats.find(x => x.id === b.dataset.cedit);
        const nuevo = window.prompt('Nuevo nombre para la categoría:', cat.nombre);
        if (nuevo == null) return;
        const r = ProductosService.saveCategoria(nuevo, cat.id);
        if (!r.ok) Modal.errors([r.error]); else { Modal.errors([]); paint(); Toast.show('Categoría actualizada.'); }
      });
      Utils.$$('[data-cdel]').forEach(b => b.onclick = () => {
        const r = ProductosService.removeCategoria(b.dataset.cdel);
        if (!r.ok) Modal.errors([r.error]); else { Modal.errors([]); paint(); Toast.show('Categoría eliminada.'); }
      });
    };
    Modal.open({
      title: 'Categorías', cancelLabel: 'Cerrar',
      body: `
        <div class="row" style="margin-bottom:14px"><input class="input" id="cat-new" placeholder="Nueva categoría (ej: Trajes de baño)"><button class="btn btn-primary" id="cat-add">Agregar</button></div>
        <div id="cat-list" style="max-height:360px;overflow-y:auto"></div>`,
      onMount: () => {
        paint();
        const add = () => {
          const r = ProductosService.saveCategoria(Utils.$('#cat-new').value);
          if (!r.ok) { Modal.errors([r.error]); return; }
          Modal.errors([]); Utils.$('#cat-new').value = ''; paint(); Toast.show('Categoría creada.');
        };
        Utils.$('#cat-add').onclick = add;
        Utils.$('#cat-new').onkeydown = e => { if (e.key === 'Enter') add(); };
      },
    });
    // Al cerrar, refrescar filtros de la página.
    const obs = new MutationObserver(() => { if (!Utils.$('#cat-list')) { obs.disconnect(); Router.refresh(); } });
    obs.observe(document.getElementById('modal-root'), { childList: true });
  },
};
