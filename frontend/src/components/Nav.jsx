import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, admin, logout } = useAuth();

  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/users">User Form (/users)</Link>
      <Link to="/admin">Admin (/admin)</Link>

      <div style={{ marginLeft: 'auto' }} className="row">
        {isAuthenticated ? (
          <>
            <span>Admin: {admin?.name}</span>
            <button type="button" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/admin/login">Login</Link>
            <Link to="/admin/register">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
