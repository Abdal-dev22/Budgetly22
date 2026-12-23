import { Component } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Transactions from './pages/Transactions.jsx';
import Budgets from './pages/Budgets.jsx';
import Settings from './pages/Settings.jsx';

// Kisi page mein render error aaye to navbar chalta rahe
class PageErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="card" role="alert">
        <h2>Ye page load nahi ho saka</h2>
        <p className="muted">Page reload karein ya upar se koi doosra page kholein.</p>
        <button className="btn" onClick={() => window.location.reload()}>Reload</button>
      </div>
    );
  }
}

function Shell({ children }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">◆ Budgetly</div>
        <nav>
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/transactions">Transaction Ledger</NavLink>
          <NavLink to="/budgets">Budget Planning</NavLink>
          <NavLink to="/settings">Settings</NavLink>
        </nav>
        <div className="user">
          <span>{user.displayName}</span>
          <button className="btn ghost" onClick={logout}>Log out</button>
        </div>
      </header>
      <main>
        <PageErrorBoundary key={pathname}>{children}</PageErrorBoundary>
      </main>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center muted">Loading…</div>;
  if (!user) return <Routes><Route path="*" element={<Auth />} /></Routes>;
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Shell>
  );
}