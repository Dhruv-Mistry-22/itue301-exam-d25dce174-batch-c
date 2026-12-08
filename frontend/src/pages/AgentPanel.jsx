import { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function AgentPanel() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionParcelId, setActionParcelId] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadParcels() {
      setLoading(true);
      setError('');
      try {
        const allParcels = await apiRequest('/api/v1/parcels/agent', { token });
        if (active) {
          setParcels(allParcels);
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

  async function advanceParcel(parcelId, status) {
    setActionParcelId(parcelId);
    setError('');
    try {
      const updatedParcel = await apiRequest(`/api/v1/parcels/${parcelId}/status`, {
        method: 'PATCH',
        token,
        body: { status }
      });
      setParcels((current) => current.map((parcel) => (
        parcel._id === parcelId ? { ...parcel, status: updatedParcel.status } : parcel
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
        <div><p className="eyebrow">OPERATIONS</p><h1>Agent panel</h1></div>
        <button className="button button-outline" onClick={() => setReloadKey((key) => key + 1)} disabled={loading}>
          Refresh
        </button>
      </div>
      {error && <p className="error-message page-message" role="alert">{error}</p>}
      {loading ? (
        <section className="panel empty-state"><p className="muted">Loading parcels...</p></section>
      ) : parcels.length === 0 ? (
        <section className="panel empty-state">
          <span className="empty-icon">✓</span>
          <h2>No parcels to process</h2>
          <p className="muted">New customer bookings will appear here.</p>
        </section>
      ) : (
        <section className="parcel-list" aria-label="Parcels to process">
          {parcels.map((parcel) => (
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
              customerName={parcel.customerId?.name}
              onAdvance={advanceParcel}
              actionBusy={actionParcelId === parcel._id}
            />
          ))}
        </section>
      )}
    </main>
  );
}

export default AgentPanel;
