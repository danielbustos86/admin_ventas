export type MedioPago = 'MERCADO_PAGO' | 'EFECTIVO';
export type EstadoPago = 'PENDIENTE' | 'APROBADO' | 'RECHAZADO' | 'CANCELADO';
export type EstadoOrden = 'CREADA' | 'PAGANDO' | 'PAGADA' | 'RECHAZADA' | 'CANCELADA' | 'EXPIRADA';
export type TipoProducto = 'SIMPLE' | 'COMBO';
export type UnidadMedida = 'GR' | 'UN';

export interface Insumo {
  id: number;
  nombre: string;
  unidadMedida: UnidadMedida;
  precioUnitario: number;
  activo: boolean;
}

export interface RecetaItem {
  insumoId: number;
  insumo: Insumo;
  cantidad: number;
  costo: number;
}

export interface Receta {
  productoId: number;
  nombre: string;
  precioClp: number;
  costoTotal: number;
  margen: number;
  items: RecetaItem[];
}

export interface Categoria {
  id: number;
  nombre: string;
  orden: number;
  activa: boolean;
}

export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  precioClp: number;
  categoriaId: number;
  categoria?: Categoria;
  tipo: TipoProducto;
  grupoVariante: string | null;
  etiquetaVariante: string | null;
  imagenUrl: string | null;
  disponible: boolean;
  activo: boolean;
  visibleWeb: boolean;
}

export interface ResumenVentas {
  filtros: {
    desde: string | null;
    hasta: string | null;
    medioPago: MedioPago | null;
  };
  totalVentas: number;
  cantidadPagos: number;
  ticketPromedio: number;
  porMedioPago: { medioPago: string; total: number; cantidad: number }[];
  porDia: { dia: string; total: number; cantidad: number }[];
}

export interface VentaRow {
  pagoId: number;
  ordenId: number;
  numeroOrden: string;
  medioPago: MedioPago;
  monto: number;
  estadoPago: EstadoPago;
  fechaPago: string | null;
  estadoOrden: EstadoOrden;
  totalOrden: number;
  cantidadItems: number;
}

export interface ListadoVentas {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  data: VentaRow[];
}

export interface OrdenItem {
  id: number;
  ordenId: number;
  productoId: number;
  nombreSnapshot: string;
  precioUnitSnapshot: number;
  cantidad: number;
  subtotal: number;
}

export interface OrdenPago {
  id: number;
  ordenId: number;
  medioPago: 'EFECTIVO' | 'MERCADO_PAGO' | 'GIFTCARD';
  monto: number;
  estado: EstadoPago;
  fechaPago: string | null;
  createdAt: string;
}

export interface OrdenDetalle {
  id: number;
  numeroOrden: string;
  estado: EstadoOrden;
  subtotal: number;
  cargoServicio: number;
  descuentoPct: number;
  montoDescuento: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  items: OrdenItem[];
  pagos: OrdenPago[];
  motivoRechazo?: string;
}

export interface VentasPorProducto {
  filtros: { desde: string | null; hasta: string | null };
  data: {
    productoId: number;
    nombre: string;
    codigo: string;
    cantidad: number;
    total: number;
  }[];
}

export interface Sabor {
  id: number;
  nombre: string;
  color: string;
  orden: number;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SaborPublic {
  id: number;
  nombre: string;
  color: string;
  orden: number;
}

export interface KioskoImage {
  id: number;
  filename: string;
  titulo: string | null;
  orden: number;
  activa: boolean;
  fijada: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface KioskoPublicImage {
  id: number;
  url: string;
  titulo: string | null;
  orden: number;
  fijada: boolean;
}

export interface KioskoState {
  images: KioskoPublicImage[];
  pinnedId: number | null;
}

export interface VisitaStat {
  origin: string;
  visitas: number;
}

export interface VisitaRow {
  id: number;
  origin: string;
  ip: string | null;
  referrer: string | null;
  createdAt: string;
}

export type ForzarEstadoHorario = 'AUTO' | 'ABIERTO' | 'CERRADO';

export interface DiaHorario {
  dia: number;
  nombre: string;
  cerrado?: boolean;
  abre?: string;
  cierra?: string;
}

export interface ConfiguracionHorario {
  horario: DiaHorario[];
  forzarEstado: ForzarEstadoHorario;
  updatedAt: string;
}

export type EstadoGiftcard = 'PENDIENTE_PAGO' | 'ACTIVA' | 'USADA' | 'VENCIDA' | 'CANCELADA';

export interface GiftcardDenominacion {
  id: number;
  nombre: string | null;
  precioCompra: number;
  valorSaldo: number;
  mesesVigencia: number;
  activa: boolean;
  orden: number;
  imagenUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GiftcardAdmin {
  id: number;
  codigo: string;
  estado: EstadoGiftcard;
  destinatarioNombre: string;
  destinatarioEmail: string;
  mensaje: string | null;
  saldoInicial: number;
  saldoActual: number;
  fechaActivacion: string | null;
  fechaVencimiento: string | null;
  createdAt: string;
  updatedAt: string;
  denominacion: { nombre: string | null; precioCompra: number; valorSaldo: number };
  comprador: { id: number; nombre: string; email: string | null };
  ordenCompra: { numeroOrden: string; estado: EstadoOrden } | null;
}

export interface GiftcardAdminListado {
  total: number;
  limit: number;
  offset: number;
  items: GiftcardAdmin[];
}

export interface Recompensa {
  id: number;
  nroCompra: number;
  descuentoPct: number;
  descripcion: string | null;
  activa: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClienteAdminRow {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  codigoSocio: string | null;
  createdAt: string;
  nroCompras: number;
  ultimaCompraAt: string | null;
  recompensasDisponibles: number;
  recompensasCobradas: number;
  proximaRecompensa: { nroCompra: number; descuentoPct: number; faltan: number } | null;
}

export interface ClientesAdminListado {
  total: number;
  limit: number;
  offset: number;
  items: ClienteAdminRow[];
}

export interface ClienteAdminHistorialItem {
  id: number;
  numeroOrden: string;
  total: number;
  subtotal: number;
  descuentoPct: number;
  montoDescuento: number;
  createdAt: string;
  items: { nombreSnapshot: string; cantidad: number; subtotal: number }[];
}

export interface ClienteAdminRecompensaDisp {
  id: number;
  descuentoPct: number;
  fechaGanada: string;
  nroCompra: number;
  descripcion: string | null;
  ordenGeneradora: string;
}

export interface ClienteAdminRecompensaCobr {
  id: number;
  descuentoPct: number;
  fechaGanada: string;
  fechaCobrada: string | null;
  nroCompra: number;
  descripcion: string | null;
  ordenCobrada: { numeroOrden: string; createdAt: string; total: number } | null;
}

export interface ClienteAdminDetalle {
  cliente: {
    id: number;
    nombre: string;
    email: string;
    telefono: string | null;
    codigoSocio: string | null;
    createdAt: string;
  };
  stats: { nroCompras: number; totalGastado: number };
  proximaRecompensa:
    | { nroCompra: number; descuentoPct: number; descripcion: string | null; faltan: number }
    | null;
  historial: ClienteAdminHistorialItem[];
  disponibles: ClienteAdminRecompensaDisp[];
  cobradas: ClienteAdminRecompensaCobr[];
}

export interface VentasPorHorario {
  filtros: {
    desde: string | null;
    hasta: string | null;
    medioPago: MedioPago | null;
  };
  totalPagos: number;
  totalVentas: number;
  porDiaSemana: { diaSemana: number; nombre: string; cantidad: number; total: number }[];
  porHora: { hora: number; cantidad: number; total: number }[];
  porDiaHora: { diaSemana: number; hora: number; cantidad: number; total: number }[];
  mejorDia: { diaSemana: number; nombre: string; cantidad: number; total: number } | null;
  mejorHora: { hora: number; cantidad: number; total: number } | null;
  mejorCelda:
    | { diaSemana: number; nombreDia: string; hora: number; cantidad: number; total: number }
    | null;
}
