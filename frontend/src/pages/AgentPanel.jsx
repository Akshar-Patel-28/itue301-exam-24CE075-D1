import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

const DISPATCH_STAGES = [
  { stage: 'booked', note: 'Parcel booked by customer and awaiting pickup scan' },
  { stage: 'in-transit', note: 'Dispatched from origin hub toward destination city' },
  { stage: 'out-for-delivery', note: 'Assigned to local courier for final drop-off' },
  { stage: 'delivered', note: 'Handed over to recipient and closed' },
];

const AgentPanel = () => {
  const { role, token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [parcelId, setParcelId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (role !== 'agent') return;
    apiRequest('/hubs')
      .then((res) => {
        if (res.ok) setHubs(res.data.hubs || []);
      })
      .catch(() => {});
  }, [role]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleToggleHub = async (hubId) => {
    setError('');
    setMessage('');
    const res = await apiRequest(`/hubs/${hubId}`, { method: 'PATCH', token });
    if (!res.ok) {
      setError(res.data.message || 'Could not update hub');
      return;
    }
    setHubs((prev) => prev.map((h) => (h._id === hubId ? res.data.hub : h)));
    setMessage(`Updated ${res.data.hub.name} operational status.`);
  };

  const handleAdvanceParcel = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!parcelId.trim()) return;
    const res = await apiRequest(`/parcels/${parcelId.trim()}/status`, {
      method: 'PATCH',
      token,
    });
    if (!res.ok) {
      setError(res.data.message || 'Failed to advance parcel status');
      return;
    }
    setMessage(
      `Parcel ${res.data.parcel.trackingId} moved to '${res.data.parcel.status}'.`
    );
    setParcelId('');
  };

  return (
    <div className="form-stack" style={{ gap: '1.25rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="eyebrow">Delivery Operations</span>
          <h1>Agent Dispatch Panel</h1>
          <p className="muted" style={{ margin: '0.2rem 0 0', fontSize: '0.9rem' }}>
            Forward-only parcel status updates and regional hub status controls.
          </p>
        </div>
      </div>

      {message && <div className="alert-success">{message}</div>}
      {error && <div className="alert-error">{error}</div>}

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>Parcel Status Updates</h2>
        <p className="muted" style={{ fontSize: '0.88rem' }}>
          Enter a Parcel ID to advance it to the next stage in the delivery pipeline.
        </p>

        <form
          onSubmit={handleAdvanceParcel}
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1rem' }}
        >
          <input
            className="input"
            style={{ flex: '1 1 240px' }}
            placeholder="Paste Parcel _id to advance status"
            value={parcelId}
            onChange={(e) => setParcelId(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Move to Next Status
          </button>
        </form>

        <div className="grid-cards">
          {DISPATCH_STAGES.map((item, idx) => (
            <div
              key={item.stage}
              style={{
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '0.85rem',
                background: 'var(--surface-muted)',
              }}
            >
              <div className="mono" style={{ fontSize: '0.78rem', fontWeight: 800 }}>
                STEP {idx + 1} · {item.stage.toUpperCase()}
              </div>
              <p className="muted" style={{ fontSize: '0.82rem', margin: '0.35rem 0 0' }}>
                {item.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>Regional Hub Status</h2>
        <div className="grid-cards">
          {hubs.map((hub) => (
            <div
              key={hub._id}
              style={{
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '0.85rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{hub.name}</div>
                <div className="muted" style={{ fontSize: '0.78rem' }}>
                  {hub.city} · {hub.pincode}
                </div>
              </div>
              <button
                type="button"
                className={`btn ${hub.isOperational ? 'btn-accent' : 'btn-outline'}`}
                onClick={() => handleToggleHub(hub._id)}
              >
                {hub.isOperational ? 'Operational' : 'Closed'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AgentPanel;
