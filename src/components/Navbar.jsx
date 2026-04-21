import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const logout = () => { localStorage.clear(); navigate('/login'); };

  return (
    <nav style={{ background: '#1e293b', padding: '14px 32px', display: 'flex', alignItems: 'center', gap: 32 }}>
      <span style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>JobTracker AI</span>
      {[['/', 'Board'], ['/match', 'JD Matcher'], ['/upload', 'Resume'], ['/analytics', 'Analytics']].map(([to, label]) => (
        <Link key={to} to={to} style={{ color: '#94a3b8', textDecoration: 'none', fontSize: 14 }}>{label}</Link>
      ))}
      <button onClick={logout} style={{ marginLeft: 'auto', background: 'none', border: '1px solid #475569', color: '#94a3b8', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>Logout</button>
    </nav>
  );
}