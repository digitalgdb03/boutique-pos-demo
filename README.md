# Tienda de ropa — Inventario y Facturación (demo)

Propuesta para una tienda de ropa basada en la demo de facturación. Funciona abriendo `index.html` en el navegador, sin instalar nada. Hace falta internet solo para generar PDF (jsPDF por CDN).

## Módulos

- **Inicio**: ventas de hoy y del mes, ventas con Cashea, alertas de stock, ventas de los últimos 7 días, métodos de pago y lo más vendido.
- **Inventario**: prendas con variantes de **talla y color**, cada una con su stock. Incluye categorías, género, marca, costo y precio con margen, generador rápido de tallas, entradas de mercancía, ajustes y alertas de stock mínimo.
- **Nueva venta (punto de venta)**: catálogo en cuadrícula con filtro por género (Dama, Caballero, Unisex, Niños) y categoría, selección de talla y color, carrito con cantidades y descuento, cliente por cédula/RIF (se puede registrar en el momento), ventana de cobro con métodos de pago, cálculo de vuelto, Cashea y nota de venta en PDF. Atajos: F2 cobrar, F3 buscar.
- **Cashea**: el cliente paga la inicial en tienda (por ejemplo, pago móvil o punto de venta) y Cashea financia el resto en cuotas. En las ventas aparece simplemente como **Cashea**. Los porcentajes de inicial, las cuotas y los días entre cuotas se configuran en Configuración.
- **Ventas**: historial con búsqueda (también por N° de orden Cashea), filtro por método, detalle y PDF.
- **Clientes**: directorio con total comprado e historial de compras.
- **Reportes**: por período (hoy, semana, mes, 30 días o rango personalizado). Muestran ventas, ticket promedio, utilidad, lo cobrado en tienda frente a lo financiado por Cashea, y ventas por método, categoría, vendedor y talla. Se pueden exportar a PDF.
- **Usuarios**: roles Administrador, Vendedor y Almacén, con registro de actividad.
- **Configuración**: tasa BCV (manual o automática), datos de la tienda, parámetros de Cashea y restablecimiento de los datos de ejemplo.

## Usuarios de prueba

Contraseña `1234` para todos: `admin` (Administrador), `vende01` / `vende02` (Vendedor) y `almacen` (Almacén).

## Estructura

```
index.html            Carga de estilos y scripts
css/styles.css        Estilos globales
js/core/              Utilidades, iconos, constantes y enrutador
js/data/seed.js       Datos de ejemplo (fechas relativas a hoy)
js/services/          Lógica de negocio y acceso a datos (Store = localStorage)
js/components/        UI reutilizable: modal, toast, layout, formularios, selector de talla
js/pages/             Una pantalla por archivo
js/app.js             Arranque
```

Para conectar un backend real, basta con cambiar `js/services/store.js`, o hacer que los servicios llamen a una API. Las páginas no acceden a los datos directamente.
