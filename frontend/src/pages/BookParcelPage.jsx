import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

const BookParcelPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    const loadHubs = async () => {
      setHubsLoading(true);
      try {
        const res = await apiRequest('/hubs');
        if (!ignore && res.ok && Array.isArray(res.data.hubs)) {
          setHubs(res.data.hubs);
          const firstOperational = res.data.hubs.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (res.data.hubs[0]) {
            setOriginHubId(res.data.hubs[0]._id);
          }
        }
      } catch {
        if (!ignore) {
          setError('Unable to load pickup hubs. Check backend connection.');
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    };

    loadHubs();
    return () => {
      ignore = true;
    };
  }, []);

  // Derived directly during render (not stored in separate state)
  const parsedWeight = parseFloat(weightKg);
  const validWeight = Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0;
  const baseFare = 50 + 20 * validWeight;
  const estimatedCharge =
    validWeight > 0
      ? Math.round(serviceType === 'express' ? baseFare * 1.5 : baseFare)
      : 0;

  const selectedHub = hubs.find((h) => h._id === originHubId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');

    if (!originHubId || !destinationCity.trim() || validWeight < 0.1 || validWeight > 30) {
      setError('Select an origin hub, enter a destination city, and keep weight between 0.1 and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(parsedWeight),
          serviceType,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      if (!res.ok) {
        setError(res.data.message || 'Could not book parcel.');
        return;
      }

      setBookedTrackingId(res.data.parcel?.trackingId || '');
      setDestinationCity('');
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
                Parcel booked! Tracking ID: <span className="mono">{bookedTrackingId}</span> ·{' '}
                <Link to="/my-parcels" style={{ color: 'inherit', fontWeight: 800 }}>
                  View My Parcels
                </Link>
              </div>
            )}

            <div className="field">
              <label htmlFor="originHub">Origin Hub</label>
              <select
                id="originHub"
                className="select"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading || hubs.length === 0}
              >
                {hubsLoading ? (
                  <option value="">Loading hubs...</option>
                ) : (
                  hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} ({hub.city})
                      {hub.isOperational ? '' : ' — Not Operational'}
                    </option>
                  ))
                )}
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

            <button type="submit" className="btn btn-primary" disabled={submitting || hubsLoading}>
              {submitting ? 'Booking Parcel...' : 'Confirm & Book Parcel'}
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
