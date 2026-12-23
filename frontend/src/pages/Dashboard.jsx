import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api, money, thisMonth } from '../api.js';

const COLORS = ['#3ddc97', '#4d7cff', '#ffb547', '#ff5d6c', '#a78bfa', '#22d3ee', '#f472b6', '#94a3b8'];

export default function Dashboard() {
  const [month, setMonth] = useState(thisMonth());
  const [s, setS] = useState(null); const [trend, setTrend] = useState([]); const [recent, setRecent] = useState([]);
  useEffect(() => {
    api.get(`/reports/summary?month=${month}`).then(setS);
    api.get(`/reports/trend?month=${month}`).then(setTrend);
    api.get('/transactions?limit=5').then((r) => setRecent(r.items));
  }, [month]);
  if (!s) return <div className="muted">Loading…</div>;
  const alerts = s.budgets.filter((b) => b.status !== 'ok');
  return (
    <>
      <div className="head">
        <div><h1>Executive Dashboard</h1><div className="muted">Monthly summary of your income and spending</div></div>
        <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
      </div>
      {alerts.map((b) => (
        <div key={b.id} className={`alert ${b.status}`}>
          {b.status === 'over' ? '⚠ Over budget' : 'Warning: 80% used'} — {b.category.name}: {money(b.spent)} of {money(b.limit)}
        </div>
      ))}
      <div className="grid g3">
        <div className="card stat"><div className="label">Income</div><div className="val pos">{money(s.income)}</div></div>
        <div className="card stat"><div className="label">Expenses</div><div className="val neg">{money(s.expense)}</div></div>
        <div className="card stat"><div className="label">Balance</div><div className={`val ${s.balance < 0 ? 'neg' : ''}`}>{money(s.balance)}</div></div>
      </div>
      <div className="grid g2" style={{ marginTop: 18 }}>
        <div className="card">
          <h2>Cashflow — last 6 months</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={trend}>
              <CartesianGrid stroke="#243052" vertical={false} /><XAxis dataKey="month" stroke="#8b97b8" fontSize={12} /><YAxis stroke="#8b97b8" fontSize={12} />
              <Tooltip contentStyle={{ background: '#18223d', border: '1px solid #243052' }} formatter={(v) => money(v)} /><Legend />
              <Bar dataKey="income" fill="#3ddc97" radius={[4, 4, 0, 0]} /><Bar dataKey="expense" fill="#ff5d6c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h2>Spending by category</h2>
          {s.byCategory.length === 0 ? <div className="muted">No expenses this month.</div> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={s.byCategory} dataKey="amount" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={2}>
                  {s.byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#18223d', border: '1px solid #243052' }} formatter={(v) => money(v)} /><Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
      <div className="card" style={{ marginTop: 18 }}>
        <h2>Recent transactions</h2>
        {recent.length === 0 ? <div className="muted">No transactions yet. Add one from the Transaction Ledger.</div> : (
          <table><tbody>{recent.map((t) => (
            <tr key={t.id}><td>{t.date}</td><td>{t.note || '—'}</td><td><span className="tag">{t.category.name}</span></td>
              <td style={{ textAlign: 'right' }} className={t.type === 'income' ? 'pos' : 'neg'}>{t.type === 'income' ? '+' : '-'}{money(t.amount)}</td></tr>
          ))}</tbody></table>
        )}
      </div>
    </>
  );
}
