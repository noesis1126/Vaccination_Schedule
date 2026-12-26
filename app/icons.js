const Icon = ({ children }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">{children}</svg>);
export const ShieldIcon = () => <Icon><path d="M12 2 3 5v6c0 5.5 3.8 9.6 9 11 5.2-1.4 9-5.500 9-11V5z"/><path d="M10.500 7h3v3.500H17v3h-3.500V17h-3v-3.500H7v-3h3.500z" fill="#fff"/></Icon>;
export const CalendarIcon = () => <Icon><path d="M7 2h2v2h6V2h2v2h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3zM5 10v10h14V10zm2 2h3v3H7zm5 0h3v3h-3z"/></Icon>;
export const HeartIcon = () => <Icon><path d="M12 21C5 16 2 12.500 2 8.500A5 5 0 0 1 12 6a5 5 0 0 1 10 2.500c0 4-3 7.500-10 12.500z"/></Icon>;
export const UserIcon = () => <Icon><circle cx="12" cy="7" r="4.500"/><path d="M3 22a9 8 0 0 1 18 0z"/></Icon>;
