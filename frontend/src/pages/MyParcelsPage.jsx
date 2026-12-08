import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

const INITIAL_PREVIEW_PARCELS = [
  {
    _id: 'preview-1',
    trackingId: 'SP179672010142',
    destinationCity: 'Mumbai',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    _id: 'preview-2',
    trackingId: 'SP179671880291',
    destinationCity: 'Pune',
    weightKg: 4,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 130,
  },
];

const MyParcelsPage = () => {
  const [parcels, setParcels] = useState(INITIAL_PREVIEW_PARCELS);
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((p) => (p.trackingId === trackingId ? { ...p, status: 'cancelled' } : p))
    );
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

      {filteredParcels.length === 0 ? (
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>
            No parcels match the selected filter.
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
