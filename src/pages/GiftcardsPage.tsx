import { useEffect, useState } from 'react';
import { GiftcardDenominacionesAPI, GiftcardsAdminAPI } from '../api/endpoints';
import type { GiftcardDenominacion, GiftcardAdmin, EstadoGiftcard } from '../api/types';

type Tab = 'denominaciones' | 'giftcards';

export function GiftcardsPage() {
  const [tab, setTab] = useState<Tab>('denominaciones');

  return (
    <div>
      <h2>Giftcards</h2>

      <div className="toolbar" style={{ gap: 0 }}>
        <button
          className={tab === 'denominaciones' ? '' : 'ghost'}
          onClick={() => setTab('denominaciones')}
        >
          Denominaciones
        </button>
        <button
          className={tab === 'giftcards' ? '' : 'ghost'}
          onClick={() => setTab('giftcards')}
          style={{ marginLeft: '0.5rem' }}
        >
          Giftcards emitidas
        </button>
      </div>

      {tab === 'denominaciones' ? <DenominacionesTab /> : <GiftcardsTab />}
    </div>
  );
}

// ═════════════════════════════════════════════════
// Tab: Denominaciones
// ═════════════════════════════════════════════════
function DenominacionesTab() {
  const [list, setList] = useState<GiftcardDenominacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<GiftcardDenominacion | null>(null);
  const [creating, setCreating] = useState(false);

  const reload = async () => {
    setLoading(true);
    try {
      setList(await GiftcardDenominacionesAPI.list());
      setError(null);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Error al cargar denominaciones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); }, []);

  return (
    <div>
      <div className="toolbar">
        <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
          {list.filter((d) => d.activa).length} activas · {list.length} total
        </span>
        <button onClick={() => setCreating(true)}>+ Nueva denominación</button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        {loading ? (
          <div>Cargando…</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Precio compra</th>
                <th>Valor saldo</th>
                <th>Vigencia</th>
                <th>Orden</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((d) => (
                <tr key={d.id}>
                  <td>{d.id}</td>
                  <td>{d.nombre ?? <em style={{ color: 'var(--muted)' }}>(sin nombre)</em>}</td>
                  <td>{fmtCLP(d.precioCompra)}</td>
                  <td>{fmtCLP(d.valorSaldo)}</td>
                  <td>{d.mesesVigencia} meses</td>
                  <td>{d.orden}</td>
                  <td>
                    <span className={`badge ${d.activa ? 'success' : 'muted'}`}>
                      {d.activa ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button className="ghost" onClick={() => setEditing(d)}>Editar</button>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                    Sin denominaciones. Crea la primera.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {(creating || editing) && (
        <DenominacionForm
          denominacion={editing ?? undefined}
          onClose={() => { setCreating(false); setEditing(null); }}
          onSaved={() => { setCreating(false); setEditing(null); reload(); }}
        />
      )}
    </div>
  );
}

function DenominacionForm({
  denominacion,
  onClose,
  onSaved,
}: {
  denominacion?: GiftcardDenominacion;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [nombre, setNombre] = useState(denominacion?.nombre ?? '');
  const [precioCompra, setPrecioCompra] = useState<number>(denominacion?.precioCompra ?? 0);
  const [valorSaldo, setValorSaldo] = useState<number>(denominacion?.valorSaldo ?? 0);
  const [mesesVigencia, setMesesVigencia] = useState<number>(denominacion?.mesesVigencia ?? 12);
  const [orden, setOrden] = useState<number>(denominacion?.orden ?? 0);
  const [activa, setActiva] = useState<boolean>(denominacion?.activa ?? true);
  const [imagenUrl, setImagenUrl] = useState<string>(denominacion?.imagenUrl ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        nombre: nombre.trim() || null,
        precioCompra,
        valorSaldo,
        mesesVigencia,
        orden,
        activa,
        imagenUrl: imagenUrl.trim() || null,
      };
      if (denominacion) {
        await GiftcardDenominacionesAPI.update(denominacion.id, payload);
      } else {
        await GiftcardDenominacionesAPI.create(payload);
      }
      onSaved();
    } catch (e: any) {
      setError(e.response?.data?.message?.toString() ?? 'Error al guardar');
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{denominacion ? `Editar denominación #${denominacion.id}` : 'Nueva denominación'}</h3>
        <div className="form-grid">
          <div className="full">
            <label>Nombre (opcional, ej: "$5.000")</label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="$5.000"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label>Precio de compra (CLP)</label>
            <input
              type="number"
              value={precioCompra}
              onChange={(e) => setPrecioCompra(parseInt(e.target.value || '0', 10))}
              style={{ width: '100%' }}
              min={0}
            />
          </div>
          <div>
            <label>Valor del saldo (CLP)</label>
            <input
              type="number"
              value={valorSaldo}
              onChange={(e) => setValorSaldo(parseInt(e.target.value || '0', 10))}
              style={{ width: '100%' }}
              min={0}
            />
          </div>
          <div>
            <label>Meses de vigencia</label>
            <input
              type="number"
              value={mesesVigencia}
              onChange={(e) => setMesesVigencia(parseInt(e.target.value || '0', 10))}
              style={{ width: '100%' }}
              min={1}
            />
          </div>
          <div>
            <label>Orden de visualización</label>
            <input
              type="number"
              value={orden}
              onChange={(e) => setOrden(parseInt(e.target.value || '0', 10))}
              style={{ width: '100%' }}
            />
          </div>
          <div className="full">
            <label>Imagen (URL, opcional)</label>
            <input
              value={imagenUrl}
              onChange={(e) => setImagenUrl(e.target.value)}
              placeholder="https://…"
              style={{ width: '100%' }}
            />
          </div>
          <div className="full">
            <label>Estado</label>
            <select
              value={activa ? '1' : '0'}
              onChange={(e) => setActiva(e.target.value === '1')}
              style={{ width: '100%' }}
            >
              <option value="1">Activa</option>
              <option value="0">Inactiva</option>
            </select>
          </div>
        </div>
        {valorSaldo > 0 && precioCompra > 0 && valorSaldo >= precioCompra && (
          <p style={{ color: 'var(--muted)', fontSize: '0.8rem', margin: '0.5rem 0 0' }}>
            Descuento al comprar: {fmtCLP(valorSaldo - precioCompra)} ({Math.round((1 - precioCompra / valorSaldo) * 100)}%)
          </p>
        )}
        {error && <div className="error">{error}</div>}
        <div className="actions">
          <button className="ghost" onClick={onClose}>Cancelar</button>
          <button
            onClick={submit}
            disabled={saving || precioCompra <= 0 || valorSaldo <= 0 || valorSaldo < precioCompra}
          >
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════
// Tab: Giftcards emitidas
// ═════════════════════════════════════════════════
const ESTADOS: EstadoGiftcard[] = ['PENDIENTE_PAGO', 'ACTIVA', 'USADA', 'VENCIDA', 'CANCELADA'];

function GiftcardsTab() {
  const [filtroEstado, setFiltroEstado] = useState<EstadoGiftcard | ''>('');
  const [filtroCodigo, setFiltroCodigo] = useState('');
  const [filtroEmail, setFiltroEmail] = useState('');
  const [items, setItems] = useState<GiftcardAdmin[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<GiftcardAdmin | null>(null);

  const reload = async () => {
    setLoading(true);
    try {
      const res = await GiftcardsAdminAPI.list({
        estado: filtroEstado || undefined,
        codigo: filtroCodigo.trim() || undefined,
        destinatarioEmail: filtroEmail.trim() || undefined,
      });
      setItems(res.items);
      setTotal(res.total);
      setError(null);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Error al cargar giftcards');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); }, []);

  const cancelar = async (gc: GiftcardAdmin) => {
    if (!confirm(`¿Cancelar giftcard ${gc.codigo}?`)) return;
    try {
      await GiftcardsAdminAPI.cancelar(gc.id);
      reload();
    } catch (e: any) {
      alert(e.response?.data?.message ?? 'Error al cancelar');
    }
  };

  const activar = async (gc: GiftcardAdmin) => {
    if (!confirm(`¿Activar manualmente ${gc.codigo} sin cobro? Se enviará al destinatario.`)) return;
    try {
      await GiftcardsAdminAPI.activar(gc.id);
      reload();
    } catch (e: any) {
      alert(e.response?.data?.message ?? 'Error al activar');
    }
  };

  const descargar = async (gc: GiftcardAdmin) => {
    try {
      await GiftcardsAdminAPI.descargarPdf(gc.id, gc.codigo);
    } catch (e: any) {
      alert(e.response?.data?.message ?? 'Error al descargar PDF');
    }
  };

  return (
    <div>
      <div className="toolbar" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value as EstadoGiftcard | '')}
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => <option key={e} value={e}>{labelEstado(e)}</option>)}
        </select>
        <input
          placeholder="Código (DOXA-…)"
          value={filtroCodigo}
          onChange={(e) => setFiltroCodigo(e.target.value)}
          style={{ minWidth: 180 }}
        />
        <input
          placeholder="Email destinatario"
          value={filtroEmail}
          onChange={(e) => setFiltroEmail(e.target.value)}
          style={{ minWidth: 220 }}
        />
        <button onClick={reload}>Filtrar</button>
        <span style={{ marginLeft: 'auto', color: 'var(--muted)', fontSize: '0.85rem' }}>
          {total} resultados
        </span>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        {loading ? (
          <div>Cargando…</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Denom.</th>
                <th>Destinatario</th>
                <th>Comprador</th>
                <th>Estado</th>
                <th>Original</th>
                <th>Saldo</th>
                <th>Vence</th>
                <th>Comprada</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((gc) => {
                const badgeCls = badgeForEstado(gc.estado);
                return (
                  <tr key={gc.id}>
                    <td><code style={{ fontSize: '0.8rem' }}>{gc.codigo}</code></td>
                    <td>{gc.denominacion.nombre ?? fmtCLP(gc.denominacion.valorSaldo)}</td>
                    <td>
                      <div>{gc.destinatarioNombre}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{gc.destinatarioEmail}</div>
                    </td>
                    <td>
                      <div>{gc.comprador.nombre}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{gc.comprador.email}</div>
                    </td>
                    <td>
                      <span className={`badge ${badgeCls}`}>{labelEstado(gc.estado)}</span>
                    </td>
                    <td style={{ color: 'var(--muted)' }}>{fmtCLP(gc.saldoInicial)}</td>
                    <td>{fmtCLP(gc.saldoActual)}</td>
                    <td>{fmtDate(gc.fechaVencimiento)}</td>
                    <td>{fmtDate(gc.createdAt)}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button className="ghost" onClick={() => setEditing(gc)}>Editar</button>
                      <button
                        className="ghost"
                        style={{ marginLeft: '0.25rem' }}
                        onClick={() => descargar(gc)}
                        title="Descargar PDF con QR"
                      >
                        PDF
                      </button>
                      {gc.estado === 'PENDIENTE_PAGO' && (
                        <button
                          className="ghost"
                          style={{ marginLeft: '0.25rem' }}
                          onClick={() => activar(gc)}
                        >
                          Activar
                        </button>
                      )}
                      {gc.estado !== 'USADA' && gc.estado !== 'CANCELADA' && (
                        <button
                          className="ghost"
                          style={{ color: 'var(--danger, #c0392b)', marginLeft: '0.25rem' }}
                          onClick={() => cancelar(gc)}
                        >
                          Cancelar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                    Sin resultados con esos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <GiftcardForm
          giftcard={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload(); }}
        />
      )}
    </div>
  );
}

function GiftcardForm({
  giftcard,
  onClose,
  onSaved,
}: {
  giftcard: GiftcardAdmin;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [destinatarioNombre, setDestinatarioNombre] = useState(giftcard.destinatarioNombre);
  const [destinatarioEmail, setDestinatarioEmail] = useState(giftcard.destinatarioEmail);
  const [mensaje, setMensaje] = useState(giftcard.mensaje ?? '');
  const [fechaVencimiento, setFechaVencimiento] = useState(
    giftcard.fechaVencimiento ? giftcard.fechaVencimiento.slice(0, 10) : '',
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      await GiftcardsAdminAPI.update(giftcard.id, {
        destinatarioNombre: destinatarioNombre.trim(),
        destinatarioEmail: destinatarioEmail.trim().toLowerCase(),
        mensaje: mensaje.trim() || null,
        ...(fechaVencimiento ? { fechaVencimiento: new Date(fechaVencimiento).toISOString() } : {}),
      });
      onSaved();
    } catch (e: any) {
      setError(e.response?.data?.message?.toString() ?? 'Error al guardar');
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Editar giftcard</h3>
        <p style={{ margin: '0 0 0.75rem', color: 'var(--muted)', fontSize: '0.85rem' }}>
          <code>{giftcard.codigo}</code> · {labelEstado(giftcard.estado)} · saldo {fmtCLP(giftcard.saldoActual)}
        </p>
        <div className="form-grid">
          <div className="full">
            <label>Nombre destinatario</label>
            <input
              value={destinatarioNombre}
              onChange={(e) => setDestinatarioNombre(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
          <div className="full">
            <label>Email destinatario</label>
            <input
              type="email"
              value={destinatarioEmail}
              onChange={(e) => setDestinatarioEmail(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
          <div className="full">
            <label>Mensaje</label>
            <textarea
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              rows={3}
              maxLength={500}
              style={{ width: '100%' }}
            />
          </div>
          <div className="full">
            <label>Fecha de vencimiento</label>
            <input
              type="date"
              value={fechaVencimiento}
              onChange={(e) => setFechaVencimiento(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="actions">
          <button className="ghost" onClick={onClose}>Cancelar</button>
          <button
            onClick={submit}
            disabled={saving || !destinatarioNombre.trim() || !destinatarioEmail.trim()}
          >
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════
// Helpers
// ═════════════════════════════════════════════════
function fmtCLP(n: number | null | undefined): string {
  if (n == null) return '—';
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n);
}

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
}

function labelEstado(e: EstadoGiftcard): string {
  switch (e) {
    case 'PENDIENTE_PAGO': return 'Pendiente pago';
    case 'ACTIVA':         return 'Activa';
    case 'USADA':          return 'Usada';
    case 'VENCIDA':        return 'Vencida';
    case 'CANCELADA':      return 'Cancelada';
  }
}

function badgeForEstado(e: EstadoGiftcard): string {
  switch (e) {
    case 'ACTIVA':         return 'success';
    case 'PENDIENTE_PAGO': return 'warn';
    case 'USADA':          return 'muted';
    case 'VENCIDA':        return 'danger';
    case 'CANCELADA':      return 'danger';
  }
}
