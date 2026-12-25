import { useEffect, useState } from 'react';
import { ClientesAdminAPI } from '../api/endpoints';
import type { ClienteAdminRow, ClienteAdminDetalle } from '../api/types';

export function ClientesPage() {
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<ClienteAdminRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [verDetalle, setVerDetalle] = useState<number | null>(null);

  const reload = async () => {
    setLoading(true);
    try {
      const res = await ClientesAdminAPI.list({ search: search.trim() || undefined });
      setItems(res.items);
      setTotal(res.total);
      setError(null);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  return (
    <div>
      <h2>Clientes</h2>

      <div className="toolbar" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <input
          placeholder="Buscar por nombre, email o código socio"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') reload(); }}
          style={{ minWidth: 260, flex: 1 }}
        />
        <button onClick={reload}>Buscar</button>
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
                <th>Nombre</th>
                <th>Email</th>
                <th>Código socio</th>
                <th>Compras</th>
                <th>Última</th>
                <th>Recompensas</th>
                <th>Próxima</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.nombre}</strong></td>
                  <td>{c.email}</td>
                  <td>
                    {c.codigoSocio ? (
                      <code style={{ fontSize: '0.85rem' }}>{c.codigoSocio}</code>
                    ) : (
                      <em style={{ color: 'var(--muted)' }}>—</em>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>{c.nroCompras}</td>
                  <td>{c.ultimaCompraAt ? fmtDate(c.ultimaCompraAt) : <em style={{ color: 'var(--muted)' }}>—</em>}</td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {c.recompensasDisponibles > 0 && (
                      <span className="badge success" style={{ marginRight: 4 }}>
                        {c.recompensasDisponibles} disp.
                      </span>
                    )}
                    {c.recompensasCobradas > 0 && (
                      <span className="badge muted">{c.recompensasCobradas} usadas</span>
                    )}
                    {!c.recompensasDisponibles && !c.recompensasCobradas && (
                      <em style={{ color: 'var(--muted)' }}>—</em>
                    )}
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {c.proximaRecompensa ? (
                      <>
                        <strong>{c.proximaRecompensa.descuentoPct}%</strong> en #{c.proximaRecompensa.nroCompra}
                        <br />
                        <span style={{ color: 'var(--muted)' }}>
                          faltan {c.proximaRecompensa.faltan}
                        </span>
                      </>
                    ) : (
                      <em style={{ color: 'var(--muted)' }}>—</em>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="ghost" onClick={() => setVerDetalle(c.id)}>Ver</button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                    Sin resultados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {verDetalle && (
        <ClienteDetalle
          id={verDetalle}
          onClose={() => setVerDetalle(null)}
          onCodigoRegenerado={reload}
        />
      )}
    </div>
  );
}

function ClienteDetalle({
  id,
  onClose,
  onCodigoRegenerado,
}: {
  id: number;
  onClose: () => void;
  onCodigoRegenerado: () => void;
}) {
  const [data, setData] = useState<ClienteAdminDetalle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [regenerando, setRegenerando] = useState(false);

  const reload = async () => {
    try {
      setData(await ClientesAdminAPI.detail(id));
      setError(null);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Error');
    }
  };

  useEffect(() => { reload(); }, [id]);

  const regenerarCodigo = async () => {
    if (!confirm('¿Generar un nuevo código socio? El anterior dejará de funcionar.')) return;
    setRegenerando(true);
    try {
      await ClientesAdminAPI.regenerarCodigo(id);
      await reload();
      onCodigoRegenerado();
    } catch (e: any) {
      alert(e.response?.data?.message ?? 'Error al regenerar');
    } finally {
      setRegenerando(false);
    }
  };

  const backfill = async () => {
    if (!confirm('Revisar compras y crear recompensas faltantes que debieran estar DISPONIBLES.')) return;
    try {
      const { creadas } = await ClientesAdminAPI.backfillFidelizacion(id);
      alert(`Backfill OK: ${creadas} recompensa(s) creada(s).`);
      await reload();
      onCodigoRegenerado();
    } catch (e: any) {
      alert(e.response?.data?.message ?? 'Error en backfill');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 820 }}>
        {!data ? (
          <div>{error ?? 'Cargando…'}</div>
        ) : (
          <>
            <h3 style={{ marginBottom: '0.25rem' }}>{data.cliente.nombre}</h3>
            <p style={{ margin: '0 0 1rem', color: 'var(--muted)', fontSize: '0.85rem' }}>
              {data.cliente.email}
              {data.cliente.telefono ? ` · ${data.cliente.telefono}` : ''}
              {' · '}
              Cliente desde {fmtDate(data.cliente.createdAt)}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
              <Stat label="Compras pagadas" value={data.stats.nroCompras.toString()} />
              <Stat label="Total gastado" value={fmtCLP(data.stats.totalGastado)} />
              <Stat
                label="Código socio"
                value={data.cliente.codigoSocio ?? '—'}
                mono
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem' }}>
              <button className="ghost" onClick={regenerarCodigo} disabled={regenerando}>
                {regenerando ? 'Regenerando…' : 'Regenerar código'}
              </button>
              <button className="ghost" onClick={backfill}>
                Backfill recompensas
              </button>
              {data.proximaRecompensa && (
                <span style={{ marginLeft: 'auto', fontSize: '0.85rem' }}>
                  Próxima: <strong>{data.proximaRecompensa.descuentoPct}%</strong> en compra #{data.proximaRecompensa.nroCompra}
                  <span style={{ color: 'var(--muted)', marginLeft: 4 }}>
                    (faltan {data.proximaRecompensa.faltan})
                  </span>
                </span>
              )}
            </div>

            <Section title={`Recompensas disponibles (${data.disponibles.length})`}>
              {data.disponibles.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Ninguna pendiente de cobrar.</p>
              ) : (
                <ul className="simple-list">
                  {data.disponibles.map((r) => (
                    <li key={r.id}>
                      <strong>{r.descuentoPct}%</strong>
                      {' — '}{r.descripcion ?? `compra #${r.nroCompra}`}
                      {' · '}
                      <span style={{ color: 'var(--muted)' }}>
                        ganada el {fmtDate(r.fechaGanada)} (orden {r.ordenGeneradora})
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            <Section title={`Recompensas cobradas (${data.cobradas.length})`}>
              {data.cobradas.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Ninguna usada aún.</p>
              ) : (
                <ul className="simple-list">
                  {data.cobradas.map((r) => (
                    <li key={r.id}>
                      <strong>{r.descuentoPct}%</strong>
                      {' — '}{r.descripcion ?? `compra #${r.nroCompra}`}
                      {' · '}
                      <span style={{ color: 'var(--muted)' }}>
                        cobrada el {fmtDate(r.fechaCobrada)}
                        {r.ordenCobrada ? ` en orden ${r.ordenCobrada.numeroOrden}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            <Section title={`Últimas compras (${data.historial.length})`}>
              {data.historial.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Sin compras registradas con este cliente adjunto.</p>
              ) : (
                <table className="table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th>Orden</th>
                      <th>Fecha</th>
                      <th>Items</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.historial.map((o) => (
                      <tr key={o.id}>
                        <td><code style={{ fontSize: '0.8rem' }}>{o.numeroOrden}</code></td>
                        <td>{fmtDate(o.createdAt)}</td>
                        <td>
                          {o.items.map((it, i) => (
                            <span key={i} style={{ marginRight: 8 }}>
                              {it.cantidad}× {it.nombreSnapshot}
                            </span>
                          ))}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {o.descuentoPct > 0 && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)', marginRight: 4 }}>
                              −{o.descuentoPct}%
                            </span>
                          )}
                          <strong>{fmtCLP(o.total)}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Section>

            <div className="actions">
              <button onClick={onClose}>Cerrar</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div style={{
      padding: '0.6rem 0.8rem',
      background: 'var(--bg-subtle, rgba(0,0,0,0.03))',
      borderRadius: 8,
    }}>
      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </div>
      <div style={{
        fontSize: mono ? '1.1rem' : '1.2rem',
        fontWeight: 700,
        fontFamily: mono ? 'monospace' : undefined,
        marginTop: 2,
      }}>
        {value}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '1rem' }}>
      <h4 style={{ margin: '0 0 0.4rem', fontSize: '0.9rem' }}>{title}</h4>
      {children}
    </div>
  );
}

function fmtCLP(n: number | null | undefined): string {
  if (n == null) return '—';
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n);
}

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
}
