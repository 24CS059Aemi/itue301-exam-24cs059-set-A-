import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const weight = Number(form.weightKg);
  const estimate = Number.isFinite(weight) && weight > 0
    ? Math.round((50 + 20 * weight) * (form.serviceType === 'express' ? 1.5 : 1))
    : 0;

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/v1/hubs`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load hubs');
        if (active) setHubs(data.hubs.filter((hub) => hub.isOperational));
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoadingHubs(false); });
    return () => { active = false; };
  }, []);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setTrackingId('');
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (response.status === 401) {
        logout();
        return;
      }
      if (!response.ok) throw new Error(data.message || data.errors?.join(', ') || 'Unable to book parcel');
      setTrackingId(data.parcel.trackingId);
      setForm({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="content-page narrow-page">
      <div className="page-heading">
        <div><span className="section-kicker">SEND SOMETHING</span><h1>Book a parcel</h1><p>Tell us where it’s going. We’ll take it from here.</p></div>
        <div className="heading-icon">↗</div>
      </div>
      <form className="panel form-stack booking-form" onSubmit={submit}>
        {error && <div className="notice error-notice">{error}</div>}
        {trackingId && <div className="notice success-notice">Booked! Your tracking ID is <strong>{trackingId}</strong></div>}
        <label>Origin hub
          <select name="originHubId" value={form.originHubId} onChange={update} required disabled={loadingHubs}>
            <option value="">{loadingHubs ? 'Loading hubs…' : 'Choose an operational hub'}</option>
            {hubs.map((hub) => <option value={hub._id} key={hub._id}>{hub.name} · {hub.city}</option>)}
          </select>
        </label>
        <label>Destination city<input name="destinationCity" value={form.destinationCity} onChange={update} placeholder="e.g. Rajkot" required maxLength="100" /></label>
        <div className="form-row">
          <label>Weight <span className="optional">(kg)</span><input name="weightKg" type="number" value={form.weightKg} onChange={update} min="0.1" max="30" step="0.1" placeholder="0.0" required /></label>
          <label>Service type<select name="serviceType" value={form.serviceType} onChange={update}><option value="standard">Standard</option><option value="express">Express</option></select></label>
        </div>
        <div className="estimate-row"><span>Estimated charge</span><strong>₹{estimate}</strong></div>
        <p className="hint">Final charge is calculated securely when your parcel is booked.</p>
        <button className="primary-button full-button" disabled={submitting || loadingHubs || hubs.length === 0}>{submitting ? 'Booking…' : 'Confirm booking'} <span aria-hidden="true">→</span></button>
      </form>
    </section>
  );
}
