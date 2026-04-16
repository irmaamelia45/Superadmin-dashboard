import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatDualBackendError } from '../api/client.js'
import { useAuth } from '../hooks/useAuth.js'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      await login(form)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      if (!requestError.response && requestError.code === 'ECONNABORTED') {
        setError('Timeout ke backend. Pastikan URL backend marketing dan internal pada .env aktif.')
      } else {
        setError(
          formatDualBackendError(
            requestError,
            'Login gagal. Pastikan backend marketing dan backend internal bisa diakses.',
          ),
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-custom flex min-h-screen items-center justify-center py-20">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white/80 shadow-xl backdrop-blur-sm">
        <div className="px-8 pb-2 pt-8 text-center">
          <h1 className="font-serif font-semibold text-primary-900">Selamat Datang</h1>
          <p className="mt-1 text-sm text-gray-500">Masuk untuk melanjutkan booking</p>
        </div>

        <div className="p-8 pt-5">
          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
            <input
              type="text"
              name="fake_username"
              autoComplete="username"
              className="hidden"
              tabIndex={-1}
              aria-hidden="true"
            />
            <input
              type="password"
              name="fake_password"
              autoComplete="new-password"
              className="hidden"
              tabIndex={-1}
              aria-hidden="true"
            />
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="off"
                value={form.email}
                onChange={handleChange}
                placeholder="nama@email.com"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-primary-300 focus:ring-2 focus:ring-primary-100"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="********"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 pr-12 text-sm text-slate-700 outline-none transition focus:border-primary-300 focus:ring-2 focus:ring-primary-100"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 inline-flex items-center px-4 text-slate-500 hover:text-primary-700"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex cursor-pointer items-center text-gray-600">
                <input
                  type="checkbox"
                  className="mr-2 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />
                Ingat saya
              </label>
              <button type="button" className="font-medium text-primary-600 hover:text-primary-700">
                Lupa Password?
              </button>
            </div>

            {error ? (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              className="btn-primary w-full rounded-xl px-4 py-2.5 text-lg font-semibold shadow-lg shadow-primary-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading}
            >
              {loading ? 'Masuk...' : 'Masuk'}
            </button>

            <div className="relative my-6 text-center text-sm">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200" />
              </div>
              <span className="relative bg-white px-2 text-gray-500">Atau</span>
            </div>

            <button
              type="button"
              className="btn-outline-secondary w-full rounded-xl px-4 py-2.5 text-lg font-semibold"
            >
              Daftar Akun Baru
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M3 3l18 18" />
      <path d="M9.9 4.8A10.4 10.4 0 0 1 12 5c6.3 0 10 7 10 7a18 18 0 0 1-3.2 4.1" />
      <path d="M6.2 6.3C3.6 8 2 12 2 12s3.7 7 10 7c1.6 0 3-.4 4.2-1" />
      <path d="M14.1 14.1A3 3 0 0 1 9.9 9.9" />
    </svg>
  )
}
