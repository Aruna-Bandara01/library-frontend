import Link from 'next/link';
import { useAuth } from '../context/auth';
import { useContext } from 'react';
import { NotificationContext } from '../pages/_app';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const notification = useContext(NotificationContext);

  return (
    <div className="navbar">
      <div className="container navbar-content">
        <div>
          <Link href="/" style={{ color: 'white', textDecoration: 'none', fontSize: '20px' }}>
            Library System
          </Link>
        </div>

        {notification && (
            <div style={{ backgroundColor: 'yellow', color: 'black', padding: '5px 10px', borderRadius: '5px', marginLeft: '20px' }}>
                🔔 {notification}
            </div>
        )}
        
        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/books">Books</Link>

          {isAuthenticated ? (
            <>
              <Link href="/my-books">My Books</Link>
              <span style={{ marginLeft: '20px' }}>
                Welcome, {user?.username}
              </span>
              <button
                onClick={logout}
                className="btn btn-danger"
                style={{ marginLeft: '20px' }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
