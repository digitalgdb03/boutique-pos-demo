/* ================================================================ */
/*  Cashea: "compra ahora, paga después".                            */
/*  El cliente paga una inicial en la tienda y Cashea financia el    */
/*  resto en cuotas.                                                 */
/*  Los porcentajes de inicial y las cuotas se ajustan en Configuración */
/*  según el acuerdo comercial de la tienda con Cashea.              */
/* ================================================================ */
const CasheaService = {
  config() { return Store.data.config.cashea; },

  /** Calcula inicial, monto financiado y calendario de cuotas. */
  plan(totalUSD, inicialPct, nCuotas, diasEntreCuotas, fechaBase) {
    const { round2, addDays } = Utils;
    const total = round2(totalUSD);
    const inicialUSD = round2(total * (Number(inicialPct) || 0) / 100);
    const financiadoUSD = round2(total - inicialUSD);
    const n = Math.max(1, Number(nCuotas) || 1);
    const base = round2(financiadoUSD / n);
    const cuotas = [];
    for (let i = 1; i <= n; i++) {
      const monto = i === n ? round2(financiadoUSD - base * (n - 1)) : base;
      cuotas.push({ n: i, fecha: addDays(fechaBase || new Date(), (diasEntreCuotas || 14) * i).getTime(), monto });
    }
    return { totalUSD: total, inicialPct: Number(inicialPct) || 0, inicialUSD, financiadoUSD, cuotas };
  },

  saveConfig(input) {
    const iniciales = String(input.iniciales || '').split(',').map(x => Number(x.trim())).filter(x => x > 0 && x < 100);
    const cuotas = Number(input.cuotas), dias = Number(input.diasEntreCuotas);
    const errs = [];
    if (!iniciales.length) errs.push('Indica al menos un porcentaje de inicial (ej: 40, 50, 60).');
    if (!(cuotas >= 1 && cuotas <= 12)) errs.push('Las cuotas deben estar entre 1 y 12.');
    if (!(dias >= 1 && dias <= 60)) errs.push('Los días entre cuotas deben estar entre 1 y 60.');
    if (errs.length) return { ok: false, errors: errs };
    const sorted = [...new Set(iniciales)].sort((a, b) => a - b);
    Object.assign(Store.data.config.cashea, {
      activo: !!input.activo, iniciales: sorted, inicialDefault: sorted[0], cuotas, diasEntreCuotas: dias,
    });
    Store.save();
    ActividadService.log('Actualizó configuración de Cashea', `inicial ${sorted.join('/')}% · ${cuotas} cuotas c/${dias} días`);
    return { ok: true };
  },
};
