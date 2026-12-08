import { useState } from 'react';

const PREVIEW_HUBS = [
  { _id: 'hub-1', name: 'Ahmedabad Central Hub', city: 'Ahmedabad', isOperational: true },
  { _id: 'hub-2', name: 'Surat Express Hub', city: 'Surat', isOperational: true },
  { _id: 'hub-3', name: 'Rajkot Regional Hub', city: 'Rajkot', isOperational: true },
];

const BookParcelPage = () => {
  const [originHubId, setOriginHubId] = useState(PREVIEW_HUBS[0]._id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [error, setError] = useState('');

  // Derived directly during render (not stored in separate state)
  const parsedWeight = parseFloat(weightKg);
  const validWeight = Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0;
  const baseFare = 50 + 20 * validWeight;
  const estimatedCharge =
    validWeight > 0
      ? Math.round(serviceType === 'express' ? baseFare * 1.5 : baseFare)
      : 0;

  const selectedHub = PREVIEW_HUBS.find((h) => h._id === originHubId);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!destinationCity.trim() || validWeight < 0.1 || validWeight > 30) {
      setError('Enter a destination city and weight between 0.1 and 30 kg.');
      return;
    }
    setBookedTrackingId(`SP${Date.now()}`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Book a Parcel</h1>
          <p className="muted" style={{ margin: '0.2rem 0 0', fontSize: '0.9rem' }}>
            Configure shipment details and verify the live airbill fare before dispatch.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card">
          <form className="form-stack" onSubmit={handleSubmit}>
            {error && <div className="alert-error">{error}</div>}
            {bookedTrackingId && (
              <div className="alert-success">
                Parcel booked! Tracking ID: <span className="mono">{bookedTrackingId}</span>
              </div>
            )}

            <div className="field">
              <label htmlFor="originHub">Origin Hub</label>
              <select
                id="originHub"
                className="select"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
              >
                {PREVIEW_HUBS.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} ({hub.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="destinationCity">Destination City</label>
              <input
                id="destinationCity"
                className="input"
                type="text"
                placeholder="e.g. Mumbai"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input
                id="weightKg"
                className="input"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="serviceType">Service Type</label>
              <select
                id="serviceType"
                className="select"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard (Base Rate)</option>
                <option value="express">Express (1.5x Priority)</option>
              </select>
            </div>

            <div className="estimate-banner">
              <span>Estimated charge: ₹{estimatedCharge}</span>
              <span className="mono" style={{ fontSize: '0.78rem' }}>
                {serviceType.toUpperCase()}
              </span>
            </div>

            <button type="submit" className="btn btn-primary">
              Confirm &amp; Book Parcel
            </button>
          </form>
        </section>

        {/* Live Airway Waybill Preview */}
        <aside className="card">
          <div className="parcel-top" style={{ marginBottom: '0.85rem' }}>
            <span className="eyebrow">Live Waybill Preview</span>
            {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          </div>

          <div className="waybill-box mono">
            <div className="waybill-row">
              <span className="muted">ORIGIN HUB</span>
              <strong>{selectedHub ? selectedHub.city : '—'}</strong>
            </div>
            <div className="waybill-row">
              <span className="muted">DESTINATION</span>
              <strong>{destinationCity.trim() || 'Pending...'}</strong>
            </div>
            <div className="waybill-row">
              <span className="muted">WEIGHT</span>
              <strong>{validWeight} kg</strong>
            </div>
            <div className="waybill-row">
              <span className="muted">BASE + WEIGHT</span>
              <span>₹50 + ₹{Math.round(20 * validWeight)}</span>
            </div>
            <div className="waybill-row">
              <span className="muted">MULTIPLIER</span>
              <span>{serviceType === 'express' ? '1.5x (Express)' : '1.0x (Standard)'}</span>
            </div>
            <div
              className="waybill-row"
              style={{ paddingTop: '0.55rem', borderTop: '1px solid var(--border)' }}
            >
              <strong>ESTIMATED TOTAL</strong>
              <strong style={{ fontSize: '1.05rem' }}>₹{estimatedCharge}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default BookParcelPage;
