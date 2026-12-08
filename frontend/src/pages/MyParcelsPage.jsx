import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

const MyParcelsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    const fetchParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await apiRequest('/parcels/my', { token });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error(res.data.message || 'Failed to load parcels');
        }

        if (!ignore) {
          setParcels(res.data.parcels || []);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchParcels();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  // Client-side filter derived at render time without a new API request
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const handleCancel = async (trackingId) => {
    setActionError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await apiRequest(`/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      if (!res.ok) {
        setActionError(res.data.message || 'Unable to cancel parcel.');
        return;
      }

      const updatedParcel = res.data.parcel;
      setParcels((prev) =>
        prev.map((p) => (p._id === updatedParcel._id ? { ...p, ...updatedParcel } : p))
      );
    } catch {
      setActionError('Network error while cancelling parcel.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="muted" style={{ margin: '0.2rem 0 0', fontSize: '0.9rem' }}>
            Track active deliveries, filter by status, or cancel booked shipments.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label htmlFor="statusFilter" style={{ fontSize: '0.82rem', fontWeight: 700 }}>
            Status:
          </label>
          <select
            id="statusFilter"
            className="select"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && (
        <div className="alert-error" style={{ marginBottom: '1rem' }}>
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="card loading-box">Loading your parcels...</div>
      ) : error ? (
        <div className="alert-error">{error}</div>
      ) : filteredParcels.length === 0 ? (
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : 'No parcels match the selected status filter.'}
          </p>
        </div>
      ) : (
        <div className="grid-cards">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyParcelsPage;
