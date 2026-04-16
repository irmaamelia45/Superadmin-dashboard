import { NavLink, Outlet } from 'react-router-dom'

export default function AdminManagementPage() {
  return (
    <div className="space-y-4">
      <nav className="flex flex-wrap gap-2">
        <TabLink to="/admins/marketing" label="Admin Perumahan" />
        <TabLink to="/admins/internal" label="Admin Internal" />
      </nav>

      <Outlet />
    </div>
  )
}

function TabLink({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `rounded-xl px-4 py-2 text-sm font-semibold transition ${
          isActive
            ? 'bg-primary-700 text-white shadow-sm'
            : 'border border-slate-300 bg-white text-slate-700 hover:border-primary-300 hover:text-primary-800'
        }`
      }
    >
      {label}
    </NavLink>
  )
}
