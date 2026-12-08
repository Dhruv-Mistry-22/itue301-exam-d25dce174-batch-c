import { useState } from 'react';

function BookParcelPage() {
  const [originHub, setOriginHub] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const numericWeight = Number(weightKg);
  const estimate = serviceType === 'express'
    ? Math.round((50 + 20 * numericWeight) * 1.5)
    : Math.round(50 + 20 * numericWeight);

  return (
    <main className="page">
      <div className="page-heading">
        <div><p className="eyebrow">NEW SHIPMENT</p><h1>Book a parcel</h1></div>
        <p className="muted">A few details and your parcel is on its way.</p>
      </div>
      <section className="panel booking-panel">
        <form className="stack-form">
          <label>Origin hub ID<input value={originHub} onChange={(event) => setOriginHub(event.target.value)} placeholder="Select an origin hub" required /></label>
          <label>Destination city<input value={destinationCity} onChange={(event) => setDestinationCity(event.target.value)} placeholder="e.g. Ahmedabad" required /></label>
          <div className="form-row">
            <label>Parcel weight (kg)<input type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(event) => setWeightKg(event.target.value)} required /></label>
            <label>Service type<select value={serviceType} onChange={(event) => setServiceType(event.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label>
          </div>
          <div className="estimate"><span>Estimated charge</span><strong>₹{Number.isFinite(estimate) ? estimate : 50}</strong><small>Final charge is confirmed when you book.</small></div>
          <button type="button" className="button button-primary" disabled>Booking API integration coming next</button>
        </form>
      </section>
    </main>
  );
}

export default BookParcelPage;
