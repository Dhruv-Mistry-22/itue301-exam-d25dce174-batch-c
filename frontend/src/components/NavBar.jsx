import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function NavBar() {
  const { customer, role, logout } = useAuth();

  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <span className="brand-mark">S</span>
        <span>SwiftParcel</span>
      </Link>
      <nav aria-label="Main navigation">
        {customer ? (
          <>
            <Link to="/book">Book a parcel</Link>
            <Link to="/my-parcels">My parcels</Link>
            {role === 'agent' && <Link to="/agent">Agent tools</Link>}
            <button className="text-button" onClick={logout}>Sign out</button>
          </>
        ) : (
          <Link to="/">Sign in</Link>
        )}
      </nav>
    </header>
  );
}

export default NavBar;
