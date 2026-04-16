import { useEffect, useState } from 'react'
import {
  formatDualBackendError,
  updatePasswordOnBothBackends,
  updateProfileOnBothBackends,
} from '../api/client.js'
import { useAuth } from '../hooks/useAuth.js'

const pickResponseMessage = (payload, fallback) => payload?.message ?? payload?.data?.message ?? fallback

export default function SuperadminAccountPage() {
  const { user, storeUser } = useAuth()

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
  })
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  })
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' })
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    setProfileForm({
      name: user?.name ?? '',
      email: user?.email ?? '',
    })
  }, [user])

  const handleProfileChange = (event) => {
    const { name, value } = event.target
    setProfileForm((prev) => ({ ...prev, [name]: value }))
  }

  const handlePasswordChange = (event) => {
    const { name, value } = event.target
    setPasswordForm((prev) => ({ ...prev, [name]: value }))
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setProfileLoading(true)
    setProfileMessage({ type: '', text: '' })

    try {
      const data = await updateProfileOnBothBackends(profileForm)
      storeUser(data.user)
      setProfileMessage({
        type: 'success',
        text: pickResponseMessage(
          { message: data.messages.marketing ?? data.messages.internal },
          'Profil berhasil diperbarui di backend marketing dan internal.',
        ),
      })
    } catch (requestError) {
      setProfileMessage({
        type: 'error',
        text: formatDualBackendError(
          requestError,
          'Gagal menyimpan profil di backend marketing/internal. Silakan coba lagi.',
        ),
      })
    } finally {
      setProfileLoading(false)
    }
  }

  const savePassword = async (event) => {
    event.preventDefault()
    setPasswordLoading(true)
    setPasswordMessage({ type: '', text: '' })

    try {
      const data = await updatePasswordOnBothBackends(passwordForm)
      setPasswordMessage({
        type: 'success',
        text: pickResponseMessage(
          data.marketing,
          pickResponseMessage(data.internal, 'Password berhasil diperbarui di dua backend.'),
        ),
      })
      setPasswordForm({
        current_password: '',
        password: '',
        password_confirmation: '',
      })
    } catch (requestError) {
      setPasswordMessage({
        type: 'error',
        text: formatDualBackendError(
          requestError,
          'Gagal memperbarui password di backend marketing/internal. Periksa data lalu coba lagi.',
        ),
      })
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <div className="admin-ui space-y-6">
      <section className="px-1 pt-1" id="akun-saya-overview">
        <h1 className="font-serif font-bold leading-tight text-primary-900">Akun Saya</h1>
        <p className="mt-1 text-sm text-slate-500 sm:text-base">
          Kelola profil superadmin dan keamanan akun Anda.
        </p>
      </section>

      <section data-ui="card" className="rounded-2xl border bg-white p-5" id="informasi-profil">
        <h3 className="font-serif font-semibold leading-tight text-primary-900">
          Informasi Profil
        </h3>
        <p className="mt-1 text-sm text-slate-500">Perbarui nama dan email yang digunakan saat login.</p>

        {profileMessage.text ? (
          <MessageAlert type={profileMessage.type} text={profileMessage.text} />
        ) : null}

        <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={saveProfile}>
          <TextInput
            label="Nama Superadmin"
            name="name"
            value={profileForm.name}
            onChange={handleProfileChange}
            required
          />
          <TextInput
            label="Email Login"
            name="email"
            type="email"
            value={profileForm.email}
            onChange={handleProfileChange}
            required
          />
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={profileLoading}
              className="btn-primary rounded-xl px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {profileLoading ? 'Menyimpan profil...' : 'Simpan Profil'}
            </button>
          </div>
        </form>
      </section>

      <section data-ui="card" className="rounded-2xl border bg-white p-5" id="keamanan-akun">
        <h3 className="font-serif font-semibold leading-tight text-primary-900">
          Keamanan Akun
        </h3>
        <p className="mt-1 text-sm text-slate-500">Ganti password akun superadmin secara berkala untuk keamanan.</p>

        {passwordMessage.text ? (
          <MessageAlert type={passwordMessage.type} text={passwordMessage.text} />
        ) : null}

        <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={savePassword}>
          <TextInput
            label="Password Saat Ini"
            name="current_password"
            type="password"
            value={passwordForm.current_password}
            onChange={handlePasswordChange}
            required
          />
          <div className="hidden md:block" />
          <TextInput
            label="Password Baru"
            name="password"
            type="password"
            value={passwordForm.password}
            onChange={handlePasswordChange}
            required
            hint="Minimal 8 karakter."
          />
          <TextInput
            label="Konfirmasi Password Baru"
            name="password_confirmation"
            type="password"
            value={passwordForm.password_confirmation}
            onChange={handlePasswordChange}
            required
          />
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={passwordLoading}
              className="btn-primary rounded-xl px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {passwordLoading ? 'Menyimpan password...' : 'Perbarui Password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

function TextInput({ label, name, value, onChange, type = 'text', required = false, hint = '' }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-primary-500 transition focus:ring-2"
      />
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  )
}

function MessageAlert({ type, text }) {
  const classes =
    type === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : 'border-rose-200 bg-rose-50 text-rose-700'

  return <div className={`mt-4 rounded-xl border px-4 py-3 text-sm ${classes}`}>{text}</div>
}
