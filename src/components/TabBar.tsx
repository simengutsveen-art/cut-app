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

/** Ikonstripa til venstre. Aktiv fane er en hvit sirkel, og «Mer» ligger nederst. */
export function TabBar() {
  return (
    <nav
      aria-label="Hovedmeny"
      className="surface fixed top-[calc(env(safe-area-inset-top)+12px)] bottom-[calc(var(--bottom-space)+12px)] left-[var(--rail-left)] z-40 w-[var(--rail-w)] rounded-[26px] p-1"
    >
      <ul className="flex h-full flex-col gap-1.5">
        {tabs.map(({ to, label, Icon, end }) => (
          <li key={to} className="last:mt-auto">
            <NavLink
              to={to}
              end={end}
              aria-label={label}
              title={label}
              className={({ isActive }) =>
                cx(
                  'pressable flex h-11 w-11 items-center justify-center rounded-full',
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
