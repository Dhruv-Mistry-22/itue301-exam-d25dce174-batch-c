const statusLabels = {
  booked: 'Booked',
  'in-transit': 'In transit',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};

const nextStatuses = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered'
};

function ParcelCard({
  id,
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  originHub,
  customerName,
  onCancel,
  onAdvance,
  actionBusy = false
}) {
  const hubLabel = originHub && typeof originHub === 'object'
    ? `${originHub.name} — ${originHub.city}`
    : originHub;
  const nextStatus = nextStatuses[status];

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
        {hubLabel && <div><span>Origin hub</span><strong>{hubLabel}</strong></div>}
        {customerName && <div><span>Customer</span><strong>{customerName}</strong></div>}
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
      <div className="parcel-actions">
        {status === 'booked' && onCancel && (
          <button
            className="button button-outline cancel-button"
            onClick={() => onCancel(id)}
            disabled={actionBusy}
          >
            {actionBusy ? 'Cancelling...' : 'Cancel parcel'}
          </button>
        )}
        {nextStatus && onAdvance && (
          <button
            className="button button-primary cancel-button"
            onClick={() => onAdvance(id, nextStatus)}
            disabled={actionBusy}
          >
            {actionBusy ? 'Updating...' : `Mark ${statusLabels[nextStatus].toLowerCase()}`}
          </button>
        )}
      </div>
    </article>
  );
}

export default ParcelCard;
