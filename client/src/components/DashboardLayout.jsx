import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Ticket,
  User,
  Bell,
  Settings,
  PlusCircle,
  Briefcase,
  ShieldCheck,
  Compass,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MENUS = {
  traveller: [
    { to: '/traveller/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/planner', label: 'Trip Planner', icon: Map },
    { to: '/traveller/bookings', label: 'My Bookings', icon: Ticket },
    { to: '/profile', label: 'Travel Profile', icon: User },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/settings', label: 'Settings', icon: Settings },
  ],
  provider: [
    { to: '/provider/dashboard', label: 'Partner Overview', icon: LayoutDashboard },
    { to: '/provider/packages/new', label: 'Add Package', icon: PlusCircle },
    { to: '/provider/bookings', label: 'Manage Bookings', icon: Briefcase },
    { to: '/profile', label: 'Agency Profile', icon: User },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/settings', label: 'Settings', icon: Settings },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Console', icon: ShieldCheck },
    { to: '/destinations', label: 'Destinations', icon: Compass },
    { to: '/packages', label: 'All Packages', icon: Briefcase },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/settings', label: 'Settings', icon: Settings },
  ],
};

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, unreadCount } = useAuth();
  const items = MENUS[user?.role] || [];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#FAF7F2] py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="sticky top-24 overflow-hidden rounded-[22px] border border-[#E5DFD5] bg-white">
              <div className="border-b border-[#E5DFD5] bg-gradient-to-br from-[#E2EFEA] via-white to-[#FCECE6] p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#12352D] text-base font-extrabold text-white">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block rounded-full border border-[#E5DFD5] bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E06D44]">
                      {user?.role}
                    </span>
                    <p className="mt-1 truncate text-sm font-extrabold text-[#12352D]">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-[#5A6B65]">{user?.email}</p>
                  </div>
                </div>
              </div>

              <nav className="flex flex-row flex-wrap gap-1.5 p-3 lg:flex-col">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                          isActive
                            ? 'bg-[#12352D] text-white'
                            : 'text-[#5A6B65] hover:bg-[#FAF7F2] hover:text-[#12352D]'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-2.5">
                            <Icon
                              className={`h-4 w-4 ${isActive ? 'text-[#E06D44]' : 'text-[#12352D]'}`}
                            />
                            {item.label}
                          </span>
                          {item.to === '/notifications' && unreadCount > 0 && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                isActive ? 'bg-[#E06D44] text-white' : 'bg-[#12352D] text-white'
                              }`}
                            >
                              {unreadCount}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </aside>

          <section className="lg:col-span-9">
            <div className="mb-6 flex flex-col justify-between gap-4 rounded-[22px] border border-[#E5DFD5] bg-white p-6 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-editorial text-3xl font-bold text-[#12352D]">{title}</h1>
                {subtitle && <p className="mt-1 text-sm text-[#5A6B65]">{subtitle}</p>}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
            </div>
            {children}
          </section>
        </div>
      </div>
    </div>
  );
}
