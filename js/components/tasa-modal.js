/* ================================================================ */
/*  Ventana de la tasa BCV (se abre desde la barra superior)         */
/* ================================================================ */
const TasaModal = {
  open() {
    const { fmtDate } = Utils;
    const hoy = ConfigService.tasaDeHoy();
    const tasa = ConfigService.tasa();
    const ultimas = ConfigService.historialTasas().slice(0, 5);
    Modal.open({
      title: 'Tasa del dólar (BCV)',
      footer: false,
      body: `
        <div style="border-radius:12px;padding:14px 16px;margin-bottom:12px;background:${hoy ? 'var(--green-bg)' : 'var(--warn-bg)'};color:${hoy ? '#14532D' : '#92400E'}">
          <div style="font-size:32px;font-weight:800" class="tnum">${tasa.toFixed(2)} <span style="font-size:14px;font-weight:500">Bs por $</span></div>
          <div style="font-size:13px">${hoy ? `Tasa de hoy registrada (${hoy.origen === 'AUTO' ? 'automática' : 'manual'}).` : 'Aún no se ha registrado la tasa de hoy. Se usa la última conocida.'}</div>
        </div>
        ${hoy ? '' : `
        <div class="row" style="gap:8px;align-items:flex-end">
          <label class="field grow"><span>Tasa manual (Bs por $)</span><input id="tm-valor" type="text" inputmode="decimal" data-numeric="decimal" value="${tasa}"></label>
          <button class="btn btn-primary" id="tm-manual">Guardar</button>
        </div>
        <button class="btn btn-block" id="tm-bcv" style="margin-top:8px">⟲ Consultar BCV</button>`}
        <div class="field" style="margin-top:16px"><span>Últimas tasas</span></div>
        <table><tbody>${ultimas.map(t => `<tr><td>${fmtDate(t.fecha + 'T00:00:00')}</td><td class="right tnum strong">${t.tasa.toFixed(2)}</td><td class="right"><span class="badge ${t.origen === 'AUTO' ? 'info' : 'amber'}">${t.origen === 'AUTO' ? 'Automática' : 'Manual'}</span></td></tr>`).join('')}</tbody></table>
        <p class="muted" style="font-size:12px;margin-top:10px">Sábados y domingos se aplica la tasa del lunes. El historial completo está en Configuración.</p>`,
      onMount: () => {
        const listo = msg => { Toast.show(msg); Modal.close(); Layout.refreshTop(); Router.refresh(); };
        const manual = Utils.$('#tm-manual');
        if (manual) manual.onclick = () => {
          const r = ConfigService.setTasaManual(Utils.$('#tm-valor').value);
          if (!r.ok) { Modal.errors([r.error]); return; }
          listo('Tasa manual guardada.');
        };
        const bcv = Utils.$('#tm-bcv');
        if (bcv) bcv.onclick = async () => {
          bcv.disabled = true; bcv.textContent = 'Consultando…';
          const r = await ConfigService.actualizarTasaDesdeBCV();
          if (!r.ok) { Modal.errors([r.error]); bcv.disabled = false; bcv.textContent = '⟲ Consultar BCV'; return; }
          listo(r.simulada ? 'Sin conexión: se registró una tasa simulada (demo).' : 'Tasa BCV actualizada.');
        };
      },
    });
  },
};
