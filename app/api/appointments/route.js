import { ObjectId } from 'mongodb';
import { appointments } from '../../../lib/db';
import { isDoctor } from '../../../lib/auth';
export const dynamic = 'force-dynamic';
const json = (data, status = 200) => Response.json(data, { status });
const fail = e => { console.error(e); return json({ error: 'Database not reachable. Check MongoDB settings.' }, 500); };

// Parent creates a booking (no login)
export async function POST(req) {
  try {
    const b = await req.json();
    const keys = ['child','dob','gender','vaccine','parent','mobile','email','date','slot','note'];
    const a = Object.fromEntries(keys.map(k => [k, String(b[k] || '').trim().slice(0, 200)]));
    if (!a.child || !a.dob || !a.vaccine || !a.parent || !a.date || !a.slot || !/^\d{10}$/.test(a.mobile))
      return json({ error: 'Fill all required fields with a 10 digit mobile number.' }, 400);
    await (await appointments()).insertOne({ ...a, status: 'new', createdAt: new Date() });
    return json({ ok: true }, 201);
  } catch (e) { return fail(e); }
}
// Everything below is for the logged-in doctor only
export async function GET(req) {
  if (!isDoctor(req)) return json({ error: 'Please log in.' }, 401);
  try {
    const col = await appointments();
    if (!(await col.countDocuments())) await col.insertMany(samples());
    return json(await col.find().sort({ createdAt: -1 }).limit(200).toArray());
  } catch (e) { return fail(e); }
}
export async function PATCH(req) {
  if (!isDoctor(req)) return json({ error: 'Please log in.' }, 401);
  try {
    const { id, status } = await req.json();
    if (!ObjectId.isValid(id) || !['approved','rejected'].includes(status)) return json({ error: 'Bad request' }, 400);
    await (await appointments()).updateOne({ _id: new ObjectId(id) }, { $set: { status } });
    return json({ ok: true });
  } catch (e) { return fail(e); }
}
export async function DELETE(req) { // Reset demo
  if (!isDoctor(req)) return json({ error: 'Please log in.' }, 401);
  try {
    const col = await appointments();
    await col.deleteMany({});
    await col.insertMany(samples());
    return json({ ok: true });
  } catch (e) { return fail(e); }
}
function samples() {
  const day = n => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  return [['Aarav','Boy',-45,'DTwP1/DTaP1','Sneha Patil','new'],
          ['Anvi','Girl',-280,'MMR1 + Vit A1','Rahul Jadhav','approved'],
          ['Vihaan','Boy',-100,'PCV3','Priya Kulkarni','rejected']]
    .map(([child, gender, age, vaccine, parent, status], i) => ({
      child, gender, dob: day(age), vaccine, parent, status, mobile: '9000000000',
      email: '', note: 'Sample booking', date: day(i + 2), slot: '10:00 AM', createdAt: new Date(Date.now() - i * 60000) }));
}
