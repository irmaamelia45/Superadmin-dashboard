import { useState } from 'react'
import {
  INTERNAL_BACKEND_ENABLED,
  formatDualBackendError,
  internalApi,
  marketingApi,
} from '../api/client.js'

const formatDate = (value) => {
  if (!value) return '-'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

const buildInitialForm = (withPhone, withAddress) => ({
  name: '',
  email: '',
  phone: withPhone ? '' : '-',
  address: withAddress ? '' : '',
  password: '',
  password_confirmation: '',
  is_active: true,
})

const normalizeSeedRows = (rows) =>
  (Array.isArray(rows) ? rows : []).map((row, index) => ({
    id: row.id ?? `seed-${index + 1}`,
    name: row.name ?? '-',
    email: row.email ?? '-',
    phone: row.phone ?? '-',
    status: row.status === 'aktif' ? 'aktif' : 'nonaktif',
    created_at: row.created_at ?? row.createdAt ?? new Date().toISOString(),
  }))

const getClientByEndpoint = (endpoint) =>
  String(endpoint).toLowerCase().includes('/internal') ? internalApi : marketingApi

export default function AdminAccountForm({
  endpoint,
  title,
  description,
  submitLabel = 'Simpan Akun',
  successMessageFallback,
  withPhone = false,
  withAddress = false,
  sectionId = '',
  listTitle = '',
  addButtonLabel = 'Tambah Akun Admin',
  createTitle = '',
  createDescription = '',
  formTitle = '',
  entityName = 'admin',
  seedRows = [],
}) {
  const initialForm = buildInitialForm(withPhone, withAddress)

  const [viewMode, setViewMode] = useState('list')
  const [rows, setRows] = useState(() => normalizeSeedRows(seedRows))
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)

  const resolvedListTitle = listTitle || `Daftar ${title}`
  const resolvedCreateTitle = createTitle || `Tambah ${title}`
  const resolvedCreateDescription = createDescription || description
  const resolvedFormTitle = formTitle || `Form ${title}`

  const update = (event) => {
    const { name, value, type, checked } = event.target
    const nextValue = type === 'checkbox' ? checked : value
    setForm((prev) => ({ ...prev, [name]: nextValue }))
  }

  const resetForm = () => {
    setForm(buildInitialForm(withPhone, withAddress))
    setShowPassword(false)
    setShowPasswordConfirm(false)
  }

  const openCreate = () => {
    setMessage({ type: '', text: '' })
    setViewMode('create')
  }

  const backToList = () => {
    setViewMode('list')
    setLoading(false)
    resetForm()
  }

  const toggleStatus = (targetId) => {
    setRows((prev) =>
      prev.map((item) =>
        item.id === targetId
          ? {
              ...item,
              status: item.status === 'aktif' ? 'nonaktif' : 'aktif',
            }
          : item,
      ),
    )
  }

  const removeRow = (targetId) => {
    setRows((prev) => prev.filter((item) => item.id !== targetId))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    const isInternalEndpoint = String(endpoint).toLowerCase().includes('/internal')
    if (isInternalEndpoint && !INTERNAL_BACKEND_ENABLED) {
      setMessage({
        type: 'error',
        text: 'Backend internal sedang dinonaktifkan. Fokus saat ini hanya backend marketing.',
      })
      setLoading(false)
      return
    }

    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      password_confirmation: form.password_confirmation,
    }

    if (withPhone && form.phone && form.phone !== '-') {
      payload.phone = form.phone
    }

    try {
      const apiClient = getClientByEndpoint(endpoint)
      const { data } = await apiClient.post(endpoint, payload)
      const now = new Date().toISOString()
      setRows((prev) => [
        {
          id: `new-${Date.now()}`,
          name: form.name || '-',
          email: form.email || '-',
          phone: withPhone ? form.phone || '-' : '-',
          status: form.is_active ? 'aktif' : 'nonaktif',
          created_at: now,
        },
        ...prev,
      ])
      setMessage({
        type: 'success',
        text: data.message ?? successMessageFallback,
      })
      resetForm()
      setViewMode('list')
    } catch (requestError) {
      setMessage({
        type: 'error',
        text: formatDualBackendError(
          requestError,
          'Request gagal. Silakan cek koneksi atau data yang diisi.',
        ),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id={sectionId || undefined} className="admin-ui space-y-5">
      {viewMode === 'list' ? (
        <>
          <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h1 className="font-serif font-bold text-primary-900">{title}</h1>
              <p className="mt-1 text-base text-slate-500">{description}</p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-primary-700 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-primary-800"
            >
              <PlusIcon className="h-5 w-5" />
              {addButtonLabel}
            </button>
          </section>

          {message.text ? <AlertMessage type={message.type} text={message.text} /> : null}

          <section data-ui="card" className="rounded-2xl border bg-white p-5">
            <h4 className="mb-4 font-serif font-semibold text-primary-900">{resolvedListTitle}</h4>
            <div className="admin-table-wrap admin-account-table-wrap">
              <table className="admin-account-table min-w-[1040px] text-left">
                <thead>
                  <tr>
                    <th className="admin-account-th w-[20%]">Nama</th>
                    <th className="admin-account-th w-[24%]">Email</th>
                    <th className="admin-account-th w-[15%]">No. HP</th>
                    <th className="admin-account-th w-[10%]">Status</th>
                    <th className="admin-account-th w-[13%]">Dibuat</th>
                    <th className="admin-account-th w-[18%] text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length > 0 ? (
                    rows.map((item) => (
                      <tr key={item.id}>
                        <td className="admin-account-td admin-account-name">{item.name}</td>
                        <td className="admin-account-td">{item.email}</td>
                        <td className="admin-account-td">{item.phone || '-'}</td>
                        <td className="admin-account-td">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="admin-account-td">{formatDate(item.created_at)}</td>
                        <td className="admin-account-td">
                          <div className="admin-account-actions">
                            <button
                              type="button"
                              onClick={() => toggleStatus(item.id)}
                              className={`admin-account-btn ${
                                item.status === 'aktif'
                                  ? 'admin-account-btn-warning'
                                  : 'admin-account-btn-success'
                              }`}
                            >
                              {item.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeRow(item.id)}
                              className="admin-account-btn admin-account-btn-danger"
                            >
                              <TrashIcon className="h-4 w-4" />
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="admin-account-empty">
                        Belum ada akun admin yang ditampilkan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={backToList}
                className="mt-1 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-primary-900 transition hover:bg-slate-100"
                aria-label="Kembali"
              >
                <BackIcon className="h-4 w-4" />
              </button>
              <div>
                <h1 className="font-serif font-bold text-primary-900">{resolvedCreateTitle}</h1>
                <p className="mt-1 text-base text-slate-500">{resolvedCreateDescription}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={backToList}
                className="rounded-xl border border-amber-200 bg-white px-5 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-50"
              >
                Batal
              </button>
              <button
                type="submit"
                form="admin-account-form"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <SaveIcon className="h-4 w-4" />
                {loading ? 'Menyimpan...' : submitLabel}
              </button>
            </div>
          </section>

          {message.text ? <AlertMessage type={message.type} text={message.text} /> : null}

          <section data-ui="card" className="rounded-2xl border bg-white p-5">
            <h4 className="mb-5 font-serif font-semibold text-primary-900">{resolvedFormTitle}</h4>

            <form id="admin-account-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <InputField
                  label="Nama"
                  name="name"
                  value={form.name}
                  onChange={update}
                  placeholder={`Nama lengkap ${entityName}`}
                />
                <InputField
                  label="Email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={update}
                  placeholder="nama@email.com"
                />
                {withPhone ? (
                  <InputField
                    label="No. HP"
                    name="phone"
                    value={form.phone}
                    onChange={update}
                    required={false}
                    placeholder="628xxxxxxxxxx"
                  />
                ) : (
                  <div className="hidden md:block" />
                )}
                {withAddress ? (
                  <InputField
                    label="Alamat"
                    name="address"
                    value={form.address}
                    onChange={update}
                    required={false}
                    placeholder={`Alamat ${entityName}`}
                  />
                ) : (
                  <div className="hidden md:block" />
                )}
                <PasswordInput
                  label="Password"
                  name="password"
                  value={form.password}
                  onChange={update}
                  isVisible={showPassword}
                  onToggle={() => setShowPassword((prev) => !prev)}
                  placeholder="Masukkan password"
                />
                <PasswordInput
                  label="Konfirmasi Password"
                  name="password_confirmation"
                  value={form.password_confirmation}
                  onChange={update}
                  isVisible={showPasswordConfirm}
                  onToggle={() => setShowPasswordConfirm((prev) => !prev)}
                  placeholder="Ulangi password"
                />
              </div>

              <label className="inline-flex items-center gap-3 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={update}
                  className="h-4 w-4 rounded border-slate-300 text-primary-700 focus:ring-primary-500"
                />
                Akun aktif
              </label>
            </form>
          </section>
        </>
      )}
    </section>
  )
}

function AlertMessage({ type, text }) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 text-sm ${
        type === 'success'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-rose-200 bg-rose-50 text-rose-700'
      }`}
    >
      {text}
    </div>
  )
}

function InputField({ label, name, value, onChange, type = 'text', required = true, placeholder = '' }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base text-slate-700 outline-none transition focus:border-primary-300 focus:ring-2 focus:ring-primary-100"
      />
    </div>
  )
}

function PasswordInput({ label, name, value, onChange, isVisible, onToggle, placeholder }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={isVisible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          required
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 text-base text-slate-700 outline-none transition focus:border-primary-300 focus:ring-2 focus:ring-primary-100"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute inset-y-0 right-0 inline-flex items-center px-4 text-slate-500 hover:text-primary-700"
          aria-label={isVisible ? 'Sembunyikan password' : 'Lihat password'}
        >
          {isVisible ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
        </button>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const active = status === 'aktif'

  return (
    <span className={`admin-account-status ${active ? 'admin-account-status-active' : 'admin-account-status-inactive'}`}>
      {active ? 'Aktif' : 'Nonaktif'}
    </span>
  )
}

function PlusIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  )
}

function BackIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

function SaveIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 6a2 2 0 0 1 2-2h9l5 5v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Z" />
      <path d="M14 4v4H8V4" />
      <path d="M8 20v-6h8v6" />
    </svg>
  )
}

function TrashIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="m19 6-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  )
}

function EyeIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 3l18 18" />
      <path d="M9.9 4.8A10.4 10.4 0 0 1 12 5c6.3 0 10 7 10 7a18 18 0 0 1-3.2 4.1" />
      <path d="M6.2 6.3C3.6 8 2 12 2 12s3.7 7 10 7c1.6 0 3-.4 4.2-1" />
      <path d="M14.1 14.1A3 3 0 0 1 9.9 9.9" />
    </svg>
  )
}
