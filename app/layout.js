import './globals.css';
import { ShieldIcon, UserIcon } from './icons';
import Link from 'next/link';
export const metadata = { title: 'AKKPCB' };
export const viewport = { width: 'device-width', initialScale: 1 };
export default function Layout({ children }) {
  return (<html lang="en"><body>
    <header>
      <a href="/" className="brand"><ShieldIcon /> AKKPCB</a>
      {/* Shown only on the first page (see .doc-link in globals.css) */}
      <Link href="/doctor" className="doc-link"><UserIcon /> Doctor login</Link>
    </header>
    <main>{children}</main>
    <footer>
      Please confirm the schedule with your doctor.{' '}
      <span className="credit">Powered and designed by <a href="https://www.noesisstack.com/" target="_blank" rel="noopener noreferrer">NOESIS</a></span>
    </footer>
  </body></html>);
}
