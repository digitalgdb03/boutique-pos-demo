/* ================================================================ */
/*  Inventario: productos con variantes (talla + color),             */
/*  categorías y movimientos de stock.                               */
/* ================================================================ */
const ProductosService = {
  list() { return Store.data.productos; },
  get(id) { return Store.data.productos.find(p => p.id === id) || null; },
  stockTotal(p) { return p.variantes.reduce((s, v) => s + (Number(v.stock) || 0), 0); },
  varianteLabel(v) { return v.talla + ' / ' + v.color; },

  /** Variantes en o por debajo del stock mínimo del producto. */
  alertasStock() {
    const out = [];
    Store.data.productos.forEach(p => p.variantes.forEach(v => {
      if (v.stock <= p.stockMin) out.push({ producto: p, variante: v });
    }));
    return out.sort((a, b) => a.variante.stock - b.variante.stock);
  },
  tieneAlerta(p) { return p.variantes.some(v => v.stock <= p.stockMin); },

  filtrar({ q, cat, genero, soloBajo }) {
    return Store.data.productos.filter(p =>
      (!cat || cat === 'Todas' || p.categoria === cat) &&
      (!genero || genero === 'Todos' || p.genero === genero) &&
      (!soloBajo || this.tieneAlerta(p)) &&
      Utils.matches(q, p.nombre, p.codigo, p.marca));
  },

  buscarParaVenta(q) {
    if (!String(q || '').trim()) return [];
    return Store.data.productos.filter(p => Utils.matches(q, p.nombre, p.codigo, p.marca, p.categoria)).slice(0, 8);
  },

  valorInventario() {
    return Store.data.productos.reduce((acc, p) => {
      const u = this.stockTotal(p);
      acc.unidades += u; acc.costo += u * p.costoUSD; acc.venta += u * p.precioUSD;
      return acc;
    }, { unidades: 0, costo: 0, venta: 0 });
  },

  /** Crea o actualiza un producto. Devuelve { ok, errors, producto }. */
  save(input, id) {
    const errs = [];
    const codigo = String(input.codigo || '').trim().toUpperCase();
    const nombre = String(input.nombre || '').trim();
    const costo = Number(input.costoUSD), precio = Number(input.precioUSD), stockMin = Number(input.stockMin);
    if (!codigo) errs.push('El código es obligatorio.');
    else if (Store.data.productos.some(p => p.codigo.toUpperCase() === codigo && p.id !== id)) errs.push('Ya existe un producto con ese código.');
    if (!nombre) errs.push('El nombre es obligatorio.');
    if (!input.categoria) errs.push('Selecciona una categoría.');
    if (!input.genero) errs.push('Selecciona el género.');
    if (!(costo > 0)) errs.push('El costo debe ser mayor a 0.');
    if (!(precio > 0)) errs.push('El precio de venta debe ser mayor a 0.');
    else if (costo > 0 && precio < costo) errs.push('El precio de venta no puede ser menor que el costo.');
    if (!(stockMin >= 0) || input.stockMin === '') errs.push('Indica el stock mínimo por variante (puede ser 0).');

    const variantes = (input.variantes || []).filter(v => v.talla || v.color || v.stock);
    if (!variantes.length) errs.push('Agrega al menos una variante (talla y color).');
    const vistos = new Set();
    variantes.forEach((v, i) => {
      if (!v.talla || !v.color) errs.push(`Variante ${i + 1}: indica talla y color.`);
      if (!(Number(v.stock) >= 0) || v.stock === '') errs.push(`Variante ${i + 1}: el stock debe ser 0 o mayor.`);
      const key = (v.talla + '|' + v.color).toLowerCase();
      if (vistos.has(key)) errs.push(`Variante ${i + 1}: la combinación ${v.talla} / ${v.color} está repetida.`);
      vistos.add(key);
    });
    if (errs.length) return { ok: false, errors: errs };

    const data = {
      codigo, nombre, categoria: input.categoria, genero: input.genero, marca: String(input.marca || '').trim(),
      costoUSD: Utils.round2(costo), precioUSD: Utils.round2(precio), stockMin,
      variantes: variantes.map(v => ({ id: v.id || Utils.uid(), talla: String(v.talla).trim(), color: String(v.color).trim(), stock: Number(v.stock) })),
    };
    let producto = id ? this.get(id) : null;
    if (producto) Object.assign(producto, data);
    else { producto = { id: Utils.uid(), ...data }; Store.data.productos.push(producto); }
    Store.save();
    ActividadService.log(id ? 'Editó producto' : 'Creó producto', codigo + ' — ' + nombre);
    return { ok: true, producto };
  },

  remove(id) {
    const p = this.get(id); if (!p) return { ok: false, error: 'Producto no encontrado.' };
    Store.data.productos = Store.data.productos.filter(x => x.id !== id);
    Store.save();
    ActividadService.log('Eliminó producto', p.codigo + ' — ' + p.nombre);
    return { ok: true };
  },

  /** Entrada (+) o ajuste (+/-) de stock de una variante. */
  moverStock(productoId, varianteId, tipo, cantidad, nota) {
    const p = this.get(productoId); const v = p && p.variantes.find(x => x.id === varianteId);
    const n = Number(cantidad);
    if (!v) return { ok: false, error: 'Selecciona la variante.' };
    if (!n || (tipo === 'Entrada' && n <= 0)) return { ok: false, error: tipo === 'Entrada' ? 'La cantidad debe ser mayor a 0.' : 'Indica una cantidad distinta de 0.' };
    if (v.stock + n < 0) return { ok: false, error: `No puedes dejar el stock en negativo (disponible: ${v.stock}).` };
    v.stock += n;
    const detalle = `${p.codigo} · ${v.talla} / ${v.color}`;
    this._registrarMovimiento(tipo, p.id, detalle, n, nota);
    Store.save();
    ActividadService.log(tipo === 'Entrada' ? 'Registró entrada de mercancía' : 'Ajustó inventario', `${detalle} · ${n > 0 ? '+' : ''}${n}${nota ? ' (' + nota + ')' : ''}`);
    return { ok: true };
  },

  /** Usado por VentasService: descuenta stock sin registrar actividad aparte. */
  descontarVenta(item, numeroVenta) {
    const p = this.get(item.productoId); const v = p && p.variantes.find(x => x.id === item.varianteId);
    if (!v) return;
    v.stock -= item.cantidad;
    this._registrarMovimiento('Venta', p.id, `${p.codigo} · ${v.talla} / ${v.color}`, -item.cantidad, numeroVenta);
  },

  _registrarMovimiento(tipo, productoId, detalle, cantidad, nota) {
    const u = AuthService.currentUser();
    Store.data.movimientos.push({ id: Utils.uid(), ts: Date.now(), tipo, productoId, detalle, cantidad, usuario: u ? u.nombre : 'Sistema', nota: nota || '' });
  },

  movimientosRecientes(limit) { return [...Store.data.movimientos].sort((a, b) => b.ts - a.ts).slice(0, limit || 10); },

  // ---------- Categorías ----------
  categorias() { return Store.data.categorias; },
  saveCategoria(nombre, id) {
    const nom = String(nombre || '').trim();
    if (!nom) return { ok: false, error: 'El nombre es obligatorio.' };
    if (Store.data.categorias.some(c => c.nombre.toLowerCase() === nom.toLowerCase() && c.id !== id)) return { ok: false, error: 'Ya existe una categoría con ese nombre.' };
    if (id) {
      const cat = Store.data.categorias.find(c => c.id === id);
      Store.data.productos.forEach(p => { if (p.categoria === cat.nombre) p.categoria = nom; });
      cat.nombre = nom;
    } else Store.data.categorias.push({ id: Utils.uid(), nombre: nom });
    Store.save();
    ActividadService.log(id ? 'Editó categoría' : 'Creó categoría', nom);
    return { ok: true };
  },
  removeCategoria(id) {
    const cat = Store.data.categorias.find(c => c.id === id); if (!cat) return { ok: false, error: 'Categoría no encontrada.' };
    if (Store.data.productos.some(p => p.categoria === cat.nombre)) return { ok: false, error: `La categoría "${cat.nombre}" tiene productos asociados.` };
    Store.data.categorias = Store.data.categorias.filter(c => c.id !== id);
    Store.save();
    ActividadService.log('Eliminó categoría', cat.nombre);
    return { ok: true };
  },
};
