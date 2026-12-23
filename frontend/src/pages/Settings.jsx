import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Settings() {
  const { user, logout } = useAuth();
  const [cats, setCats] = useState([]); const [name, setName] = useState(''); const [type, setType] = useState('expense'); const [err, setErr] = useState('');
  const load = () => api.get('/categories').then(setCats);
  useEffect(() => { load(); }, []);

  const add = async (e) => { e.preventDefault(); setErr(''); try { await api.post('/categories', { name, type }); setName(''); load(); } catch (x) { setErr(x.message); } };
  const del = async (c) => { if (!confirm(`Delete category "${c.name}"? Its budgets will be removed.`)) return; try { await api.del(`/categories/${c._id}`); load(); } catch (x) { setErr(x.message); } };
  const exportCsv = async () => {
    const blob = await api.blob('/export/csv');
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'budgetly-transactions.csv'; a.click();
  };
  const deleteAccount = async () => {
    if (confirm('This permanently deletes your account and ALL data. Continue?') && confirm('Really delete? This cannot be undone.')) { await api.del('/auth/account'); logout(); }
  };

  return (
    <>
      <div className="head"><div><h1>Settings</h1><div className="muted">{user.email}</div></div></div>
      <div className="grid g2">
        <div className="card">
          <h2>Categories</h2>
          <form className="row" onSubmit={add}>
            <input placeholder="New category" value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} />
            <select value={type} onChange={(e) => setType(e.target.value)}><option value="expense">Expense</option><option value="income">Income</option></select>
            <button className="btn">Add</button>
          </form>
          {err && <div className="error">{err}</div>}
          <table style={{ marginTop: 12 }}><tbody>{cats.map((c) => (
            <tr key={c._id}><td>{c.name}</td><td><span className="tag">{c.type}</span></td><td style={{ textAlign: 'right' }}><button className="btn ghost sm" onClick={() => del(c)}>Delete</button></td></tr>
          ))}</tbody></table>
        </div>
        <div className="card">
          <h2>Data & account</h2>
          <p className="muted">Download all your transactions as a CSV file.</p>
          <button className="btn" onClick={exportCsv}>Export CSV</button>
          <hr style={{ borderColor: '#243052', margin: '22px 0' }} />
          <p className="muted">Permanently delete your account and all your data.</p>
          <button className="btn danger" onClick={deleteAccount}>Delete account</button>
        </div>
      </div>
    </>
  );
}
