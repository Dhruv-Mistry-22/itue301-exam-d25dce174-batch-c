const statusLabels = {
  booked: 'Booked',
  'in-transit': 'In transit',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-heading">
        <div>
          <p className="card-kicker">TRACKING ID</p>
          <h2>{trackingId}</h2>
        </div>
        <span className={`status-badge status-${status}`}>{statusLabels[status] || status}</span>
      </div>
      <div className="parcel-details">
        <div><span>Destination</span><strong>{destinationCity}</strong></div>
        <div><span>Weight</span><strong>{weightKg} kg</strong></div>
        <div>
          <span>Service</span>
          <strong>
            {serviceType === 'express' && <em className="express-tag">EXPRESS</em>}
            {serviceType === 'express' ? ' Express' : 'Standard'}
          </strong>
        </div>
        <div><span>Charge</span><strong>₹{charge}</strong></div>
      </div>
      {status === 'booked' && (
        <button className="button button-outline cancel-button" onClick={() => onCancel(trackingId)}>
          Cancel parcel
        </button>
      )}
    </article>
  );
}

export default ParcelCard;
