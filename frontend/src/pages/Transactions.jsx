import { useEffect, useState } from 'react';
import { api, money } from '../api.js';

const today = () => new Date().toISOString().slice(0, 10);
const blank = { type: 'expense', amount: '', categoryId: '', date: today(), note: '' };

export default function Transactions() {
  const [cats, setCats] = useState([]); const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ q: '', type: '', categoryId: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(blank); const [editId, setEditId] = useState(null); const [err, setErr] = useState('');

  const load = () => {
    const p = new URLSearchParams({ page, limit: 10, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) });
    api.get('/transactions?' + p).then(setData);
  };
  useEffect(() => { api.get('/categories').then(setCats); }, []);
  useEffect(load, [page, filters]);

  const formCats = cats.filter((c) => c.type === form.type);
  const save = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const body = { ...form, categoryId: form.categoryId || formCats[0]?._id };
      editId ? await api.put(`/transactions/${editId}`, body) : await api.post('/transactions', body);
      setForm(blank); setEditId(null); load();
    } catch (x) { setErr(x.message); }
  };
  const edit = (t) => { setEditId(t.id); setForm({ type: t.type, amount: t.amount, categoryId: t.category.id, date: t.date, note: t.note }); window.scrollTo(0, 0); };
  const del = async (t) => { if (confirm('Delete this transaction?')) { await api.del(`/transactions/${t.id}`); load(); } };
  const setFilter = (k) => (e) => { setPage(1); setFilters({ ...filters, [k]: e.target.value }); };

  return (
    <>
      <div className="head"><div><h1>Transaction Ledger</h1><div className="muted">{data.total} records</div></div></div>
      <div className="card" style={{ marginBottom: 18 }}>
        <h2>{editId ? 'Edit transaction' : 'Add transaction'}</h2>
        <form className="row" onSubmit={save}>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, categoryId: '' })}><option value="expense">Expense</option><option value="income">Income</option></select>
          <input type="number" step="0.01" min="0.01" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <select value={form.categoryId || formCats[0]?._id || ''} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>{formCats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
          <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          <input placeholder="Note (optional)" maxLength={200} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          <button className="btn">{editId ? 'Update' : 'Add'}</button>
          {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setForm(blank); }}>Cancel</button>}
        </form>
        {err && <div className="error">{err}</div>}
      </div>
      <div className="card">
        <div className="row" style={{ marginBottom: 14 }}>
          <input placeholder="Search notes…" value={filters.q} onChange={setFilter('q')} />
          <select value={filters.type} onChange={setFilter('type')}><option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option></select>
          <select value={filters.categoryId} onChange={setFilter('categoryId')}><option value="">All categories</option>{cats.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.type})</option>)}</select>
          <input type="date" value={filters.from} onChange={setFilter('from')} /><input type="date" value={filters.to} onChange={setFilter('to')} />
        </div>
        <table>
          <thead><tr><th>Date</th><th>Note</th><th>Category</th><th style={{ textAlign: 'right' }}>Amount</th><th></th></tr></thead>
          <tbody>
            {data.items.map((t) => (
              <tr key={t.id}><td>{t.date}</td><td>{t.note || '—'}</td><td><span className="tag">{t.category.name}</span></td>
                <td style={{ textAlign: 'right' }} className={t.type === 'income' ? 'pos' : 'neg'}>{t.type === 'income' ? '+' : '-'}{money(t.amount)}</td>
                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}><button className="btn ghost sm" onClick={() => edit(t)}>Edit</button> <button className="btn danger sm" onClick={() => del(t)}>Delete</button></td></tr>
            ))}
            {data.items.length === 0 && <tr><td colSpan="5" className="muted">No transactions found.</td></tr>}
          </tbody>
        </table>
        <div className="row" style={{ marginTop: 14, justifyContent: 'flex-end' }}>
          <button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
          <span className="muted">Page {data.page} / {data.pages}</span>
          <button className="btn ghost sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </div>
    </>
  );
}
