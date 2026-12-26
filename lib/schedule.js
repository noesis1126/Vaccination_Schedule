// Ages are in weeks (w), months (m) or years (y). "end" marks an age range.
const S = [
 ['Birth',{w:0},null,'BCG,OPV0,HepB1'],
 ['6 weeks',{w:6},null,'DTwP1/DTaP1,IPV1,Hib1,HepB2,PCV1,Rota1'],
 ['10 weeks',{w:10},null,'DTwP2/DTaP2,IPV2,Hib2,HepB3,PCV2,Rota2'],
 ['14 weeks',{w:14},null,'DTwP3/DTaP3,IPV3,Hib3,HepB4,PCV3,Rota3'],
 ['6 months',{m:6},null,'Influenza1'],
 ['7 months',{m:7},null,'Influenza2'],
 ['6-9 months',{m:6},{m:9},'Typhoid'],
 ['9 months',{m:9},null,'MMR1 + Vit A1,MCV1'],
 ['12 months',{m:12},null,'MCV2,Hep A1,JE1'],
 ['13 months',{m:13},null,'JE2'],
 ['15 months',{m:15},null,'MMR2 + Vit A2,Varicella1,PCV Booster'],
 ['16-18 months',{m:16},{m:18},'DTwP/DTaP Booster1,IPV Booster1,Hib Booster1'],
 ['18-19 months',{m:18},{m:19},'Hep A2,Varicella2'],
 ['4-6 years',{y:4},{y:6},'DTwP/DTaP Booster2,IPV Booster2,MMR3'],
 ['9 years',{y:9},null,'HPV1',true],
 ['9.5 years',{m:114},null,'HPV2',true],
 ['10-12 years',{y:10},{y:12},'Tdap'],
];
const DAY = 86400000;
const parse = s => new Date(s + 'T00:00:00Z');
function add(dob, a) {
  if (a.w !== undefined) return new Date(+dob + a.w * 7 * DAY);
  const months = a.m ?? a.y * 12;
  const d = new Date(dob);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(dob.getUTCDate(), last)); // 31 Jan + 1 month = end of Feb
  return d;
}
export const todayISO = () => new Date().toLocaleDateString('en-CA');
export const nice = d => (typeof d === 'string' ? parse(d) : d)
  .toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric', timeZone:'UTC' });

export function buildSchedule(dobText, gender, done) {
  const dob = parse(dobText), today = parse(todayISO());
  return S.filter(g => !g[4] || gender === 'Girl').map(([age, from, to, names]) => {
    const start = add(dob, from), end = to && add(dob, to);
    // Range: overdue after it ends. Single age: overdue from 2 weeks after due date.
    const late = end ? today > end : today >= new Date(+start + 14 * DAY);
    const state = today < start ? 'Upcoming' : late ? 'Overdue' : 'Due now';
    return { age, start, end, vaccines: names.split(',').map(name =>
      ({ name, status: done.includes(name) ? 'Done' : state })) };
  });
}
export function ageText(dobText) {
  const a = parse(dobText), b = parse(todayISO());
  let m = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  if (b.getUTCDate() < a.getUTCDate()) m--;
  const unit = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  if (m < 1) return unit(Math.floor((b - a) / DAY), 'day');
  return m < 24 ? unit(m, 'month') : unit(Math.floor(m / 12), 'year');
}
