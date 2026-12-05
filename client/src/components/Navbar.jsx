import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Compass,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  User,
  Settings,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, unreadCount, getDashboardPath } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    navigate('/', { replace: true });
    setTimeout(() => logout(), 0);
  };

  const navClass = ({ isActive }) =>
    `whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
      isActive
        ? 'bg-[#12352D] text-[#FAF7F2]'
        : 'text-[#5A6B65] hover:bg-[#EFE9DF] hover:text-[#12352D]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DFD5] bg-[#FAF7F2]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12352D] text-[#FAF7F2] transition group-hover:scale-95">
            <Compass className="h-5 w-5 text-[#E06D44]" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-[#12352D]">
            Way<span className="font-editorial italic text-xl font-bold text-[#E06D44]">fare</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/destinations" className={navClass}>
            Destinations
          </NavLink>
          <NavLink to="/packages" className={navClass}>
            Packages
          </NavLink>
          <NavLink to="/planner" className={navClass}>
            Trip Planner
          </NavLink>
          {user && (
            <NavLink to={getDashboardPath()} className={navClass}>
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#12352D] hover:bg-[#EFE9DF]"
              >
                Sign In
              </Link>
              <Link to="/register" className="btn-coral rounded-full px-5 py-2 text-sm">
                Start Planning
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DFD5] bg-white text-[#12352D] transition hover:border-[#12352D]"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#E06D44] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((p) => !p)}
                  className="flex items-center gap-2 rounded-full border border-[#E5DFD5] bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#12352D] hover:border-[#12352D]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#12352D] text-xs font-bold text-white">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-24 truncate">{user.name?.split(' ')[0]}</span>
                  <span className="hidden rounded-full bg-[#E2EFEA] px-2 py-0.5 text-[10px] font-bold uppercase text-[#12352D] lg:inline-block">
                    {user.role}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#5A6B65]" />
                </button>

                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E5DFD5] bg-white py-2 shadow-xl"
                  >
                    <div className="mx-3 mb-1.5 rounded-xl bg-[#FAF7F2] px-3 py-2">
                      <p className="truncate text-xs font-bold text-[#12352D]">{user.name}</p>
                      <p className="truncate text-xs text-[#5A6B65]">{user.email}</p>
                    </div>
                    <Link
                      to={getDashboardPath()}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium hover:bg-[#FAF7F2]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#E06D44]" />
                      Dashboard
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium hover:bg-[#FAF7F2]"
                    >
                      <User className="h-4 w-4 text-[#12352D]" />
                      Travel Profile
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium hover:bg-[#FAF7F2]"
                    >
                      <Settings className="h-4 w-4 text-[#5A6B65]" />
                      Settings
                    </Link>
                    <div className="mx-3 mt-1 border-t border-[#E5DFD5] pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle navigation"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DFD5] bg-white text-[#12352D] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E5DFD5] bg-[#FAF7F2] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {[
              { to: '/', label: 'Home' },
              { to: '/destinations', label: 'Destinations' },
              { to: '/packages', label: 'Packages' },
              { to: '/planner', label: 'Trip Planner' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#12352D] hover:bg-[#EFE9DF]"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-bold text-[#E06D44]"
                >
                  Dashboard ({user.role})
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold"
                >
                  Travel Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-rose-600"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2 border-t border-[#E5DFD5] pt-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1 rounded-full py-2 text-center text-sm"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-coral flex-1 rounded-full py-2 text-center text-sm"
                >
                  Start Planning
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
