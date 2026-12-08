import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function MyParcelsPage() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionParcelId, setActionParcelId] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');
  const filteredParcels = statusFilter === 'all'
    ? parcels
    : parcels.filter((parcel) => parcel.status === statusFilter);

  useEffect(() => {
    let active = true;

    async function loadParcels() {
      setLoading(true);
      setError('');
      try {
        const customerParcels = await apiRequest('/api/v1/parcels/my', { token });
        if (active) {
          setParcels(customerParcels);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadParcels();
    return () => {
      active = false;
    };
  }, [token, reloadKey]);

  async function cancelParcel(parcelId) {
    if (!window.confirm('Cancel this parcel?')) {
      return;
    }

    setActionParcelId(parcelId);
    setError('');
    try {
      await apiRequest(`/api/v1/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        token
      });
      setParcels((current) => current.map((parcel) => (
        parcel._id === parcelId ? { ...parcel, status: 'cancelled' } : parcel
      )));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setActionParcelId('');
    }
  }

  return (
    <main className="page">
      <div className="page-heading">
        <div><p className="eyebrow">YOUR SHIPMENTS</p><h1>My parcels</h1></div>
        <button className="button button-outline" onClick={() => setReloadKey((key) => key + 1)} disabled={loading}>
          Refresh
        </button>
      </div>
      {error && <p className="error-message page-message" role="alert">{error}</p>}
      {loading ? (
        <section className="panel empty-state"><p className="muted">Loading your parcels...</p></section>
      ) : parcels.length === 0 ? (
        <section className="panel empty-state">
          <span className="empty-icon">↗</span>
          <h2>No parcels yet</h2>
          <p className="muted">Book a parcel to start tracking its journey.</p>
          <Link className="button button-primary" to="/book">Book a parcel</Link>
        </section>
      ) : (
        <>
          <div className="parcel-filter">
            <label htmlFor="parcel-status">Filter by status</label>
            <select
              id="parcel-status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All parcels</option>
              <option value="booked">Booked</option>
              <option value="in-transit">In transit</option>
              <option value="out-for-delivery">Out for delivery</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          {filteredParcels.length === 0 ? (
            <section className="panel empty-state"><p className="muted">No parcels match this status.</p></section>
          ) : (
            <section className="parcel-list" aria-label="Your parcels">
              {filteredParcels.map((parcel) => (
                <ParcelCard
                  key={parcel._id}
                  id={parcel._id}
                  trackingId={parcel.trackingId}
                  destinationCity={parcel.destinationCity}
                  weightKg={parcel.weightKg}
                  serviceType={parcel.serviceType}
                  status={parcel.status}
                  charge={parcel.charge}
                  originHub={parcel.originHubId}
                  onCancel={cancelParcel}
                  actionBusy={actionParcelId === parcel._id}
                />
              ))}
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default MyParcelsPage;
