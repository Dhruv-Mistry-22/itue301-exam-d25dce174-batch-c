import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const numericWeight = Number(weightKg);
  const estimate = Number.isFinite(numericWeight) && numericWeight > 0
    ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  useEffect(() => {
    let active = true;

    async function loadHubs() {
      try {
        const availableHubs = await apiRequest('/api/v1/hubs');
        if (active) {
          setHubs(availableHubs.filter((hub) => hub.isOperational));
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
        }
      } finally {
        if (active) {
          setLoadingHubs(false);
        }
      }
    }

    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  async function submitBooking(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      const parcel = await apiRequest('/api/v1/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity,
          weightKg: numericWeight,
          serviceType
        }
      });
      setNotice(`Parcel booked. Your tracking ID is ${parcel.trackingId}.`);
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page">
      <div className="page-heading">
        <div><p className="eyebrow">NEW SHIPMENT</p><h1>Book a parcel</h1></div>
        <p className="muted">A few details and your parcel is on its way.</p>
      </div>
      <section className="panel booking-panel">
        <form className="stack-form" onSubmit={submitBooking}>
          <label>
            Origin hub
            <select
              value={originHubId}
              onChange={(event) => setOriginHubId(event.target.value)}
              required
              disabled={loadingHubs || hubs.length === 0}
            >
              <option value="">{loadingHubs ? 'Loading hubs...' : 'Choose an operational hub'}</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>{hub.name} — {hub.city}</option>
              ))}
            </select>
          </label>
          <label>
            Destination city
            <input
              value={destinationCity}
              onChange={(event) => setDestinationCity(event.target.value)}
              placeholder="e.g. Ahmedabad"
              required
              maxLength="100"
            />
          </label>
          <div className="form-row">
            <label>
              Parcel weight (kg)
              <input
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={weightKg}
                onChange={(event) => setWeightKg(event.target.value)}
                required
              />
            </label>
            <label>
              Service type
              <select value={serviceType} onChange={(event) => setServiceType(event.target.value)}>
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </label>
          </div>
          <div className="estimate">
            <span>Estimated charge</span>
            <strong>₹{estimate}</strong>
            <small>Standard is ₹50 + ₹20/kg; express is 1.5× the standard rate.</small>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          {notice && (
            <p className="success-message" role="status">
              {notice} <Link to="/my-parcels">View my parcels</Link>
            </p>
          )}
          {!loadingHubs && hubs.length === 0 && !error && (
            <p className="muted">There are no operational hubs available for booking.</p>
          )}
          <button
            type="submit"
            className="button button-primary"
            disabled={submitting || loadingHubs || hubs.length === 0}
          >
            {submitting ? 'Booking...' : 'Book parcel'}
          </button>
        </form>
      </section>
    </main>
  );
}

export default BookParcelPage;
