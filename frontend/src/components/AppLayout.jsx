import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

const navSections = [
  {
    key: 'utama',
    title: '',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: 'dashboard' }],
  },
  {
    key: 'manajemen-pengguna',
    title: 'Manajemen Pengguna',
    collapsible: true,
    items: [
      { to: '/admins/internal', label: 'Akun Admin Internal', icon: 'user' },
      { to: '/admins/marketing', label: 'Akun Admin Pemasaran', icon: 'user' },
    ],
  },
]

const searchTargets = [
  { keywords: ['dashboard', 'beranda', 'ringkasan'], path: '/dashboard', hash: 'dashboard-overview' },
  { keywords: ['ringkasan cepat', 'kpi', 'total booking', 'total perumahan'], path: '/dashboard', hash: 'ringkasan-cepat' },
  { keywords: ['statistik pemasaran', 'pemasaran', 'penjualan', 'booking status'], path: '/dashboard', hash: 'statistik-pemasaran' },
  { keywords: ['statistik internal', 'internal', 'proyek', 'tugas'], path: '/dashboard', hash: 'statistik-internal' },
  { keywords: ['tabel internal', 'upcoming deadline', 'recent tasks', 'top proyek'], path: '/dashboard', hash: 'tabel-internal' },
  { keywords: ['akun saya', 'profil', 'profile', 'keamanan akun', 'password'], path: '/account', hash: 'informasi-profil' },
  { keywords: ['keamanan', 'ganti password'], path: '/account', hash: 'keamanan-akun' },
  { keywords: ['admin internal', 'akun admin internal'], path: '/admins/internal', hash: 'admin-internal' },
  { keywords: ['admin pemasaran', 'akun admin pemasaran', 'marketing'], path: '/admins/marketing', hash: 'admin-pemasaran' },
  { keywords: ['manajemen pengguna', 'manajemen admin'], path: '/admins/marketing' },
]

const normalizeText = (value) => value.toLowerCase().trim().replace(/\s+/g, ' ')

export default function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchMessage, setSearchMessage] = useState('')
  const today = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const scrollToSection = (sectionId) => {
    if (!sectionId) return

    const target = document.getElementById(sectionId)
    if (!target) return

    const y = target.getBoundingClientRect().top + window.scrollY - 92
    window.scrollTo({ top: y, behavior: 'smooth' })
  }

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setIsSidebarOpen(false), 0)
    return () => clearTimeout(timer)
  }, [location.pathname])

  useEffect(() => {
    if (!location.pathname.startsWith('/admins')) return

    const timer = setTimeout(() => setIsUserMenuOpen(true), 0)

    return () => clearTimeout(timer)
  }, [location.pathname])

  useEffect(() => {
    const sectionId = location.hash.replace('#', '')
    if (!sectionId) return

    const timer = setTimeout(() => {
      scrollToSection(sectionId)
    }, 140)

    return () => clearTimeout(timer)
  }, [location.pathname, location.hash])

  const handleSearch = (event) => {
    event.preventDefault()
    const query = normalizeText(searchTerm)

    if (!query) {
      setSearchMessage('Masukkan kata kunci pencarian terlebih dahulu.')
      return
    }

    const found = searchTargets.find((target) =>
      target.keywords.some((keyword) => query.includes(keyword)),
    )

    if (!found) {
      setSearchMessage('Kata kunci tidak ditemukan. Coba kata lain.')
      return
    }

    setSearchMessage('')
    const destination = found.hash ? `${found.path}#${found.hash}` : found.path

    if (`${location.pathname}${location.hash}` === destination) {
      scrollToSection(found.hash)
      return
    }

    navigate(destination)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f7f5f0] to-[#f3f2ee] text-primary-900">
      <button
        type="button"
        aria-label="Tutup sidebar"
        onClick={() => setIsSidebarOpen(false)}
        className={`fixed inset-0 z-30 bg-slate-900/35 transition-opacity lg:hidden ${
          isSidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        className={`fixed bottom-0 left-0 top-[70px] z-40 flex w-[272px] flex-col border-r border-[#d9dce3] bg-[#fdfbf6] shadow-[0_0_26px_-20px_rgba(15,23,42,0.55)] transition-transform lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
          {navSections.map((section) => (
            <div key={section.key} className="space-y-2">
              {section.title ? (
                section.collapsible ? (
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen((prev) => !prev)}
                    className="mb-1 flex w-full items-center justify-between rounded-lg px-2 py-1 text-left text-sm font-medium text-slate-600 transition hover:bg-white"
                  >
                    <span>{section.title}</span>
                    <ChevronIcon
                      className={`h-4 w-4 text-slate-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                ) : (
                  <p className="mb-1 px-2 py-1 text-sm font-medium text-slate-600">{section.title}</p>
                )
              ) : null}
              {section.collapsible && !isUserMenuOpen
                ? null
                : section.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                          isActive
                            ? 'border border-[#bfcee8] bg-[#dce4f5] text-primary-900'
                            : 'border border-transparent text-slate-600 hover:bg-white hover:text-primary-700'
                        }`
                      }
                    >
                      <NavItemIcon icon={item.icon} className="h-4 w-4 shrink-0" />
                      {item.label}
                    </NavLink>
                  ))}
            </div>
          ))}
        </nav>

        <div className="border-t border-[#e5e7eb] p-3">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100"
          >
            <LogoutIcon className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[272px]">
        <header
          className={`fixed inset-x-0 top-0 z-20 border-b transition-all duration-300 ${
            isScrolled
              ? 'border-[#e0e2e8] bg-[#f8f2e6]/95 shadow-sm backdrop-blur-md'
              : 'border-[#e0e2e8] bg-[#fdfbf6]/90 backdrop-blur-md'
          }`}
        >
          <div className="px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#d6dae3] bg-white text-slate-600 lg:hidden"
                aria-label="Buka sidebar"
              >
                <MenuIcon className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#eadfcb] bg-[#fffaf0]">
                  <LogoMark />
                </div>
                <p className="hidden max-w-[260px] truncate text-base font-semibold text-[#8a6b38] sm:block">
                  Zavira Mecca Property
                </p>
              </div>

              <form className="ml-auto w-full max-w-[420px]" onSubmit={handleSearch}>
                <div className="relative">
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => {
                      setSearchTerm(event.target.value)
                      setSearchMessage('')
                    }}
                    placeholder="Cari section atau halaman..."
                    className="h-10 w-full rounded-xl border border-[#d7dce5] bg-white py-2 pl-9 pr-4 text-sm text-slate-700 outline-none transition focus:border-primary-300 focus:ring-2 focus:ring-primary-100"
                  />
                </div>
                {searchMessage ? <p className="mt-1 text-xs text-rose-600">{searchMessage}</p> : null}
              </form>

              <div className="flex items-center gap-2">
                <span className="hidden h-9 items-center rounded-full border border-[#eadfcb] bg-[#fff8ec] px-3 text-[11px] font-semibold tracking-wide text-[#8a6b38] sm:inline-flex">
                  SUPERADMIN
                </span>
                <span className="hidden text-sm font-semibold text-slate-500 md:inline-flex">{today}</span>
                <NavLink
                  to="/account"
                  className={({ isActive }) =>
                    `flex h-9 items-center gap-2 rounded-xl border px-3 transition ${
                      isActive
                        ? 'border-[#cfb894] bg-[#fff7e8]'
                        : 'border-[#d7dce5] bg-white hover:bg-slate-50'
                    }`
                  }
                >
                  <UserIcon className="h-4 w-4 text-[#8a6b38]" />
                  <span className="max-w-[130px] truncate text-sm font-semibold text-[#6f552d]">
                    {user?.name || 'Superadmin'}
                  </span>
                </NavLink>
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 pb-6 pt-[84px] sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function LogoMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#c8a460]" fill="currentColor">
      <path d="M3 20h18v1.8H3V20zm1-2V9.5l4-2.9V18H4zm5 0V6l4-3 4 3v12h-2.2V8.8L13 7.5l-1.8 1.3V18H9zm9 0V10.6l3 2.2V18h-3z" />
    </svg>
  )
}

function SearchIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

function UserIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.4-3.7 4.1-5.5 8-5.5S18.6 16.3 20 20" />
    </svg>
  )
}

function NavItemIcon({ icon, className }) {
  const map = {
    dashboard: (
      <path
        d="M3 4.8A1.8 1.8 0 0 1 4.8 3h14.4A1.8 1.8 0 0 1 21 4.8v14.4a1.8 1.8 0 0 1-1.8 1.8H4.8A1.8 1.8 0 0 1 3 19.2V4.8Zm4.3 1.4H5.8v5.4h1.5V6.2Zm2.1 0v5.4h8.8V6.2H9.4Zm-3.6 7.6h12.4v4.1H5.8v-4.1Z"
        fill="currentColor"
      />
    ),
    user: (
      <path
        d="M12 2.9a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2Zm0 11c4.1 0 7.3 2.1 8.4 5.6.2.5-.2 1-.8 1H4.4c-.6 0-1-.5-.8-1 1.1-3.5 4.3-5.6 8.4-5.6Z"
        fill="currentColor"
      />
    ),
    profile: (
      <path
        d="M12 2.5a4.2 4.2 0 1 1 0 8.4 4.2 4.2 0 0 1 0-8.4Zm0 10c4.7 0 8.5 2.5 8.5 5.6V20a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1v-1.9c0-3.1 3.8-5.6 8.5-5.6Zm8.1-2.3-.9-1.4 1.3-1.1-1.7-1.7-1.1 1.3-1.4-.9-.2-1.7h-2.4l-.2 1.7-1.4.9-1.1-1.3-1.7 1.7 1.3 1.1-.9 1.4-1.7.2v2.4l1.7.2.9 1.4-1.3 1.1 1.7 1.7 1.1-1.3 1.4.9.2 1.7h2.4l.2-1.7 1.4-.9 1.1 1.3 1.7-1.7-1.3-1.1.9-1.4 1.7-.2v-2.4l-1.7-.2Z"
        fill="currentColor"
      />
    ),
  }

  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      {map[icon] ?? map.dashboard}
    </svg>
  )
}

function ChevronIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m8 10 4 4 4-4" />
    </svg>
  )
}

function MenuIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

function LogoutIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="m10 17 5-5-5-5" />
      <path d="M15 12H4" />
    </svg>
  )
}
