/* ================================================================ */
/*  Configuración: tasa BCV y datos del negocio                     */
/* ================================================================ */
const ConfigService = {
  get() { return Store.data.config; },
  tasa() { return Store.data.config.tasaBCV; },
  bs(usd) { return (Number(usd) || 0) * Store.data.config.tasaBCV; },

  /** Sábados y domingos usan la tasa del lunes (el BCV la publica el viernes). */
  fechaEfectivaBCV(d) {
    d = d || new Date();
    const day = d.getDay();
    if (day === 0 || day === 6) return Utils.toISODate(Utils.addDays(d, day === 0 ? 1 : 2));
    return Utils.toISODate(d);
  },
  tasaDeHoy() { const eff = this.fechaEfectivaBCV(); return Store.data.tasas.find(t => t.fecha === eff) || null; },
  historialTasas() { return [...Store.data.tasas].sort((a, b) => b.fecha.localeCompare(a.fecha)); },

  _registrarTasa(tasa, origen, extra) {
    const eff = this.fechaEfectivaBCV();
    if (Store.data.tasas.some(t => t.fecha === eff)) return { ok: false, error: 'Ya hay una tasa registrada para hoy.' };
    const anterior = Store.data.config.tasaBCV;
    Store.data.tasas.push({ fecha: eff, tasa, origen });
    Store.data.config.tasaBCV = tasa;
    Store.save();
    ActividadService.log('Actualizó tasa BCV', `${Utils.fmtBs(anterior)} → ${Utils.fmtBs(tasa)}${extra || ''}`);
    return { ok: true };
  },

  setTasaManual(valor) {
    const v = Number(valor);
    if (!(v > 0)) return { ok: false, error: 'La tasa debe ser un número mayor a 0.' };
    return this._registrarTasa(Utils.round2(v), 'MANUAL', ' (manual)');
  },

  /** Intenta obtener la tasa oficial; si no hay conexión genera una simulada (demo). */
  async actualizarTasaDesdeBCV() {
    if (this.tasaDeHoy()) return { ok: false, error: 'Ya hay una tasa registrada para hoy.' };
    const fuentes = ['https://ve.dolarapi.com/v1/dolares/oficial', 'https://pydolarve.org/api/v1/dollar?page=bcv&monitor=usd'];
    let tasa = null;
    for (const url of fuentes) {
      try {
        const r = await fetch(url);
        if (r.ok) tasa = this._extraerTasa(await r.json());
      } catch (e) { /* sin conexión o CORS */ }
      if (tasa) break;
    }
    const simulada = !(tasa > 0);
    if (simulada) tasa = Utils.round2(Store.data.config.tasaBCV + 0.3 + Math.random() * 1.2);
    const res = this._registrarTasa(Utils.round2(tasa), 'AUTO', simulada ? ' (simulada, sin conexión)' : ' (BCV)');
    return { ...res, simulada };
  },

  _extraerTasa(obj, depth) {
    depth = depth || 0; if (depth > 6 || obj == null) return null;
    if (typeof obj === 'number') return obj > 0 ? obj : null;
    if (typeof obj === 'object') {
      for (const k of ['promedio', 'price', 'precio', 'rate', 'valor']) if (k in obj) { const v = Number(obj[k]); if (v > 0) return v; }
      for (const k in obj) { const r = this._extraerTasa(obj[k], depth + 1); if (r) return r; }
    }
    return null;
  },

  saveNegocio(input) {
    if (!String(input.nombre || '').trim()) return { ok: false, error: 'El nombre comercial es obligatorio.' };
    Object.assign(Store.data.config.negocio, {
      nombre: input.nombre.trim(), rifTipo: input.rifTipo, rifNumero: String(input.rifNumero || '').trim(),
      telefono: String(input.telefono || '').trim(), direccion: String(input.direccion || '').trim(),
      email: String(input.email || '').trim(), mensajeNota: String(input.mensajeNota || '').trim(),
    });
    Store.save();
    ActividadService.log('Actualizó datos de la tienda', '');
    return { ok: true };
  },
};
