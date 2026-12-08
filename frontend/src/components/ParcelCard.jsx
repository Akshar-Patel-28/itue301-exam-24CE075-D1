const STATUS_COLORS = {
  booked: { bg: '#dbeafe', color: '#1d4ed8', border: '#93c5fd' },
  'in-transit': { bg: '#ffedd5', color: '#c2410c', border: '#fdba74' },
  'out-for-delivery': { bg: '#f3e8ff', color: '#7e22ce', border: '#d8b4fe' },
  delivered: { bg: '#dcfce7', color: '#15803d', border: '#86efac' },
  cancelled: { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' },
};

const STEP_INDEX = {
  booked: 1,
  'in-transit': 2,
  'out-for-delivery': 3,
  delivered: 4,
  cancelled: 0,
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.cancelled;
  const activeStep = STEP_INDEX[status] || 0;

  return (
    <article className="card parcel-card">
      <div className="form-stack" style={{ gap: '0.65rem' }}>
        <div className="parcel-top">
          <span className="mono" style={{ fontWeight: 800, fontSize: '0.84rem' }}>
            {trackingId}
          </span>
          {serviceType === 'express' ? (
            <span className="express-tag">EXPRESS</span>
          ) : (
            <span className="muted" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
              {serviceType}
            </span>
          )}
        </div>

        <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>
          Destination: {destinationCity}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.85rem',
          }}
        >
          <span className="muted">
            Weight: <strong style={{ color: 'var(--text)' }}>{weightKg} kg</strong>
          </span>
          <span className="muted">
            Charge: <strong style={{ color: 'var(--text)' }}>₹{charge}</strong>
          </span>
        </div>

        <div className="progress-track" aria-label={`Delivery progress: ${status}`}>
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`progress-seg ${step <= activeStep ? 'done' : ''}`}
            />
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '0.75rem',
          borderTop: '1px solid var(--border)',
        }}
      >
        <span
          className="status-pill"
          style={{
            backgroundColor: badgeStyle.bg,
            color: badgeStyle.color,
            border: `1px solid ${badgeStyle.border}`,
          }}
        >
          {status}
        </span>

        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
};

export default ParcelCard;
