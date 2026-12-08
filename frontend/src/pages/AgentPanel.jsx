import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/api/v1/hubs`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load hubs');
        setHubs(data.hubs);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  async function toggleHub(hub) {
    setError('');
    try {
      const response = await fetch(`${API_URL}/api/v1/hubs/${hub._id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.status === 401) {
        logout();
        return;
      }
      if (!response.ok) throw new Error(data.message || 'Unable to update hub');
      setHubs((current) => current.map((item) => item._id === hub._id ? data.hub : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <section className="content-page">
      <div className="page-heading">
        <div><span className="section-kicker">OPERATIONS</span><h1>Agent panel</h1><p>Manage hub availability and parcel updates.</p></div>
        <div className="heading-icon">⌁</div>
      </div>
      {error && <div className="notice error-notice">{error}</div>}
      <div className="agent-layout">
        <div className="panel">
          <div className="panel-heading"><div><span className="eyebrow">NETWORK</span><h2>Hub operations</h2></div><span className="count-chip">{hubs.length} hubs</span></div>
          {hubs.map((hub) => (
            <div className="hub-row" key={hub._id}>
              <div><strong>{hub.name}</strong><span>{hub.city} · {hub.pincode}</span></div>
              <button className={`operation-toggle ${hub.isOperational ? 'is-open' : ''}`} onClick={() => toggleHub(hub)}>
                {hub.isOperational ? 'Operational' : 'Offline'} <span aria-hidden="true">↻</span>
              </button>
            </div>
          ))}
          {!hubs.length && <p className="muted">Loading hubs…</p>}
        </div>
        <div className="panel update-placeholder"><span className="placeholder-icon">↗</span><span className="eyebrow">COMING UP</span><h2>Parcel status updates</h2><p>Parcel progression endpoints are ready. Select a parcel from the operations queue to advance its status.</p></div>
      </div>
    </section>
  );
}
