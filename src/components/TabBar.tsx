import { NavLink } from 'react-router-dom';
import { cx } from '../lib/cx';
import { IconChart, IconDumbbell, IconFood, IconMore, IconToday } from './icons';

const tabs = [
  { to: '/', label: 'I dag', Icon: IconToday, end: true },
  { to: '/trening', label: 'Trening', Icon: IconDumbbell, end: false },
  { to: '/mat', label: 'Mat', Icon: IconFood, end: false },
  { to: '/fremgang', label: 'Fremgang', Icon: IconChart, end: false },
  { to: '/mer', label: 'Mer', Icon: IconMore, end: false },
];

/** Flytende menylinje midt på, litt over bunnen av skjermen. Aktiv fane er en hvit pille. */
export function TabBar() {
  return (
    <nav
      aria-label="Hovedmeny"
      className="floating-nav surface fixed left-1/2 z-40 -translate-x-1/2 rounded-full p-1.5"
    >
      <ul className="flex h-full gap-1">
        {tabs.map(({ to, label, Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              aria-label={label}
              title={label}
              className={({ isActive }) =>
                cx(
                  'pressable flex h-11 w-14 items-center justify-center rounded-full',
                  isActive ? 'bg-accent text-on-accent' : 'text-fg hover:bg-surface-2',
                )
              }
            >
              <Icon size={22} strokeWidth={1.8} />
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
