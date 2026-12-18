/* ================================================================ */
/*  Datos de demostración                                            */
/*  Las fechas de las ventas son relativas a "hoy" para que los      */
/*  reportes diarios, semanales y mensuales siempre tengan datos.    */
/* ================================================================ */
function buildSeedData() {
  const { uid, round2, toISODate, addDays } = Utils;

  const categorias = ['Blusas', 'Camisas', 'Franelas', 'Jeans', 'Pantalones', 'Vestidos', 'Faldas', 'Chaquetas', 'Calzado', 'Accesorios', 'Conjuntos']
    .map(nombre => ({ id: uid(), nombre }));

  // variantes: [talla, color, stock]
  const prod = (codigo, nombre, categoria, genero, marca, costoUSD, precioUSD, stockMin, variantes) => ({
    id: uid(), codigo, nombre, categoria, genero, marca, costoUSD, precioUSD, stockMin,
    variantes: variantes.map(([talla, color, stock]) => ({ id: uid(), talla, color, stock })),
  });

  const productos = [
    prod('BL-001', 'Blusa de lino manga corta', 'Blusas', 'Dama', 'Aurora', 7.5, 18, 2, [['S', 'Blanco', 6], ['M', 'Blanco', 8], ['L', 'Blanco', 4], ['M', 'Beige', 5], ['L', 'Beige', 1]]),
    prod('BL-002', 'Blusa satinada cuello V', 'Blusas', 'Dama', 'Aurora', 9, 22, 2, [['S', 'Negro', 4], ['M', 'Negro', 6], ['M', 'Vinotinto', 3], ['L', 'Vinotinto', 2]]),
    prod('CA-001', 'Camisa Oxford slim fit', 'Camisas', 'Caballero', 'Brooks & Co.', 10, 25, 2, [['M', 'Celeste', 7], ['L', 'Celeste', 6], ['XL', 'Celeste', 3], ['M', 'Blanco', 5], ['L', 'Blanco', 4]]),
    prod('CA-002', 'Camisa guayabera de lino', 'Camisas', 'Caballero', 'Caribe', 12, 29, 2, [['M', 'Blanco', 4], ['L', 'Blanco', 3], ['XL', 'Beige', 1]]),
    prod('FR-001', 'Franela básica algodón', 'Franelas', 'Unisex', 'Basics', 3.5, 9, 4, [['S', 'Negro', 12], ['M', 'Negro', 15], ['L', 'Negro', 10], ['M', 'Blanco', 14], ['L', 'Blanco', 9], ['M', 'Gris', 3]]),
    prod('FR-002', 'Franela estampada oversize', 'Franelas', 'Unisex', 'Urbano', 5, 14, 3, [['M', 'Negro', 8], ['L', 'Negro', 6], ['XL', 'Blanco', 2]]),
    prod('JE-001', 'Jean skinny tiro alto', 'Jeans', 'Dama', 'Denim Lab', 12, 32, 2, [['28', 'Denim', 5], ['30', 'Denim', 6], ['32', 'Denim', 3], ['30', 'Negro', 4]]),
    prod('JE-002', 'Jean recto clásico', 'Jeans', 'Caballero', 'Denim Lab', 13, 34, 2, [['30', 'Azul marino', 4], ['32', 'Azul marino', 6], ['34', 'Azul marino', 5], ['36', 'Azul marino', 1]]),
    prod('PA-001', 'Pantalón palazzo', 'Pantalones', 'Dama', 'Aurora', 10, 26, 2, [['S', 'Negro', 4], ['M', 'Negro', 5], ['M', 'Camel', 3]]),
    prod('PA-002', 'Pantalón chino slim', 'Pantalones', 'Caballero', 'Brooks & Co.', 11, 28, 2, [['30', 'Beige', 4], ['32', 'Beige', 5], ['34', 'Verde oliva', 3]]),
    prod('VE-001', 'Vestido midi floral', 'Vestidos', 'Dama', 'Flora', 14, 38, 2, [['S', 'Floral', 3], ['M', 'Floral', 4], ['L', 'Floral', 2]]),
    prod('VE-002', 'Vestido corto de fiesta', 'Vestidos', 'Dama', 'Flora', 18, 49, 1, [['S', 'Negro', 2], ['M', 'Negro', 3], ['M', 'Fucsia', 1]]),
    prod('FA-001', 'Falda plisada midi', 'Faldas', 'Dama', 'Aurora', 8, 21, 2, [['S', 'Mostaza', 3], ['M', 'Mostaza', 4], ['M', 'Negro', 5]]),
    prod('CH-001', 'Chaqueta de jean', 'Chaquetas', 'Unisex', 'Denim Lab', 18, 45, 1, [['M', 'Denim', 3], ['L', 'Denim', 2]]),
    prod('CZ-001', 'Sandalia de plataforma', 'Calzado', 'Dama', 'Paso Fino', 12, 30, 1, [['36', 'Beige', 2], ['37', 'Beige', 3], ['38', 'Negro', 2], ['39', 'Negro', 1]]),
    prod('CZ-002', 'Zapatos deportivos urbanos', 'Calzado', 'Unisex', 'Paso Fino', 20, 55, 1, [['38', 'Blanco', 2], ['40', 'Blanco', 3], ['41', 'Negro', 2], ['42', 'Negro', 2]]),
    prod('AC-001', 'Cartera bandolera', 'Accesorios', 'Dama', 'Bolsi', 9, 24, 2, [['Única', 'Negro', 6], ['Única', 'Camel', 4]]),
    prod('AC-002', 'Correa de cuero', 'Accesorios', 'Caballero', 'Bolsi', 5, 14, 2, [['Única', 'Marrón', 7], ['Única', 'Negro', 8]]),
    prod('NI-001', 'Conjunto infantil algodón', 'Conjuntos', 'Niños', 'Peques', 7, 17, 2, [['2', 'Celeste', 3], ['4', 'Celeste', 4], ['6', 'Rosado', 4], ['8', 'Rosado', 2]]),
  ];

  const clientes = [
    { id: uid(), nombre: 'Andrea Martínez', doc: 'V-18456789', telefono: '0414-5551234', email: 'andrea.m@correo.com', direccion: 'Urb. El Viñedo, Valencia' },
    { id: uid(), nombre: 'Carlos Pérez', doc: 'V-15234987', telefono: '0412-7778899', email: '', direccion: 'Av. Bolívar Norte, Valencia' },
    { id: uid(), nombre: 'Valentina Rodríguez', doc: 'V-26789012', telefono: '0424-3216547', email: 'vale.rod@correo.com', direccion: 'Naguanagua, Carabobo' },
    { id: uid(), nombre: 'Luis Hernández', doc: 'V-20111333', telefono: '0416-4447788', email: '', direccion: 'San Diego, Carabobo' },
    { id: uid(), nombre: 'Gabriela Silva', doc: 'V-22987654', telefono: '0414-1112233', email: 'gaby.silva@correo.com', direccion: 'La Viña, Valencia' },
    { id: uid(), nombre: 'Eventos Glamour C.A.', doc: 'J-41234567-8', telefono: '0241-8234567', email: 'compras@glamour.com', direccion: 'C.C. Sambil, Nivel Feria, Valencia' },
  ];

  const usuarios = [
    { id: uid(), usuario: 'admin', nombre: 'Administrador', rol: 'Administrador', telefono: '0412-0000001', activo: true },
    { id: uid(), usuario: 'vende01', nombre: 'María Fernanda López', rol: 'Vendedor', telefono: '0414-2345678', activo: true },
    { id: uid(), usuario: 'vende02', nombre: 'Daniel Rojas', rol: 'Vendedor', telefono: '0424-3456789', activo: true },
    { id: uid(), usuario: 'almacen', nombre: 'Pedro Salas', rol: 'Almacén', telefono: '0416-4567890', activo: true },
  ];

  const config = {
    tasaBCV: 142.5,
    negocio: {
      nombre: 'Boutique Bella Moda', rifTipo: 'J', rifNumero: '50123456-7',
      telefono: '0241-8001122', direccion: 'Av. Bolívar Norte, C.C. Las Palmas, Local 14, Valencia',
      email: 'ventas@bellamoda.com', mensajeNota: '¡Gracias por tu compra! Cambios dentro de los 7 días con la etiqueta puesta.',
    },
    cashea: { activo: true, iniciales: [40, 50, 60], inicialDefault: 40, cuotas: 3, diasEntreCuotas: 14 },
  };

  // ---- Ventas de ejemplo ----
  const byCode = c => productos.find(p => p.codigo === c);
  const item = (codigo, talla, color, cantidad) => {
    const p = byCode(codigo);
    const v = p.variantes.find(x => x.talla === talla && x.color === color) || p.variantes[0];
    return { productoId: p.id, varianteId: v.id, codigo: p.codigo, nombre: p.nombre, categoria: p.categoria, talla: v.talla, color: v.color, precioUSD: p.precioUSD, costoUSD: p.costoUSD, cantidad };
  };
  const vend1 = usuarios[1], vend2 = usuarios[2], admin = usuarios[0];
  const ventas = [];
  const mkVenta = (dias, hora, cliIdx, vendedor, metodo, items, descuentoPct, ref, cashea) => {
    const d = new Date(); d.setDate(d.getDate() - dias); d.setHours(hora, 20, 0, 0);
    const cli = clientes[cliIdx];
    const subtotalUSD = round2(items.reduce((s, i) => s + i.precioUSD * i.cantidad, 0));
    const descuentoUSD = round2(subtotalUSD * (descuentoPct || 0) / 100);
    const totalUSD = round2(subtotalUSD - descuentoUSD);
    let casheaData = null;
    if (cashea) {
      const plan = CasheaService.plan(totalUSD, cashea.inicialPct, config.cashea.cuotas, config.cashea.diasEntreCuotas, d);
      casheaData = {
        orden: cashea.orden, inicialPct: cashea.inicialPct, metodoInicial: cashea.metodoInicial, refInicial: cashea.refInicial || '',
        inicialUSD: plan.inicialUSD, financiadoUSD: plan.financiadoUSD, cuotas: plan.cuotas,
      };
    }
    ventas.push({
      id: uid(), numero: 'NV-' + String(ventas.length + 1).padStart(5, '0'), ts: d.getTime(),
      clienteId: cli.id, clienteNombre: cli.nombre, clienteDoc: cli.doc,
      items, subtotalUSD, descuentoPct: descuentoPct || 0, descuentoUSD, totalUSD, tasa: config.tasaBCV,
      metodo, referencia: ref || '', vendedorId: vendedor.id, vendedorNombre: vendedor.nombre, cashea: casheaData,
    });
  };

  mkVenta(40, 10, 0, vend1, 'Efectivo (USD)', [item('BL-001', 'M', 'Blanco', 2), item('FA-001', 'M', 'Mostaza', 1)], 0);
  mkVenta(36, 15, 1, vend2, 'Punto de venta', [item('CA-001', 'L', 'Celeste', 2), item('AC-002', 'Única', 'Marrón', 1)], 0, 'PV-1182');
  mkVenta(31, 11, 2, vend1, 'Cashea', [item('VE-001', 'M', 'Floral', 1), item('CZ-001', '37', 'Beige', 1)], 0, '', { orden: 'CSH-480112', inicialPct: 40, metodoInicial: 'Pago móvil', refInicial: 'PM-3391' });
  mkVenta(27, 16, 3, vend2, 'Pago móvil', [item('JE-002', '32', 'Azul marino', 1), item('FR-001', 'L', 'Negro', 3)], 0, 'PM-2210');
  mkVenta(24, 12, 4, vend1, 'Zelle', [item('VE-002', 'S', 'Negro', 1), item('AC-001', 'Única', 'Negro', 1)], 0, 'ZL-8832');
  mkVenta(20, 10, 5, admin, 'Transferencia', [item('VE-001', 'S', 'Floral', 3), item('VE-002', 'M', 'Negro', 2)], 5, 'TRF-5520');
  mkVenta(17, 17, 0, vend1, 'Cashea', [item('JE-001', '30', 'Denim', 1), item('BL-002', 'M', 'Negro', 1), item('CZ-002', '38', 'Blanco', 1)], 0, '', { orden: 'CSH-482377', inicialPct: 50, metodoInicial: 'Punto de venta' });
  mkVenta(13, 11, 1, vend2, 'Efectivo (Bs)', [item('FR-002', 'M', 'Negro', 2)], 0);
  mkVenta(10, 13, 2, vend1, 'Efectivo (USD)', [item('FR-001', 'M', 'Blanco', 4), item('NI-001', '4', 'Celeste', 2)], 10);
  mkVenta(8, 15, 3, vend2, 'Cashea', [item('CH-001', 'L', 'Denim', 1), item('PA-002', '32', 'Beige', 1)], 0, '', { orden: 'CSH-485009', inicialPct: 40, metodoInicial: 'Pago móvil', refInicial: 'PM-4410' });
  mkVenta(6, 10, 4, vend1, 'Punto de venta', [item('BL-001', 'S', 'Blanco', 1), item('PA-001', 'M', 'Negro', 1)], 0, 'PV-2034');
  mkVenta(5, 16, 0, vend2, 'Pago móvil', [item('CA-002', 'L', 'Blanco', 1), item('AC-002', 'Única', 'Negro', 1)], 0, 'PM-5106');
  mkVenta(3, 12, 2, vend1, 'Cashea', [item('VE-001', 'L', 'Floral', 1), item('AC-001', 'Única', 'Camel', 1)], 0, '', { orden: 'CSH-487641', inicialPct: 60, metodoInicial: 'Efectivo (USD)' });
  mkVenta(2, 11, 1, vend2, 'Efectivo (USD)', [item('JE-002', '34', 'Azul marino', 1), item('FR-001', 'M', 'Negro', 2)], 0);
  mkVenta(1, 15, 4, vend1, 'Transferencia', [item('FA-001', 'S', 'Mostaza', 1), item('BL-002', 'S', 'Negro', 1)], 0, 'TRF-6672');
  mkVenta(0, 10, 3, vend1, 'Punto de venta', [item('FR-002', 'L', 'Negro', 1), item('JE-001', '28', 'Denim', 1)], 0, 'PV-3301');
  mkVenta(0, 12, 0, vend2, 'Cashea', [item('CZ-002', '40', 'Blanco', 1), item('FR-001', 'S', 'Negro', 2)], 0, '', { orden: 'CSH-489120', inicialPct: 40, metodoInicial: 'Pago móvil', refInicial: 'PM-7781' });

  // ---- Historial de tasas ----
  const tasas = [];
  let tasa = 138.2;
  for (let dias = 9; dias >= 1; dias--) {
    tasa = round2(tasa + 0.4 + ((dias * 37) % 9) / 10);
    tasas.push({ fecha: toISODate(addDays(new Date(), -dias)), tasa, origen: dias % 4 === 0 ? 'MANUAL' : 'AUTO' });
  }
  config.tasaBCV = tasa;
  ventas.forEach(v => { v.tasa = tasa; });

  // ---- Movimientos de inventario y actividad ----
  const hace = (dias, h) => { const d = new Date(); d.setDate(d.getDate() - dias); d.setHours(h || 9, 30, 0, 0); return d.getTime(); };
  const almacen = usuarios[3];
  const movimientos = [
    { id: uid(), ts: hace(12), tipo: 'Entrada', productoId: byCode('FR-001').id, detalle: 'FR-001 · M / Blanco', cantidad: 12, usuario: almacen.nombre, nota: 'Compra a proveedor' },
    { id: uid(), ts: hace(7), tipo: 'Entrada', productoId: byCode('VE-001').id, detalle: 'VE-001 · M / Floral', cantidad: 4, usuario: almacen.nombre, nota: 'Nueva colección' },
    { id: uid(), ts: hace(4), tipo: 'Ajuste', productoId: byCode('BL-001').id, detalle: 'BL-001 · L / Beige', cantidad: -1, usuario: admin.nombre, nota: 'Prenda dañada' },
  ];
  const actividad = [
    { id: uid(), ts: hace(15), usuarioId: almacen.id, usuario: almacen.nombre, accion: 'Creó producto', detalle: 'NI-001 — Conjunto infantil algodón' },
    { id: uid(), ts: hace(12), usuarioId: almacen.id, usuario: almacen.nombre, accion: 'Registró entrada de mercancía', detalle: 'FR-001 · M / Blanco · +12' },
    { id: uid(), ts: hace(10), usuarioId: admin.id, usuario: admin.nombre, accion: 'Actualizó tasa BCV', detalle: 'Tasa manual' },
    { id: uid(), ts: hace(9), usuarioId: vend1.id, usuario: vend1.nombre, accion: 'Creó cliente', detalle: 'Gabriela Silva (V-22987654)' },
    { id: uid(), ts: hace(4), usuarioId: admin.id, usuario: admin.nombre, accion: 'Ajustó inventario', detalle: 'BL-001 · L / Beige · -1 (Prenda dañada)' },
    { id: uid(), ts: hace(2), usuarioId: admin.id, usuario: admin.nombre, accion: 'Actualizó configuración de Cashea', detalle: 'inicial 40/50/60% · 3 cuotas c/14 días' },
  ];

  return { version: 2, categorias, productos, clientes, usuarios, ventas, tasas, movimientos, actividad, config };
}
