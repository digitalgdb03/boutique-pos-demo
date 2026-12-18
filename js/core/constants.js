/* ================================================================ */
/*  Catálogos fijos del negocio                                      */
/* ================================================================ */
const CONST = {
  ROLES: ['Administrador', 'Vendedor', 'Almacén'],
  ROLE_BADGE: { Administrador: 'ink', Vendedor: 'info', 'Almacén': 'amber' },

  /** Qué módulos ve cada rol. */
  PERMISOS: {
    Administrador: ['dashboard', 'inventario', 'facturacion', 'ventas', 'clientes', 'reportes', 'usuarios', 'config'],
    Vendedor: ['dashboard', 'facturacion', 'ventas', 'clientes'],
    'Almacén': ['dashboard', 'inventario'],
  },

  GENEROS: ['Dama', 'Caballero', 'Unisex', 'Niños'],

  /** Grupos de tallas sugeridos al crear un producto. */
  TALLAS: {
    'Ropa (letras)': ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Jeans / pantalones': ['26', '28', '30', '32', '34', '36', '38'],
    'Calzado': ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44'],
    'Infantil': ['2', '4', '6', '8', '10', '12', '14'],
    'Talla única': ['Única'],
  },

  /** Colores con muestra para la interfaz. */
  COLORES: {
    Negro: '#111827', Blanco: '#ffffff', Beige: '#e7d8bd', Gris: '#9ca3af', Azul: '#2563eb',
    'Azul marino': '#1e3a8a', Celeste: '#7dd3fc', Rojo: '#dc2626', Rosado: '#f472b6', Fucsia: '#db2777',
    Verde: '#16a34a', 'Verde oliva': '#6b7a3a', Amarillo: '#facc15', Mostaza: '#ca8a04', Marrón: '#7c4a1e',
    Vinotinto: '#7f1d1d', Lila: '#c4b5fd', Floral: 'linear-gradient(135deg,#f9a8d4,#86efac)', Denim: '#3b5b8c', Camel: '#c19a6b',
  },

  METODO_CASHEA: 'Cashea',
  /** Métodos de pago. Cashea financia el saldo después de la inicial. */
  METODOS_PAGO: ['Efectivo (USD)', 'Efectivo (Bs)', 'Pago móvil', 'Transferencia', 'Punto de venta', 'Zelle', 'Cashea'],
  /** Métodos con los que se puede cobrar la inicial de Cashea en tienda. */
  METODOS_INICIAL: ['Pago móvil', 'Punto de venta', 'Transferencia', 'Efectivo (USD)', 'Efectivo (Bs)', 'Zelle'],
  METODOS_DIVISA: ['Efectivo (USD)', 'Zelle'],
};
