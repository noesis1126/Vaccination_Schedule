'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ageText, nice } from '../../lib/schedule';

const message = a => a.status === 'approved'
  ? `Your appointment for ${a.child} on ${nice(a.date)} at ${a.slot} is accepted. Please visit the clinic.`
  : `Sorry, we cannot take the appointment for ${a.child} on ${nice(a.date)} at ${a.slot}. Please choose another time. Thank you.`;

export default function Doctor() {
  const [list, setList] = useState(); // undefined = checking, null = not logged in
  const router = useRouter();
  const leaving = useRef(false);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState('');
  const [busy, setBusy] = useState(false);
  const seen = useRef(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/appointments').catch(() => null);
    if (leaving.current) return;
    if (!res) return setError('No connection.');
    if (res.status === 401) return setList(null);
    const data = await res.json();
    if (!res.ok) { setList(l => l ?? null); return setError(data.error); }
    const fresh = seen.current ? data.filter(a => a.status === 'new' && !seen.current.has(a._id)) : [];
    if (fresh.length) setAlert(`New appointment for ${fresh.map(a => a.child).join(', ')}`);
    seen.current = new Set(data.map(a => a._id));
    setError(''); setList(data);
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 8000); return () => clearInterval(t); }, [load]);

  const send = (url, method, body) => fetch(url, { method, headers:{'Content-Type':'application/json'}, body: body && JSON.stringify(body) });
  async function login(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await send('/api/login', 'POST', Object.fromEntries(new FormData(e.target)));
      if (!res.ok) setError((await res.json()).error);
      else await load();
    } catch { setError('No connection. Please try again.'); }
    setBusy(false);
  }
  async function change(url, method, body) {
    const res = await send(url, method, body);
    if (!res.ok) return setError((await res.json()).error);
    load();
  }

  async function logout() {
    leaving.current = true; // stop the auto refresh from redrawing the page
    await send('/api/login', 'DELETE').catch(() => {});
    router.replace('/');
  }

  if (list === undefined) return <p className="loading">{error || 'Loading…'}</p>;
  if (!list) return (
    <section className="sheet narrow"><h2>Doctor login</h2>
      <p className="hint">Demo: doctor@clinic.com / demo123</p>
      <form onSubmit={login}>
        <label>Email<input name="email" type="email" autoComplete="username" required/></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required/></label>
        <div className="actions"><button disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button></div>
      </form>
      {error && <p className="error">{error}</p>}
    </section>);

  return (<>
    <div className="title">
    <h1>Appointments</h1>
    <div className="actions">
      <button className="plain" onClick={() => { if (!confirm('Delete all bookings and load sample data?')) return; seen.current = null; change('/api/appointments', 'DELETE'); }}>Reset demo</button>
      <button onClick={logout}>Log out</button>
    </div>
    </div>
    {alert && <div className="alert" role="alert">{alert} <button className="plain" onClick={() => setAlert('')}>OK</button></div>}
    {error && <p className="error">{error}</p>}
    <div className="counts">
      {['new','approved','rejected'].map(s => <div className="sheet" key={s}><b className={s}>{list.filter(a => a.status === s).length}</b>{s}</div>)}
    </div>
    <div className="cards">
    {list.map(a => (
      <article className="sheet" key={a._id}>
        <div className="age"><h3>{a.child}, {ageText(a.dob)}</h3><span className={'stamp ' + a.status}>{a.status}</span></div>
        <p><b>{a.vaccine}</b> on {nice(a.date)} at {a.slot}</p>
        <p>Parent: {a.parent}, mobile {a.mobile}</p>
        {a.note && <p>Note: {a.note}</p>}
        {a.status === 'new' ? <div className="actions">
            <button onClick={() => change('/api/appointments', 'PATCH', { id:a._id, status:'approved' })}>Approve</button>
            <button className="plain" onClick={() => change('/api/appointments', 'PATCH', { id:a._id, status:'rejected' })}>Reject</button>
          </div>
          : <><p><i>{message(a)}</i></p><div className="actions">
            <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/91${a.mobile}?text=${encodeURIComponent(message(a))}`}>Send on WhatsApp</a>
          </div></>}
      </article>))}
    </div>
  </>);
}
