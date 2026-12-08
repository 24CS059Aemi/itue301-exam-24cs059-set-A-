import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  return (
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-mark">S</span> swiftparcel</Link>
      <nav aria-label="Main navigation">
        {customer && role === 'customer' && (
          <>
            <NavLink to="/book">Book a parcel</NavLink>
            <NavLink to="/my-parcels">My parcels</NavLink>
          </>
        )}
        {role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
      </nav>
      {customer && (
        <div className="account">
          <span>{customer.name}</span>
          <button className="text-button" onClick={logout}>Sign out</button>
        </div>
      )}
    </header>
  );
}
