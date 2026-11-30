import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Login, Register, Browse, Orders, FarmerDashboard, AdminPanel, Trends } from './pages';

function Protected({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <nav>
        <b>🌾 FarmDirect</b>
        {user && <>
          <Link to="/">Browse</Link>
          <Link to="/trends">Trends</Link>
          {user.role !== 'admin' && <Link to="/orders">Orders</Link>}
          {user.role === 'farmer' && <Link to="/my-produce">My Produce</Link>}
          {user.role === 'admin' && <Link to="/admin">Admin</Link>}
          <span className="right">{user.name} ({user.role}) <button onClick={logout}>Logout</button></span></>}
      </nav>
      <div className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Protected><Browse /></Protected>} />
          <Route path="/trends" element={<Protected><Trends /></Protected>} />
          <Route path="/orders" element={<Protected roles={['buyer', 'farmer']}><Orders /></Protected>} />
          <Route path="/my-produce" element={<Protected roles={['farmer']}><FarmerDashboard /></Protected>} />
          <Route path="/admin" element={<Protected roles={['admin']}><AdminPanel /></Protected>} />
        </Routes>
      </div>
    </>
  );
}
