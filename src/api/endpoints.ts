import { api } from './client';
import type {
  Categoria,
  Producto,
  ResumenVentas,
  ListadoVentas,
  TipoProducto,
  MedioPago,
  UnidadMedida,
  Insumo,
  Receta,
  VentasPorProducto,
  VentasPorHorario,
  KioskoImage,
  KioskoState,
  Sabor,
  VisitaStat,
  VisitaRow,
  ConfiguracionHorario,
  DiaHorario,
  ForzarEstadoHorario,
  GiftcardDenominacion,
  GiftcardAdmin,
  GiftcardAdminListado,
  EstadoGiftcard,
  OrdenDetalle,
  Recompensa,
  ClientesAdminListado,
  ClienteAdminDetalle,
} from './types';

export const CategoriasAPI = {
  list: (incluirInactivas = false) =>
    api.get<Categoria[]>('/api/categorias', { params: { incluirInactivas } }).then((r) => r.data),
  create: (data: { nombre: string; orden?: number }) =>
    api.post<Categoria>('/api/categorias', data).then((r) => r.data),
  update: (id: number, data: Partial<Pick<Categoria, 'nombre' | 'orden' | 'activa'>>) =>
    api.patch<Categoria>(`/api/categorias/${id}`, data).then((r) => r.data),
};

export const ProductosAPI = {
  list: (params?: { categoriaId?: number; tipo?: TipoProducto; soloDisponibles?: boolean }) =>
    api.get<Producto[]>('/api/productos', { params }).then((r) => r.data),
  create: (data: {
    codigo: string;
    nombre: string;
    precioClp: number;
    categoriaId: number;
    tipo?: TipoProducto;
    grupoVariante?: string | null;
    etiquetaVariante?: string | null;
    disponible?: boolean;
    activo?: boolean;
  }) => api.post<Producto>('/api/productos', data).then((r) => r.data),
  update: (
    id: number,
    data: Partial<{
      codigo: string;
      nombre: string;
      precioClp: number;
      categoriaId: number;
      tipo: TipoProducto;
      grupoVariante: string | null;
      etiquetaVariante: string | null;
      disponible: boolean;
      activo: boolean;
      visibleWeb: boolean;
    }>,
  ) => api.patch<Producto>(`/api/productos/${id}`, data).then((r) => r.data),
  uploadImagen: (id: number, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api
      .post<Producto>(`/api/productos/${id}/imagen`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  setCombo: (id: number, componentes: { productoId: number; cantidad: number }[]) =>
    api.put(`/api/productos/${id}/combo`, { componentes }).then((r) => r.data),
  getReceta: (id: number) =>
    api.get<Receta>(`/api/productos/${id}/receta`).then((r) => r.data),
  setReceta: (id: number, items: { insumoId: number; cantidad: number }[]) =>
    api.put<Receta>(`/api/productos/${id}/receta`, { items }).then((r) => r.data),
};

export const InsumosAPI = {
  list: (incluirInactivos = false) =>
    api.get<Insumo[]>('/api/insumos', { params: { incluirInactivos } }).then((r) => r.data),
  create: (data: { nombre: string; unidadMedida: UnidadMedida; precioUnitario: number }) =>
    api.post<Insumo>('/api/insumos', data).then((r) => r.data),
  update: (
    id: number,
    data: Partial<{ nombre: string; unidadMedida: UnidadMedida; precioUnitario: number; activo: boolean }>,
  ) => api.patch<Insumo>(`/api/insumos/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/api/insumos/${id}`).then((r) => r.data),
};

export interface VentasFiltros {
  desde?: string;
  hasta?: string;
  medioPago?: MedioPago;
}

export const KioskoAPI = {
  state: () => api.get<KioskoState>('/api/kiosko/state').then((r) => r.data),
  listAll: (incluirInactivas = true) =>
    api
      .get<KioskoImage[]>('/api/kiosko/images', { params: { incluirInactivas } })
      .then((r) => r.data),
  upload: (file: File, titulo?: string, orden?: number) => {
    const form = new FormData();
    form.append('file', file);
    if (titulo) form.append('titulo', titulo);
    if (orden !== undefined) form.append('orden', String(orden));
    return api
      .post<KioskoImage>('/api/kiosko/images', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  update: (
    id: number,
    data: Partial<{ titulo: string | null; orden: number; activa: boolean }>,
  ) => api.patch<KioskoImage>(`/api/kiosko/images/${id}`, data).then((r) => r.data),
  remove: (id: number) =>
    api.delete(`/api/kiosko/images/${id}`).then((r) => r.data),
  pin: (id: number) =>
    api.post<KioskoState>(`/api/kiosko/pin/${id}`).then((r) => r.data),
  unpin: () => api.post<KioskoState>('/api/kiosko/unpin').then((r) => r.data),
};

export const SaboresAPI = {
  list: () => api.get<Sabor[]>('/api/sabores/admin').then((r) => r.data),
  create: (data: { nombre: string; color?: string; orden?: number }) =>
    api.post<Sabor>('/api/sabores', data).then((r) => r.data),
  update: (id: number, data: Partial<Pick<Sabor, 'nombre' | 'color' | 'orden' | 'activo'>>) =>
    api.patch<Sabor>(`/api/sabores/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/api/sabores/${id}`).then((r) => r.data),
};

export const VisitasAPI = {
  stats: (desde?: string, hasta?: string) =>
    api.get<VisitaStat[]>('/api/visitas/stats', { params: { desde, hasta } }).then((r) => r.data),
  listado: (limit = 100) =>
    api.get<VisitaRow[]>('/api/visitas', { params: { limit } }).then((r) => r.data),
};

export const HorarioAPI = {
  get: () =>
    api.get<ConfiguracionHorario>('/api/horario').then((r) => r.data),
  update: (data: { horario: DiaHorario[]; forzarEstado: ForzarEstadoHorario }) =>
    api.put<ConfiguracionHorario>('/api/horario', data).then((r) => r.data),
};

export const GiftcardDenominacionesAPI = {
  list: () =>
    api.get<GiftcardDenominacion[]>('/api/admin/giftcard-denominaciones').then((r) => r.data),
  create: (data: {
    nombre?: string | null;
    precioCompra: number;
    valorSaldo: number;
    mesesVigencia?: number;
    activa?: boolean;
    orden?: number;
    imagenUrl?: string | null;
  }) => api.post<GiftcardDenominacion>('/api/admin/giftcard-denominaciones', data).then((r) => r.data),
  update: (id: number, data: Partial<{
    nombre: string | null;
    precioCompra: number;
    valorSaldo: number;
    mesesVigencia: number;
    activa: boolean;
    orden: number;
    imagenUrl: string | null;
  }>) =>
    api.patch<GiftcardDenominacion>(`/api/admin/giftcard-denominaciones/${id}`, data).then((r) => r.data),
};

export interface GiftcardsAdminFiltros {
  estado?: EstadoGiftcard;
  codigo?: string;
  destinatarioEmail?: string;
  limit?: number;
  offset?: number;
}

export const GiftcardsAdminAPI = {
  list: (params: GiftcardsAdminFiltros = {}) =>
    api.get<GiftcardAdminListado>('/api/admin/giftcards', { params }).then((r) => r.data),
  detail: (id: number) =>
    api.get<GiftcardAdmin>(`/api/admin/giftcards/${id}`).then((r) => r.data),
  update: (id: number, data: Partial<{
    destinatarioNombre: string;
    destinatarioEmail: string;
    mensaje: string | null;
    fechaVencimiento: string;
  }>) =>
    api.patch<GiftcardAdmin>(`/api/admin/giftcards/${id}`, data).then((r) => r.data),
  cancelar: (id: number) =>
    api.post<GiftcardAdmin>(`/api/admin/giftcards/${id}/cancelar`).then((r) => r.data),
  activar: (id: number) =>
    api.post<GiftcardAdmin>(`/api/admin/giftcards/${id}/activar`).then((r) => r.data),
  descargarPdf: async (id: number, codigo: string) => {
    const res = await api.get(`/api/admin/giftcards/${id}/pdf`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data as Blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `giftcard-${codigo}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};

export const VentasAPI = {
  resumen: (filtros: VentasFiltros) =>
    api.get<ResumenVentas>('/api/ventas/resumen', { params: filtros }).then((r) => r.data),
  listado: (filtros: VentasFiltros & { page?: number; pageSize?: number }) =>
    api.get<ListadoVentas>('/api/ventas', { params: filtros }).then((r) => r.data),
  porProducto: (filtros: { desde?: string; hasta?: string }) =>
    api.get<VentasPorProducto>('/api/ventas/por-producto', { params: filtros }).then((r) => r.data),
  porHorario: (filtros: VentasFiltros) =>
    api.get<VentasPorHorario>('/api/ventas/por-horario', { params: filtros }).then((r) => r.data),
};

export const OrdenesAPI = {
  detail: (id: number) =>
    api.get<OrdenDetalle>(`/api/ordenes/${id}`).then((r) => r.data),
};

export const ClientesAdminAPI = {
  list: (params: { search?: string; limit?: number; offset?: number } = {}) =>
    api.get<ClientesAdminListado>('/api/admin/clientes', { params }).then((r) => r.data),
  detail: (id: number) =>
    api.get<ClienteAdminDetalle>(`/api/admin/clientes/${id}`).then((r) => r.data),
  regenerarCodigo: (id: number) =>
    api
      .post<{ id: number; codigoSocio: string }>(`/api/admin/clientes/${id}/regenerar-codigo`)
      .then((r) => r.data),
  backfillFidelizacion: (id: number) =>
    api
      .post<{ creadas: number }>(`/api/admin/clientes/${id}/backfill-fidelizacion`)
      .then((r) => r.data),
};

export const RecompensasAPI = {
  list: () =>
    api.get<Recompensa[]>('/api/admin/recompensas').then((r) => r.data),
  create: (data: {
    nroCompra: number;
    descuentoPct: number;
    descripcion?: string | null;
    activa?: boolean;
  }) => api.post<Recompensa>('/api/admin/recompensas', data).then((r) => r.data),
  update: (id: number, data: Partial<{
    nroCompra: number;
    descuentoPct: number;
    descripcion: string | null;
    activa: boolean;
  }>) =>
    api.patch<Recompensa>(`/api/admin/recompensas/${id}`, data).then((r) => r.data),
};
