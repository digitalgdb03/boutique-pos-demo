# Tienda de ropa — Inventario y Facturación (demo)

Propuesta comercial para una tienda de ropa, creada a partir de la demo de ferretería en `D:\Development\GDB\Projects\facturacion_demo` (un solo `index.html`). Esta versión está separada en servicios, componentes y páginas.

El estilo visual y el flujo del punto de venta siguen la demo `D:\Development\GDB\Projects\sistemaVenta-demo` (paleta menta/esmeralda/teal, menú lateral teal, píldora de tasa BCV, login con tarjetas de usuarios de prueba, catálogo en cuadrícula + carrito + ventana de cobro). Las funciones de tienda de ropa (tallas/colores, Cashea, roles) se mantienen.

## Cómo se ejecuta
- Abrir `index.html` en el navegador. No hay build ni dependencias: es HTML + JS puro con scripts clásicos (no módulos ES), para que funcione con `file://`.
- Necesita internet solo para jsPDF/autotable (CDN). La fuente es la del sistema.
- Los datos se guardan en `localStorage` (`tiendaRopaDemo.data.v1`) y la sesión en `sessionStorage`. Si cambia la forma de los datos de ejemplo, sube `version` en `seed.js` y en `store.js` (hoy es 2): los datos guardados se regeneran solos.
- No hay categoría "Infantil": lo infantil se maneja con el género "Niños". En Nueva venta, las categorías mostradas dependen del género elegido. En Configuración se pueden restablecer los datos de ejemplo.
- Usuarios de prueba (contraseña `1234`): `admin` (Administrador), `vende01` y `vende02` (Vendedor), `almacen` (Almacén).

## Estructura y reglas
- `js/core/`: utilidades (`Utils`), `Icons`, `CONST` (roles, permisos, tallas, colores, métodos de pago) y `router.js` (`NAV`, `Pages`, `Router`).
- `js/data/seed.js`: datos de ejemplo. Las fechas son relativas a hoy para que los reportes siempre tengan datos.
- `js/services/`: toda la lógica y el acceso a datos. Solo los servicios tocan `Store.data`. Las funciones `save()` validan y devuelven `{ ok, errors }`, y registran la actividad con `ActividadService.log`.
- `js/components/`: piezas de interfaz reutilizables (Modal/Confirm, Toast, UI, Layout, ClienteForm, VariantePicker, VentaDetalle, TasaModal, ClientePicker, PagoModal).
- Punto de venta (`pages/facturacion.js`, menú "Nueva venta"): F2 cobra, F3 busca. El cobro (`PagoModal`) escribe el método y los datos de pago en `Store.ui.cart` y llama a `VentasService.crear`. Un solo método de pago por venta (más Cashea con su inicial).
- `js/pages/`: una pantalla por archivo, registrada como `Pages.<ruta> = { render(c) }`.
- El orden de los `<script>` en `index.html` importa: core → data → services → components → router → pages → app.
- Si se agrega un archivo JS, hay que añadirlo en `index.html` en su sección.
- Textos de la interfaz en español (Venezuela). Montos en USD, con su equivalente en Bs a la tasa BCV.

## Decisiones de negocio
- Los productos tienen variantes de talla + color, cada una con su propio stock. El stock mínimo es por variante.
- Roles: Administrador (todo), Vendedor (facturación, ventas, clientes) y Almacén (inicio e inventario). La matriz de permisos está en `CONST.PERMISOS`.
- Cashea: el cliente paga la inicial en tienda con otro método y Cashea financia el resto en cuotas. En las pantallas la venta aparece solo como "Cashea": por decisión del usuario (2026-12-17) no hay "Por cobrar a Cashea", ni liquidación, ni comisión. El % de inicial (40/50/60), las cuotas (3) y los días entre cuotas (14) son valores de ejemplo configurables. No hay integración con la API de Cashea: el número de orden se escribe a mano.
- Las notas de venta (NV-00001…) son documentos no fiscales en PDF.
- Nombre del negocio de ejemplo: "Boutique Bella Moda" (inventado, editable en Configuración).

## Pendiente
- Revisión visual hecha en Chrome sin ventana (2026-12-17): login, venta completa con Cashea, todas las pantallas de admin y vista de celular, sin errores de consola. Falta que el usuario la revise a mano.
- Confirmar con el cliente sus condiciones reales de Cashea, su nombre, su logo y sus datos.
