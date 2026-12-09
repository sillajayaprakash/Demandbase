import { NavLink } from 'react-router-dom';

export function NavItem({ to, label, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`.trim()}
    >
      <span>{label}</span>
    </NavLink>
  );
}
