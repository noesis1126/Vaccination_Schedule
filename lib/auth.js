import { createHmac } from 'crypto';
export const token = () => createHmac('sha256', process.env.SESSION_SECRET || 'demo-secret')
  .update(process.env.DOCTOR_PASSWORD || 'demo123').digest('hex');
export const isDoctor = req => req.cookies.get('doctor')?.value === token();
