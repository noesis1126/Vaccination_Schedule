import { NextResponse } from 'next/server';
import { token } from '../../../lib/auth';
export async function POST(req) {
  const { email, password } = await req.json();
  if (email !== (process.env.DOCTOR_EMAIL || 'doctor@clinic.com') ||
      password !== (process.env.DOCTOR_PASSWORD || 'demo123'))
    return NextResponse.json({ error: 'Email or password is wrong.' }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set('doctor', token(), { httpOnly: true, sameSite: 'strict', path: '/', maxAge: 28800 });
  return res;
}
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete('doctor');
  return res;
}
