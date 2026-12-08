const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  originHubId,
  onCancel
}) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <span className="eyebrow">TRACKING ID</span>
          <strong className="tracking-id">{trackingId}</strong>
        </div>
        <span className={`status-pill status-${STATUS_COLORS[status] || 'grey'}`}>{status}</span>
      </div>
      <div className="parcel-details">
        <div><span>Destination</span><strong>{destinationCity}</strong></div>
        <div><span>Weight</span><strong>{weightKg} kg</strong></div>
        <div><span>Service</span><strong>{serviceType}{serviceType === 'express' && <em className="express-tag">EXPRESS</em>}</strong></div>
        <div><span>Charge</span><strong>₹{charge}</strong></div>
        <div><span>Origin hub</span><strong>{originHubId?.name || '—'}{originHubId?.city ? `, ${originHubId.city}` : ''}</strong></div>
      </div>
      {status === 'booked' && <button className="cancel-button" onClick={() => onCancel?.(trackingId)}>Cancel</button>}
    </article>
  );
}
