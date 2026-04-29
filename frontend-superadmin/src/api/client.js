import axios from 'axios'

const DEFAULT_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 10000)
const normalizeBaseUrl = (value, fallback) => String(value ?? fallback).trim().replace(/\/+$/, '')
const INTERNAL_BACKEND_ENABLED =
  String(import.meta.env.VITE_ENABLE_INTERNAL_BACKEND ?? 'false').toLowerCase() === 'true'
const MARKETING_API_BASE_URL = normalizeBaseUrl(
  import.meta.env.VITE_MARKETING_API_BASE_URL,
  'http://127.0.0.1:8001/api',
)
const INTERNAL_API_BASE_URL = normalizeBaseUrl(
  import.meta.env.VITE_INTERNAL_API_BASE_URL,
  MARKETING_API_BASE_URL,
)
const ACTIVE_BACKEND_LABEL = INTERNAL_BACKEND_ENABLED
  ? 'backend marketing dan backend internal'
  : 'backend marketing'

const INTERNAL_DASHBOARD_STATS_PLACEHOLDER = {
  total_tugas: 0,
  total_proyek: 0,
  total_laporan_mingguan: 0,
  target_tercapai: 0,
  top_proyek_progress: [],
  upcoming_deadline: [],
  recent_tasks: [],
  __placeholder: true,
}

const TOKEN_KEYS = {
  marketing: 'superadmin_token_marketing',
  internal: 'superadmin_token_internal',
}
const LEGACY_TOKEN_KEY = 'superadmin_token'

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

const toFiniteNumber = (value) => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }

  if (typeof value === 'string') {
    const cleaned = value
      .replace(/\s+/g, '')
      .replace(/,/g, '.')
      .replace(/[^0-9.-]/g, '')

    if (!cleaned) return null
    const parsed = Number(cleaned)
    return Number.isFinite(parsed) ? parsed : null
  }

  return null
}

const getValueByPath = (source, path) => {
  if (!isObject(source)) return undefined
  return String(path)
    .split('.')
    .reduce((acc, key) => (isObject(acc) ? acc[key] : undefined), source)
}

const pickMetricNumber = (sources, keys, fallbackValue = 0) => {
  for (const source of sources) {
    if (!isObject(source)) continue

    for (const key of keys) {
      const value = getValueByPath(source, key)
      if (value === undefined || value === null) continue

      const numeric = toFiniteNumber(value)
      if (numeric !== null) return numeric
    }
  }

  return fallbackValue
}

const collectMetricNumbers = (sources, keys) => {
  const values = []

  sources.forEach((source) => {
    const value = pickMetricNumber([source], keys, null)
    if (value !== null) values.push(value)
  })

  return values
}

const createApiClient = (baseURL, tokenKey) => {
  const instance = axios.create({
    baseURL,
    timeout: DEFAULT_TIMEOUT,
    headers: {
      Accept: 'application/json',
    },
  })

  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem(tokenKey)

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  })

  return instance
}

const marketingApi = createApiClient(MARKETING_API_BASE_URL, TOKEN_KEYS.marketing)
const internalApi = createApiClient(INTERNAL_API_BASE_URL, TOKEN_KEYS.internal)

// Backward compatibility for existing components that still import `api`.
const api = marketingApi

const normalizePayload = (raw) => {
  if (!isObject(raw)) return {}
  if (isObject(raw.data)) return raw.data
  return raw
}

const normalizeAuthPayload = (raw) => {
  const payload = normalizePayload(raw)
  return {
    access_token: payload.access_token ?? payload.token ?? null,
    user: isObject(payload.user) ? payload.user : null,
    raw: payload,
  }
}

const createDualBackendError = (message, details) => {
  const error = new Error(message)
  error.code = 'DUAL_BACKEND_REQUEST_FAILED'
  error.details = details
  return error
}

const runBothStrict = async (requestFactory, message) => {
  if (!INTERNAL_BACKEND_ENABLED) {
    try {
      const marketing = await requestFactory(marketingApi, 'marketing')
      return {
        marketing,
        internal: null,
      }
    } catch (error) {
      throw createDualBackendError(message, {
        marketing: error,
        internal: null,
      })
    }
  }

  const [marketingResult, internalResult] = await Promise.allSettled([
    requestFactory(marketingApi, 'marketing'),
    requestFactory(internalApi, 'internal'),
  ])

  if (marketingResult.status === 'rejected' || internalResult.status === 'rejected') {
    throw createDualBackendError(message, {
      marketing: marketingResult.status === 'rejected' ? marketingResult.reason : null,
      internal: internalResult.status === 'rejected' ? internalResult.reason : null,
    })
  }

  return {
    marketing: marketingResult.value,
    internal: internalResult.value,
  }
}

const mergeUsers = (marketingUser, internalUser) => {
  if (!marketingUser && !internalUser) return null

  return {
    ...(internalUser ?? {}),
    ...(marketingUser ?? {}),
    sources: {
      marketing: marketingUser ?? null,
      internal: internalUser ?? null,
    },
  }
}

const readStoredTokens = () => {
  const marketing = localStorage.getItem(TOKEN_KEYS.marketing)
  const internal = localStorage.getItem(TOKEN_KEYS.internal)

  if (!marketing && !internal) {
    const legacyToken = localStorage.getItem(LEGACY_TOKEN_KEY)
    if (legacyToken) {
      return {
        marketing: legacyToken,
        internal: null,
      }
    }
  }

  return {
    marketing: marketing ?? null,
    internal: internal ?? null,
  }
}

const saveStoredTokens = ({ marketing, internal }) => {
  if (marketing) {
    localStorage.setItem(TOKEN_KEYS.marketing, marketing)
  } else {
    localStorage.removeItem(TOKEN_KEYS.marketing)
  }

  if (internal) {
    localStorage.setItem(TOKEN_KEYS.internal, internal)
  } else {
    localStorage.removeItem(TOKEN_KEYS.internal)
  }

  localStorage.removeItem(LEGACY_TOKEN_KEY)
}

const clearStoredTokens = () => {
  localStorage.removeItem(TOKEN_KEYS.marketing)
  localStorage.removeItem(TOKEN_KEYS.internal)
  localStorage.removeItem(LEGACY_TOKEN_KEY)
}

const hasCompleteSessionByMode = (tokens) =>
  INTERNAL_BACKEND_ENABLED ? Boolean(tokens?.marketing && tokens?.internal) : Boolean(tokens?.marketing)

const normalizeDomainStatsPayload = (raw, domain) => {
  const payload = normalizePayload(raw)
  const selected = payload?.[domain]

  if (isObject(selected)) return selected

  if (isObject(payload.stats) && isObject(payload.stats[domain])) {
    return payload.stats[domain]
  }

  if (isObject(payload.payload) && isObject(payload.payload[domain])) {
    return payload.payload[domain]
  }

  return payload
}

const sumMetricAcrossSources = (sources, keys) =>
  sources.reduce((sum, source) => sum + pickMetricNumber([source], keys, 0), 0)

const buildCombinedStats = (marketing, internal) => {
  const sources = [marketing, internal]
  const totalPerumahanFromDirectMetric = sumMetricAcrossSources(sources, [
    'total_perumahan',
    'jumlah_perumahan',
    'total_housing',
  ])
  const totalPerumahanFromCategoryMetric = sumMetricAcrossSources(sources, [
    'total_perumahan_subsidi',
  ]) +
    sumMetricAcrossSources(sources, ['total_perumahan_komersil', 'total_perumahan_komersial']) +
    sumMetricAcrossSources(sources, ['total_perumahan_townhouse'])

  const targetValues = collectMetricNumbers(sources, [
    'target_tercapai',
    'target_achievement',
    'target_achieved',
    'target_percent',
  ])

  const targetTercapai =
    targetValues.length === 0
      ? 0
      : targetValues.every((value) => value >= 0 && value <= 100)
        ? Number((targetValues.reduce((sum, value) => sum + value, 0) / targetValues.length).toFixed(1))
        : targetValues.reduce((sum, value) => sum + value, 0)

  return {
    total_booking: sumMetricAcrossSources(sources, ['total_booking', 'booking_total', 'jumlah_booking']),
    total_perumahan:
      totalPerumahanFromDirectMetric > 0 ? totalPerumahanFromDirectMetric : totalPerumahanFromCategoryMetric,
    total_tugas: sumMetricAcrossSources(sources, ['total_tugas', 'jumlah_tugas', 'total_tasks']),
    total_proyek: sumMetricAcrossSources(sources, ['total_proyek', 'jumlah_proyek', 'total_projects']),
    total_laporan_mingguan: sumMetricAcrossSources(sources, [
      'total_laporan_mingguan',
      'laporan_mingguan',
      'weekly_reports',
    ]),
    target_tercapai: targetTercapai,
  }
}

const shouldMirrorMarketingAsInternal = (marketingPayload) =>
  isObject(marketingPayload) &&
  [
    'total_tugas',
    'total_proyek',
    'total_laporan_mingguan',
    'tren_kinerja_mingguan',
    'progress_tugas_mingguan',
  ].some((key) => marketingPayload[key] !== undefined)

const loginToBothBackends = async (payload) => {
  const responses = await runBothStrict(
    (client) => client.post('/auth/login', payload).then((response) => response.data),
    'Login ke salah satu backend gagal.',
  )

  const marketingSession = normalizeAuthPayload(responses.marketing)
  const internalSession = responses.internal
    ? normalizeAuthPayload(responses.internal)
    : { access_token: null, user: null, raw: {} }

  if (!marketingSession.access_token || (INTERNAL_BACKEND_ENABLED && !internalSession.access_token)) {
    throw createDualBackendError('Format respons login backend tidak valid.', {
      marketing: marketingSession.raw,
      internal: internalSession.raw,
    })
  }

  return {
    tokens: {
      marketing: marketingSession.access_token,
      internal: internalSession.access_token,
    },
    user: mergeUsers(marketingSession.user, internalSession.user),
    users: {
      marketing: marketingSession.user,
      internal: internalSession.user,
    },
  }
}

const logoutFromBothBackends = async () => {
  if (!INTERNAL_BACKEND_ENABLED) {
    await Promise.allSettled([marketingApi.post('/auth/logout')])
    return
  }

  await Promise.allSettled([marketingApi.post('/auth/logout'), internalApi.post('/auth/logout')])
}

const fetchUsersFromBothBackends = async () => {
  const responses = await runBothStrict(
    (client) => client.get('/auth/me').then((response) => response.data),
    'Gagal mengambil profil pengguna dari salah satu backend.',
  )

  const marketingPayload = normalizePayload(responses.marketing)
  const internalPayload = normalizePayload(responses.internal)

  const marketingUser = isObject(marketingPayload.user) ? marketingPayload.user : null
  const internalUser = isObject(internalPayload.user) ? internalPayload.user : null

  return {
    user: mergeUsers(marketingUser, internalUser),
    users: {
      marketing: marketingUser,
      internal: internalUser,
    },
  }
}

const fetchDashboardStatsFromBothBackends = async () => {
  let marketingRaw
  let internalRaw = null

  try {
    const response = await marketingApi.get('/admin/dashboard/stats')
    marketingRaw = response.data
  } catch (error) {
    throw createDualBackendError('Gagal mengambil statistik dashboard marketing.', {
      marketing: error,
      internal: null,
    })
  }

  if (INTERNAL_BACKEND_ENABLED) {
    try {
      const response = await internalApi.get('/admin/dashboard/stats')
      internalRaw = response.data
    } catch {
      // Keep dashboard resilient when internal backend is temporarily unavailable.
      internalRaw = null
    }
  }

  const marketing = normalizeDomainStatsPayload(marketingRaw, 'marketing')
  const internalFromApi = internalRaw
    ? {
        ...INTERNAL_DASHBOARD_STATS_PLACEHOLDER,
        ...normalizeDomainStatsPayload(internalRaw, 'internal'),
      }
    : { ...INTERNAL_DASHBOARD_STATS_PLACEHOLDER }

  const internal =
    !INTERNAL_BACKEND_ENABLED && shouldMirrorMarketingAsInternal(marketing)
      ? {
          ...INTERNAL_DASHBOARD_STATS_PLACEHOLDER,
          ...marketing,
        }
      : internalFromApi

  return {
    marketing,
    internal,
    combined: buildCombinedStats(marketing, internal),
  }
}

const updateProfileOnBothBackends = async (payload) => {
  const responses = await runBothStrict(
    (client) => client.put('/auth/me', payload).then((response) => response.data),
    'Gagal memperbarui profil di salah satu backend.',
  )

  const marketingPayload = normalizePayload(responses.marketing)
  const internalPayload = normalizePayload(responses.internal)

  return {
    user: mergeUsers(marketingPayload.user, internalPayload.user),
    users: {
      marketing: marketingPayload.user ?? null,
      internal: internalPayload.user ?? null,
    },
    messages: {
      marketing: marketingPayload.message ?? null,
      internal: internalPayload.message ?? null,
    },
  }
}

const updatePasswordOnBothBackends = (payload) =>
  runBothStrict(
    (client) => client.put('/auth/password', payload).then((response) => response.data),
    'Gagal memperbarui password di salah satu backend.',
  )

const extractErrorMessage = (error, fallbackMessage) => {
  if (!error) return fallbackMessage
  return error.response?.data?.message ?? error.message ?? fallbackMessage
}

const formatDualBackendError = (error, fallbackMessage) => {
  if (error?.code !== 'DUAL_BACKEND_REQUEST_FAILED' || !isObject(error.details)) {
    return extractErrorMessage(error, fallbackMessage)
  }

  const detailParts = ['marketing', 'internal']
    .filter((backend) => error.details[backend])
    .map((backend) => {
      const label = backend === 'marketing' ? 'Backend Marketing' : 'Backend Internal'
      const message = extractErrorMessage(error.details[backend], 'Request gagal.')
      return `${label}: ${message}`
    })

  if (detailParts.length === 0) {
    return fallbackMessage
  }

  return detailParts.join(' | ')
}

const getBackendModeLabel = () => (INTERNAL_BACKEND_ENABLED ? 'dual-backend' : 'single-backend')

const getTimeoutErrorMessage = () =>
  `Timeout ke ${ACTIVE_BACKEND_LABEL}. Pastikan URL pada file .env aktif dan bisa diakses.`

const getLoginErrorMessage = () =>
  `Login gagal. Pastikan ${ACTIVE_BACKEND_LABEL} bisa diakses.`

const getProfileUpdateSuccessMessage = () =>
  INTERNAL_BACKEND_ENABLED
    ? 'Profil berhasil diperbarui di backend marketing dan internal.'
    : 'Profil berhasil diperbarui di backend marketing.'

const getProfileUpdateErrorMessage = () =>
  INTERNAL_BACKEND_ENABLED
    ? 'Gagal menyimpan profil di backend marketing/internal. Silakan coba lagi.'
    : 'Gagal menyimpan profil di backend marketing. Silakan coba lagi.'

const getPasswordUpdateSuccessMessage = () =>
  INTERNAL_BACKEND_ENABLED
    ? 'Password berhasil diperbarui di dua backend.'
    : 'Password berhasil diperbarui di backend marketing.'

const getPasswordUpdateErrorMessage = () =>
  INTERNAL_BACKEND_ENABLED
    ? 'Gagal memperbarui password di backend marketing/internal. Periksa data lalu coba lagi.'
    : 'Gagal memperbarui password di backend marketing. Periksa data lalu coba lagi.'

export {
  MARKETING_API_BASE_URL,
  INTERNAL_API_BASE_URL,
  INTERNAL_BACKEND_ENABLED,
  ACTIVE_BACKEND_LABEL,
  TOKEN_KEYS,
  LEGACY_TOKEN_KEY,
  api,
  marketingApi,
  internalApi,
  readStoredTokens,
  saveStoredTokens,
  clearStoredTokens,
  hasCompleteSessionByMode as hasCompleteSession,
  mergeUsers,
  loginToBothBackends,
  logoutFromBothBackends,
  fetchUsersFromBothBackends,
  fetchDashboardStatsFromBothBackends,
  updateProfileOnBothBackends,
  updatePasswordOnBothBackends,
  extractErrorMessage,
  formatDualBackendError,
  getBackendModeLabel,
  getTimeoutErrorMessage,
  getLoginErrorMessage,
  getProfileUpdateSuccessMessage,
  getProfileUpdateErrorMessage,
  getPasswordUpdateSuccessMessage,
  getPasswordUpdateErrorMessage,
}
