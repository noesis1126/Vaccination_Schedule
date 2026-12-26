'use client';
import { useEffect, useRef, useState } from 'react';
import { CalendarIcon, HeartIcon, ShieldIcon } from './icons';
import { buildSchedule, nice, todayISO } from '../lib/schedule';

const key = c => `ticks:${c.name.trim().toLowerCase()}:${c.dob}`;
const SLOTS = ['10:00 AM','11:00 AM','12:00 PM','5:00 PM','6:00 PM','7:00 PM'];

export default function Home() {
  const [step, setStep] = useState('home');
  const [child, setChild] = useState({ name:'', dob:'', gender:'Girl' });
  const [done, setDone] = useState([]);
  const [booking, setBooking] = useState(null); // age group being booked
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dialog = useRef(null);
  const thanks = useRef(null);
  useEffect(() => { if (booking) dialog.current?.showModal(); }, [booking]);
  useEffect(() => { if (sent) thanks.current?.showModal(); }, [sent]);

  function show(e) {
    e.preventDefault();
    try { setDone(JSON.parse(localStorage.getItem(key(child))) || []); } catch { setDone([]); }
    setStep('timeline');
  }
  function tick(name) {
    const next = done.includes(name) ? done.filter(n => n !== name) : [...done, name];
    setDone(next);
    try { localStorage.setItem(key(child), JSON.stringify(next)); } catch {}
  }
  // One booking covers every vaccine of the age group that is not done yet
  const open = g => { setError(''); setBooking({ age: g.age, names: g.vaccines.filter(v => v.status !== 'Done').map(v => v.name) }); };

  async function book(e) {
    e.preventDefault();
    setBusy(true); setError('');
    const data = { ...Object.fromEntries(new FormData(e.target)), child: child.name, dob: child.dob, gender: child.gender, vaccine: booking.names.join(', ') };
    try {
      const res = await fetch('/api/appointments', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) });
      if (!res.ok) throw new Error((await res.json()).error);
      await emailDoctor(data);
      // Back to the first page with a confirmation message
      setBooking(null);
      setStep('home');
      setChild({ name:'', dob:'', gender:'Girl' });
      setSent(true);
      window.scrollTo(0, 0);
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  if (step === 'home') return (<>
    <section className="hero">
      <div className="intro">
        <span className="badge"><CalendarIcon /> Healthy Today. Healthier Tomorrow.</span>
        <h1>Every vaccine, <br />on the <em>right date</em></h1>
        <p>Enter your child’s birth date to see what is due, tick what is done and request a visit.</p>
        <form className="quick" onSubmit={e => { e.preventDefault(); setStep('form'); }}>
          <label><CalendarIcon /><span>Child’s birth date</span>
            <input type="date" max={todayISO()} suppressHydrationWarning value={child.dob} onChange={e => setChild({ ...child, dob:e.target.value })}/></label>
          <button className="cta">Check Vaccine Schedule <span aria-hidden="true">→</span></button>
        </form>
      </div>
      <img className="art" src="/hero-mobile.jpg" alt="Doctor giving a vaccine to a smiling child" />
    </section>
    <ul className="features">
      <li><span><CalendarIcon /></span><div><b>Stay on Schedule</b>Never miss a vaccine</div></li>
      <li><span><ShieldIcon /></span><div><b>Keep Your Child Safe</b>Build lasting immunity</div></li>
      <li><span><HeartIcon /></span><div><b>Healthier Community</b>Together we thrive</div></li>
    </ul>
    {sent && <dialog ref={thanks} className="thanks" onClose={() => setSent(false)}>
      <div className="tick" aria-hidden="true">✓</div>
      <h2>Your request is sent</h2>
      <p>We will contact you on WhatsApp and send you a notification about your booking.</p>
      <div className="actions"><button onClick={() => thanks.current.close()}>OK</button></div>
    </dialog>}
  </>);

  if (step === 'form') return (
    <section className="sheet narrow"><h2>About your child</h2>
      <form onSubmit={show}>
        <label>Child’s name<input required value={child.name} onChange={e => setChild({ ...child, name:e.target.value })}/></label>
        <label>Birth date<input type="date" required max={todayISO()} value={child.dob} onChange={e => setChild({ ...child, dob:e.target.value })}/></label>
        <label>Gender<select value={child.gender} onChange={e => setChild({ ...child, gender:e.target.value })}><option>Girl</option><option>Boy</option></select></label>
        <div className="actions"><button>Show schedule</button></div>
      </form>
    </section>);

  const groups = buildSchedule(child.dob, child.gender, done);
  const all = groups.flatMap(g => g.vaccines.map(v => ({ ...v, ...g, name:v.name, status:v.status })));
  const count = all.filter(v => v.status === 'Done').length;
  const next = all.find(v => v.status !== 'Done');
  const nextGroup = next && groups.find(g => g.age === next.age);
  const pending = g => g.vaccines.filter(v => v.status !== 'Done');

  return (<>
    <div className="title">
      <h1>{child.name}’s vaccine card</h1>
      <button className="plain" onClick={() => setStep('form')}>Change child</button>
    </div>
    <div className="board">
    <aside>
    <div className="sheet">
      <p>{count} of {all.length} vaccines received. Tick only those your child has actually had.</p>
      <progress value={count} max={all.length} aria-label="Vaccines received"/>
    </div>
    <div className="sheet next">
      {next ? <><h2>Next visit: {nextGroup.age}</h2>
        <p>{pending(nextGroup).map(v => v.name).join(', ')}</p>
        <p className={next.status.split(' ')[0]}>{next.status}, due {nice(next.start)}</p>
        <button onClick={() => open(nextGroup)}>Book Appointment</button></>
        : <h2>All listed vaccines are marked done</h2>}
    </div>
    </aside>
    <div className="groups">
    {groups.map(g => (
      <section className="sheet" key={g.age}>
        <div className="age"><h3>{g.age}</h3><span>{nice(g.start)}{g.end && ` to ${nice(g.end)}`}</span></div>
        {g.vaccines.map(v => (
          <div className="row" key={v.name}>
            <label><input type="checkbox" checked={v.status === 'Done'} onChange={() => tick(v.name)}/>{v.name}</label>
            <span className={'stamp ' + v.status.split(' ')[0]}>{v.status}</span>
          </div>))}
        {pending(g).length > 0 && <button className="group-book" onClick={() => open(g)}>
          {pending(g).length === 1 ? 'Book Appointment' : `Book all ${pending(g).length} vaccines`}</button>}
      </section>))}
    </div>
    </div>

    {booking && <dialog ref={dialog} onClose={() => setBooking(null)}>
      <div className="head">
        <h2>Book {booking.age} visit</h2>
        <button type="button" className="close" aria-label="Close" onClick={() => dialog.current.close()}>×</button>
      </div>
      <p className="hint">Vaccines: {booking.names.join(', ')}</p>
      <form onSubmit={book}>
          <label>Parent name<input name="parent" required/></label>
          <label>Mobile number<input name="mobile" required inputMode="numeric" pattern="[0-9]{10}" maxLength="10" title="10 digits"/></label>
          <label>Email (optional)<input name="email" type="email"/></label>
          <label>Date<input name="date" type="date" required min={todayISO()}/></label>
          <label>Time slot<select name="slot">{SLOTS.map(s => <option key={s}>{s}</option>)}</select></label>
          <label className="wide">Note<textarea name="note" rows="2"/></label>
          <div className="actions"><button disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button></div>
        </form>
      {error && <p className="error">{error}</p>}
    </dialog>}
  </>);
}

// Email the doctor with EmailJS. The booking is already saved, so a failed email is only logged.
async function emailDoctor(d) {
  const service_id = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
  const template_id = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
  const user_id = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
  const message = `New appointment request\nChild: ${d.child} (${d.gender}, born ${nice(d.dob)})\nVaccine: ${d.vaccine}\nDate: ${nice(d.date)} at ${d.slot}\nParent: ${d.parent}\nMobile: ${d.mobile}\nEmail: ${d.email || '-'}\nNote: ${d.note || '-'}`;
  if (!service_id || !template_id || !user_id) return console.warn('EmailJS keys are missing in .env.local');
  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', { method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ service_id, template_id, user_id, template_params:{ message, child:d.child } }) }).catch(() => null);
  if (!res?.ok) console.warn('Email not sent:', res ? await res.text() : 'no connection');
}
