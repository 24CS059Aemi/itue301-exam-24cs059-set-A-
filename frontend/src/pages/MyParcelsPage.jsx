import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const FILTERS = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let active = true;
    async function loadParcels() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load your parcels');
        if (active) setParcels(data.parcels);
      } catch {
        if (active) setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadParcels();
    return () => { active = false; };
  }, [token, logout, navigate]);

  const visibleParcels = useMemo(
    () => parcels.filter((parcel) => filter === 'all' || parcel.status === filter),
    [parcels, filter]
  );

  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;
    setError('');
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to cancel parcel');
      setParcels((current) => current.map((item) => item._id === data.parcel._id ? data.parcel : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <section className="content-page">
      <div className="page-heading">
        <div><span className="section-kicker">YOUR SHIPMENTS</span><h1>My parcels</h1><p>Every delivery, all in one place.</p></div>
        <label className="filter-label">Status
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            {FILTERS.map((status) => <option value={status} key={status}>{status === 'all' ? 'All statuses' : status}</option>)}
          </select>
        </label>
      </div>
      {error && <div className="notice error-notice">{error}</div>}
      {loading ? <div className="loading-panel">Loading your parcels…</div>
        : visibleParcels.length
          ? <div className="parcel-grid">{visibleParcels.map((parcel) => (
            <ParcelCard key={parcel._id} {...parcel} onCancel={cancelParcel} />
          ))}</div>
          : <div className="empty-state"><span className="empty-icon">◫</span><h2>{filter === 'all' ? 'No parcels just yet' : 'No parcels with this status'}</h2><p>{filter === 'all' ? 'Your next delivery starts here.' : 'Try another status filter.'}</p>{filter === 'all' && <a className="primary-button link-button" href="/book">Book your first parcel →</a>}</div>}
    </section>
  );
}
