import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DISPATCH_STAGES = [
  { stage: 'booked', note: 'Parcel booked by customer and awaiting pickup scan' },
  { stage: 'in-transit', note: 'Dispatched from origin hub toward destination city' },
  { stage: 'out-for-delivery', note: 'Assigned to local courier for final drop-off' },
  { stage: 'delivered', note: 'Handed over to recipient and closed' },
];

const AgentPanel = () => {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="form-stack" style={{ gap: '1.25rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="eyebrow">Delivery Operations</span>
          <h1>Agent Dispatch Panel</h1>
          <p className="muted" style={{ margin: '0.2rem 0 0', fontSize: '0.9rem' }}>
            Forward-only parcel status updates and regional hub operations control.
          </p>
        </div>
      </div>

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>Parcel Status Update Queue</h2>
        <p className="muted" style={{ fontSize: '0.88rem' }}>
          Placeholder for live delivery status updates (forward-only pipeline enforced via{' '}
          <span className="mono">PATCH /api/v1/parcels/:id/status</span>).
        </p>

        <div className="grid-cards" style={{ marginTop: '1rem' }}>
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
    </div>
  );
};

export default AgentPanel;
