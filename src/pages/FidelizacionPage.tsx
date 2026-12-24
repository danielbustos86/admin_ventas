import { useEffect, useState } from 'react';
import { RecompensasAPI } from '../api/endpoints';
import type { Recompensa } from '../api/types';

export function FidelizacionPage() {
  const [list, setList] = useState<Recompensa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Recompensa | null>(null);
  const [creating, setCreating] = useState(false);

  const reload = async () => {
    setLoading(true);
    try {
      setList(await RecompensasAPI.list());
      setError(null);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Error al cargar recompensas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); }, []);

  return (
    <div>
      <h2>Fidelización</h2>

      <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: '0 0 1rem' }}>
        Configura qué descuento recibe un cliente al llegar a cierta cantidad de compras.
        Las reglas se aplican a futuras compras del cliente socio.
      </p>

      <div className="toolbar">
        <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
          {list.filter((r) => r.activa).length} activas · {list.length} total
        </span>
        <button onClick={() => setCreating(true)}>+ Nueva recompensa</button>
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
                <th>Nº de compra</th>
                <th>Descuento</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td><strong>#{r.nroCompra}</strong></td>
                  <td>{r.descuentoPct}%</td>
                  <td>{r.descripcion ?? <em style={{ color: 'var(--muted)' }}>—</em>}</td>
                  <td>
                    <span className={`badge ${r.activa ? 'success' : 'muted'}`}>
                      {r.activa ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="ghost" onClick={() => setEditing(r)}>Editar</button>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                    Sin recompensas configuradas. Crea la primera.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {(creating || editing) && (
        <RecompensaForm
          recompensa={editing ?? undefined}
          onClose={() => { setCreating(false); setEditing(null); }}
          onSaved={() => { setCreating(false); setEditing(null); reload(); }}
        />
      )}
    </div>
  );
}

function RecompensaForm({
  recompensa,
  onClose,
  onSaved,
}: {
  recompensa?: Recompensa;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [nroCompra, setNroCompra] = useState<number>(recompensa?.nroCompra ?? 5);
  const [descuentoPct, setDescuentoPct] = useState<number>(recompensa?.descuentoPct ?? 10);
  const [descripcion, setDescripcion] = useState(recompensa?.descripcion ?? '');
  const [activa, setActiva] = useState<boolean>(recompensa?.activa ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        nroCompra,
        descuentoPct,
        descripcion: descripcion.trim() || null,
        activa,
      };
      if (recompensa) {
        await RecompensasAPI.update(recompensa.id, payload);
      } else {
        await RecompensasAPI.create(payload);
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
        <h3>{recompensa ? `Editar recompensa #${recompensa.id}` : 'Nueva recompensa'}</h3>
        <div className="form-grid">
          <div>
            <label>Nº de compra que gatilla</label>
            <input
              type="number"
              value={nroCompra}
              onChange={(e) => setNroCompra(parseInt(e.target.value || '0', 10))}
              style={{ width: '100%' }}
              min={1}
            />
          </div>
          <div>
            <label>Descuento (%)</label>
            <input
              type="number"
              value={descuentoPct}
              onChange={(e) => setDescuentoPct(parseInt(e.target.value || '0', 10))}
              style={{ width: '100%' }}
              min={1}
              max={100}
            />
          </div>
          <div className="full">
            <label>Descripción (opcional)</label>
            <input
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej: Recompensa de bronce"
              maxLength={120}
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
        {error && <div className="error">{error}</div>}
        <div className="actions">
          <button className="ghost" onClick={onClose}>Cancelar</button>
          <button
            onClick={submit}
            disabled={saving || nroCompra <= 0 || descuentoPct <= 0 || descuentoPct > 100}
          >
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
}
