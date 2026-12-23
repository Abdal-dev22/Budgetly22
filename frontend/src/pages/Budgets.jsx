import { useEffect, useState } from 'react';
import { api, money, thisMonth } from '../api.js';

export default function Budgets() {
  const [month, setMonth] = useState(thisMonth());
  const [list, setList] = useState([]); const [cats, setCats] = useState([]);
  const [categoryId, setCategoryId] = useState(''); const [limit, setLimit] = useState(''); const [err, setErr] = useState('');
  const load = () => api.get(`/budgets?month=${month}`).then(setList);
  useEffect(() => { api.get('/categories').then((c) => setCats(c.filter((x) => x.type === 'expense'))); }, []);
  useEffect(() => { load(); }, [month]);

  const save = async (e) => {
    e.preventDefault(); setErr('');
    try { await api.put('/budgets', { categoryId: categoryId || cats[0]?._id, month, limit }); setLimit(''); load(); }
    catch (x) { setErr(x.message); }
  };
  const del = async (b) => { if (confirm(`Remove budget for ${b.category.name}?`)) { await api.del(`/budgets/${b.id}`); load(); } };

  return (
    <>
      <div className="head">
        <div><h1>Budget Planning</h1><div className="muted">Set monthly limits per expense category</div></div>
        <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
      </div>
      <div className="card" style={{ marginBottom: 18 }}>
        <h2>Set / update budget</h2>
        <form className="row" onSubmit={save}>
          <select value={categoryId || cats[0]?._id || ''} onChange={(e) => setCategoryId(e.target.value)}>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
          <input type="number" step="0.01" min="0.01" placeholder="Monthly limit" value={limit} onChange={(e) => setLimit(e.target.value)} required />
          <button className="btn">Save budget</button>
        </form>
        {err && <div className="error">{err}</div>}
      </div>
      <div className="grid g3">
        {list.map((b) => (
          <div key={b.id} className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}><strong>{b.category.name}</strong>
              <span className={b.status === 'over' ? 'neg' : b.status === 'warning' ? 'warn' : 'pos'}>{b.status === 'over' ? 'OVER BUDGET' : b.status === 'warning' ? '80%+ USED' : 'ON TRACK'}</span></div>
            <div className={`bar ${b.status}`}><div style={{ width: Math.min(100, b.percent) + '%' }} /></div>
            <div className="muted" style={{ fontSize: 13 }}>{money(b.spent)} of {money(b.limit)} ({b.percent}%)</div>
            <button className="btn ghost sm" style={{ marginTop: 12 }} onClick={() => del(b)}>Remove</button>
          </div>
        ))}
        {list.length === 0 && <div className="muted">No budgets set for this month.</div>}
      </div>
    </>
  );
}
