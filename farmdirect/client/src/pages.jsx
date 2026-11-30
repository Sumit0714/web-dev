import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { api } from './api';

export function Login() {
  const { login } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState('');
  const submit = async (e) => { e.preventDefault(); try { await login(f); nav('/'); } catch (x) { setErr(x.message); } };
  return (
    <form className="card" onSubmit={submit}>
      <h2>Login</h2>{err && <p className="err">{err}</p>}
      <input placeholder="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
      <input type="password" placeholder="Password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
      <button>Login</button><p>No account? <Link to="/register">Register</Link></p>
    </form>
  );
}

export function Register() {
  const { register } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'buyer', district: '' }); const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => { e.preventDefault(); try { await register(f); nav('/'); } catch (x) { setErr(x.message); } };
  return (
    <form className="card" onSubmit={submit}>
      <h2>Register</h2>{err && <p className="err">{err}</p>}
      <input placeholder="Name" value={f.name} onChange={set('name')} />
      <input placeholder="Email" value={f.email} onChange={set('email')} />
      <input type="password" placeholder="Password (min 6)" value={f.password} onChange={set('password')} />
      <input placeholder="District" value={f.district} onChange={set('district')} />
      <select value={f.role} onChange={set('role')}><option value="buyer">Buyer</option><option value="farmer">Farmer</option></select>
      <button>Register</button>
    </form>
  );
}

const tagClass = (t) => t.startsWith('Above') ? 'above' : t.startsWith('Below') ? 'below' : 'neutral';

export function Browse() {
  const { user } = useAuth();
  const [list, setList] = useState([]); const [filter, setFilter] = useState({ crop: '', district: '' });
  const [msg, setMsg] = useState(''); const [qty, setQty] = useState({});
  const load = () => api(`/produce?crop=${filter.crop}&district=${filter.district}`).then(setList).catch(e => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const order = async (p) => {
    try { await api('/orders', { method: 'POST', body: { produceId: p._id, quantity: Number(qty[p._id] || 1) } }); setMsg('Order placed!'); }
    catch (e) { setMsg(e.message); }
  };
  return (
    <div>
      <h2>Browse Produce</h2>
      <div className="row">
        <input placeholder="Crop (e.g. wheat)" value={filter.crop} onChange={e => setFilter({ ...filter, crop: e.target.value })} />
        <input placeholder="District" value={filter.district} onChange={e => setFilter({ ...filter, district: e.target.value })} />
        <button onClick={load}>Filter</button>
      </div>
      {msg && <p className="msg">{msg}</p>}
      <div className="grid">
        {list.map(p => (
          <div className="card" key={p._id}>
            <h3>{p.crop.toUpperCase()}</h3>
            <p>Farmer: {p.farmerName} | {p.district}</p>
            <p>Qty: {p.quantity} qtl | Price: ₹{p.price}/qtl</p>
            <p>Mandi: {p.mandiPrice ? '₹' + p.mandiPrice : 'N/A'}</p>
            <span className={'tag ' + tagClass(p.priceTag)}>{p.priceTag}</span>
            {user.role === 'buyer' && (<div className="row">
              <input type="number" min="1" max={p.quantity} defaultValue="1" onChange={e => setQty({ ...qty, [p._id]: e.target.value })} />
              <button onClick={() => order(p)}>Order</button></div>)}
          </div>))}
      </div>
    </div>
  );
}

export function Orders() {
  const { user } = useAuth(); const [orders, setOrders] = useState([]); const [msg, setMsg] = useState('');
  const load = () => api('/orders').then(setOrders).catch(e => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const act = async (id, status) => { try { await api(`/orders/${id}/status`, { method: 'PATCH', body: { status } }); load(); } catch (e) { setMsg(e.message); } };
  return (
    <div><h2>{user.role === 'farmer' ? 'Incoming Orders' : 'My Orders'}</h2>{msg && <p className="err">{msg}</p>}
      <table><thead><tr><th>Crop</th><th>Qty</th><th>Total</th><th>{user.role === 'farmer' ? 'Buyer' : 'Farmer'}</th><th>Status</th><th></th></tr></thead>
        <tbody>{orders.map(o => (
          <tr key={o._id}><td>{o.produce?.crop}</td><td>{o.quantity}</td><td>₹{o.totalPrice}</td>
            <td>{user.role === 'farmer' ? o.buyer?.name : o.farmer?.name}</td><td>{o.status}</td>
            <td>{user.role === 'farmer' && o.status === 'pending' && <>
              <button onClick={() => act(o._id, 'confirmed')}>Confirm</button>
              <button onClick={() => act(o._id, 'rejected')}>Reject</button></>}</td></tr>))}</tbody></table>
    </div>
  );
}

export function FarmerDashboard() {
  const [f, setF] = useState({ crop: '', quantity: '', price: '', district: '' });
  const [mine, setMine] = useState([]); const [msg, setMsg] = useState('');
  const load = () => api('/produce?mine=true').then(setMine);
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async (e) => { e.preventDefault(); try {
    await api('/produce', { method: 'POST', body: { ...f, quantity: Number(f.quantity), price: Number(f.price) } });
    setF({ crop: '', quantity: '', price: '', district: '' }); setMsg(''); load(); } catch (x) { setMsg(x.message); } };
  const del = async (id) => { await api('/produce/' + id, { method: 'DELETE' }); load(); };
  return (
    <div><h2>My Listings</h2>
      <form className="row" onSubmit={add}>
        <input placeholder="Crop" value={f.crop} onChange={set('crop')} />
        <input type="number" placeholder="Qty (qtl)" value={f.quantity} onChange={set('quantity')} />
        <input type="number" placeholder="Price/qtl" value={f.price} onChange={set('price')} />
        <input placeholder="District" value={f.district} onChange={set('district')} />
        <button>Add</button></form>
      {msg && <p className="err">{msg}</p>}
      <table><thead><tr><th>Crop</th><th>Qty</th><th>Price</th><th>District</th><th>Mandi tag</th><th></th></tr></thead>
        <tbody>{mine.map(p => (<tr key={p._id}><td>{p.crop}</td><td>{p.quantity}</td><td>₹{p.price}</td><td>{p.district}</td>
          <td><span className={'tag ' + tagClass(p.priceTag)}>{p.priceTag}</span></td>
          <td><button onClick={() => del(p._id)}>Delete</button></td></tr>))}</tbody></table>
    </div>
  );
}

export function AdminPanel() {
  const [f, setF] = useState({ crop: '', price: '', date: new Date().toISOString().slice(0, 10) });
  const [trend, setTrend] = useState([]); const [msg, setMsg] = useState('');
  const load = () => api('/mandi/trend').then(setTrend);
  useEffect(() => { load(); }, []);
  const add = async (e) => { e.preventDefault(); try {
    await api('/mandi', { method: 'POST', body: { ...f, price: Number(f.price) } }); setMsg('Price added'); load(); } catch (x) { setMsg(x.message); } };
  return (
    <div><h2>Admin: Daily Mandi Prices</h2>
      <form className="row" onSubmit={add}>
        <input placeholder="Crop" value={f.crop} onChange={e => setF({ ...f, crop: e.target.value })} />
        <input type="number" placeholder="Price/qtl" value={f.price} onChange={e => setF({ ...f, price: e.target.value })} />
        <input type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} />
        <button>Add</button></form>
      {msg && <p className="msg">{msg}</p>}
      <TrendTable trend={trend} />
    </div>
  );
}

export function TrendTable({ trend }) {
  return (<><h3>Price Trend per Crop</h3>
    <table><thead><tr><th>Crop</th><th>Latest</th><th>Avg</th><th>Min</th><th>Max</th><th>Change</th><th>Trend</th></tr></thead>
      <tbody>{trend.map(t => (<tr key={t._id}><td>{t._id}</td><td>₹{t.latest}</td><td>₹{t.avgPrice}</td>
        <td>₹{t.minPrice}</td><td>₹{t.maxPrice}</td><td>{t.change > 0 ? '+' : ''}{t.change}</td><td>{t.trend}</td></tr>))}</tbody></table></>);
}

export function Trends() {
  const [trend, setTrend] = useState([]);
  useEffect(() => { api('/mandi/trend').then(setTrend); }, []);
  return <div><h2>Mandi Price Trends</h2><TrendTable trend={trend} /></div>;
}
