import { Menu, Search, User as UserIcon, X, Zap } from 'lucide-react';
import { useState } from 'react';
import { useStudent } from '../context/StudentContext';
import type { NavRoute } from '../types/electolearn';

export const NAV_ITEMS: { id: NavRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'explore', label: 'Explore' },
  { id: 'components', label: 'Components' },
  { id: 'laws', label: 'Laws and Theorems' },
  { id: 'practice', label: 'Practice' },
  { id: 'virtual-lab', label: 'Virtual Lab' },
  { id: 'my-learning', label: 'My Learning' },
];

interface HeaderProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  onOpenSearch: () => void;
  onOpenAuth: () => void;
}

export function Header({ activeRoute, onNavigate, onOpenSearch, onOpenAuth }: HeaderProps) {
  const { user, progress } = useStudent();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: NavRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060D1E]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 lg:px-6">
        {/* Zone 1: Single-line ElectoLearn logo & wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-500 text-slate-950 shadow-sm">
            <Zap className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white">ElectoLearn</span>
        </button>

        {/* Zone 2: Exact 8 navigation items in required order */}
        <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-5">
          {NAV_ITEMS.map((item) => {
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                  active ? 'text-cyan-300' : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-cyan-400 to-sky-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search trigger & Student account action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open global concept search"
            className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            <Search className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
          >
            <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="max-w-[120px] truncate">
              {user ? progress.displayName.split(' ')[0] : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 text-slate-200 hover:bg-slate-800 xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Tablet / Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-800 bg-[#071026] px-4 py-3 xl:hidden"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {NAV_ITEMS.map((item) => {
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
