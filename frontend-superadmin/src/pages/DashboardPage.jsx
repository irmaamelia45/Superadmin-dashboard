import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  INTERNAL_BACKEND_ENABLED,
  fetchDashboardStatsFromBothBackends,
  formatDualBackendError,
} from '../api/client.js'
import StatCard from '../components/StatCard.jsx'

const PIE_COLORS = ['#20b584', '#2c4f93', '#f1a30a', '#ef4444', '#7c3aed', '#0ea5e9']
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const SALES_SERIES = [
  { key: 'komersil', label: 'Komersil', color: '#14b88a' },
  { key: 'subsidi', label: 'Subsidi', color: '#3a5798' },
  { key: 'townhouse', label: 'Townhouse', color: '#f4a300' },
]
const BOOKING_STATUS_CONFIG = [
  { key: 'menunggu', label: 'Menunggu', color: '#f59e0b' },
  { key: 'disetujui', label: 'Disetujui', color: '#10b981' },
  { key: 'ditolak', label: 'Ditolak', color: '#ef4444' },
  { key: 'selesai', label: 'Selesai', color: '#2563eb' },
  { key: 'dibatalkan', label: 'Dibatalkan', color: '#64748b' },
]
const UNIT_STATUS_CONFIG = [
  { key: 'tersedia', label: 'Tersedia', color: '#10b981' },
  { key: 'terbooking', label: 'Terbooking', color: '#ef4444' },
  { key: 'proses_booking', label: 'Proses Booking', color: '#f59e0b' },
]
const HOUSING_CATEGORY_CONFIG = [
  { key: 'subsidi', label: 'Perumahan Subsidi' },
  { key: 'komersil', label: 'Perumahan Komersil' },
  { key: 'townhouse', label: 'Townhouse' },
  { key: 'lainnya', label: 'Lainnya' },
]
const INTERNAL_PROJECT_STATUS_CONFIG = [
  { key: 'aktif', label: 'Aktif', color: '#20b584' },
  { key: 'selesai', label: 'Selesai', color: '#2c4f93' },
  { key: 'tertunda', label: 'Tertunda', color: '#f1a30a' },
]
const INTERNAL_PROJECT_DISTRIBUTION_CONFIG = [
  { key: 'perencanaan', label: 'Perencanaan', color: '#4f7cf7' },
  { key: 'dalam_pengerjaan', label: 'Dalam Pengerjaan', color: '#20b584' },
  { key: 'tertunda', label: 'Tertunda', color: '#f1a30a' },
  { key: 'selesai', label: 'Selesai', color: '#2c4f93' },
]
const WEEKLY_TASK_CHART_COLOR = '#5068a3'
const WEEKLY_TASK_AREA_FILL = '#d8dde7'
const WEEKLY_REPORT_CHART_COLOR = '#b6a062'
const INTERNAL_PROGRESS_COLOR = '#3f7edb'
const INTERNAL_REALIZATION_COLOR = '#35b67a'

const fallback = {
  combined: {
    total_booking: 0,
    total_perumahan: 0,
    total_tugas: 0,
    total_proyek: 0,
    total_laporan_mingguan: 0,
    target_tercapai: 0,
  },
  marketing: {},
  internal: {},
}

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
  if (!source || typeof source !== 'object') return undefined
  return String(path)
    .split('.')
    .reduce((acc, key) => (acc && typeof acc === 'object' ? acc[key] : undefined), source)
}

const pickMetricNumber = (sources, keys, fallbackValue = 0) => {
  for (const source of sources) {
    if (!source || typeof source !== 'object') continue

    for (const key of keys) {
      const value = getValueByPath(source, key)
      if (value === undefined || value === null) continue

      const numeric = toFiniteNumber(value)
      if (numeric !== null) return numeric
    }
  }

  return fallbackValue
}

const formatPercent = (value) => {
  const numeric = toFiniteNumber(value)
  if (numeric === null) return '0%'

  const normalized = Math.max(0, Math.min(100, numeric))
  const rounded = Number.isInteger(normalized) ? normalized : Number(normalized.toFixed(1))
  return `${rounded}%`
}

const categoryAlias = {
  komersil: 'komersil',
  komersial: 'komersil',
  commercial: 'komersil',
  subsidi: 'subsidi',
  subsidy: 'subsidi',
  townhouse: 'townhouse',
}

const normalizeCategory = (value) => {
  if (!value) return ''
  const raw = String(value).trim().toLowerCase()
  return categoryAlias[raw] ?? ''
}

const normalizeMonth = (value) => {
  if (value === null || value === undefined) return ''
  const raw = String(value).trim().toLowerCase()

  const monthAlias = {
    jan: 'Jan',
    januari: 'Jan',
    january: 'Jan',
    feb: 'Feb',
    februari: 'Feb',
    february: 'Feb',
    mar: 'Mar',
    maret: 'Mar',
    march: 'Mar',
    apr: 'Apr',
    april: 'Apr',
    mei: 'May',
    may: 'May',
    jun: 'Jun',
    juni: 'Jun',
    june: 'Jun',
    jul: 'Jul',
    juli: 'Jul',
    july: 'Jul',
    agu: 'Aug',
    agt: 'Aug',
    agustus: 'Aug',
    aug: 'Aug',
    august: 'Aug',
    sep: 'Sep',
    september: 'Sep',
    okt: 'Oct',
    october: 'Oct',
    oct: 'Oct',
    nov: 'Nov',
    november: 'Nov',
    des: 'Dec',
    desember: 'Dec',
    december: 'Dec',
    dec: 'Dec',
  }

  if (monthAlias[raw]) return monthAlias[raw]

  const asNumber = Number(raw)
  if (!Number.isNaN(asNumber) && asNumber >= 1 && asNumber <= 12) {
    return MONTH_LABELS[asNumber - 1]
  }

  return ''
}

const readCategoryTotals = (item) => ({
  komersil: Number(
    item.komersil ??
      item.komersial ??
      item.commercial ??
      item.total_komersil ??
      item.total_komersial ??
      item['Komersil'] ??
      0,
  ),
  subsidi: Number(item.subsidi ?? item.subsidy ?? item.total_subsidi ?? item['Subsidi'] ?? 0),
  townhouse: Number(item.townhouse ?? item.total_townhouse ?? item['Townhouse'] ?? 0),
})

const toMonthlyCategoryData = (raw) => {
  const byMonth = Object.fromEntries(
    MONTH_LABELS.map((month) => [month, { bulan: month, komersil: 0, subsidi: 0, townhouse: 0 }]),
  )

  const mergeMonthRow = (monthLabel, values) => {
    if (!byMonth[monthLabel]) return

    byMonth[monthLabel].komersil += Number(values.komersil ?? 0)
    byMonth[monthLabel].subsidi += Number(values.subsidi ?? 0)
    byMonth[monthLabel].townhouse += Number(values.townhouse ?? 0)
  }

  if (Array.isArray(raw)) {
    raw.forEach((item, index) => {
      if (!item || typeof item !== 'object') return

      const monthLabel = normalizeMonth(item.bulan ?? item.month ?? item.label ?? item.bln ?? index + 1)
      if (!monthLabel) return

      const category = normalizeCategory(item.kategori ?? item.category ?? item.jenis ?? item.type)

      if (category) {
        const values = { komersil: 0, subsidi: 0, townhouse: 0 }
        values[category] = Number(item.total ?? item.value ?? item.jumlah ?? 0)
        mergeMonthRow(monthLabel, values)
        return
      }

      mergeMonthRow(monthLabel, readCategoryTotals(item))
    })
  } else if (raw && typeof raw === 'object') {
    const hasCategoryBuckets = SALES_SERIES.some(({ key }) => raw[key] && typeof raw[key] === 'object')

    if (hasCategoryBuckets) {
      SALES_SERIES.forEach(({ key }) => {
        const bucket = raw[key]
        if (!bucket || typeof bucket !== 'object') return

        Object.entries(bucket).forEach(([month, value]) => {
          const monthLabel = normalizeMonth(month)
          if (!monthLabel) return

          const values = { komersil: 0, subsidi: 0, townhouse: 0 }
          values[key] = Number(value ?? 0)
          mergeMonthRow(monthLabel, values)
        })
      })
    } else {
      Object.entries(raw).forEach(([month, item]) => {
        const monthLabel = normalizeMonth(month)
        if (!monthLabel) return

        if (item && typeof item === 'object') {
          mergeMonthRow(monthLabel, readCategoryTotals(item))
        }
      })
    }
  }

  return MONTH_LABELS.map((month) => byMonth[month])
}

const bookingStatusAlias = {
  menunggu: 'menunggu',
  pending: 'menunggu',
  proses: 'menunggu',
  process: 'menunggu',
  disetujui: 'disetujui',
  approved: 'disetujui',
  diterima: 'disetujui',
  ditolak: 'ditolak',
  rejected: 'ditolak',
  selesai: 'selesai',
  complete: 'selesai',
  completed: 'selesai',
  dibatalkan: 'dibatalkan',
  dibatalin: 'dibatalkan',
  cancel: 'dibatalkan',
  canceled: 'dibatalkan',
  cancelled: 'dibatalkan',
}

const normalizeBookingStatus = (value) => {
  if (!value) return ''
  const raw = String(value).trim().toLowerCase()
  return bookingStatusAlias[raw] ?? ''
}

const toBookingStatusData = (raw) => {
  const totals = Object.fromEntries(BOOKING_STATUS_CONFIG.map((status) => [status.key, 0]))

  const addValue = (statusName, amount) => {
    const key = normalizeBookingStatus(statusName)
    if (!key) return
    totals[key] += Number(amount ?? 0)
  }

  if (Array.isArray(raw)) {
    raw.forEach((item) => {
      if (!item || typeof item !== 'object') return
      addValue(item.status ?? item.name ?? item.label ?? item.key, item.total ?? item.count ?? item.value ?? 0)
    })
  } else if (raw && typeof raw === 'object') {
    Object.entries(raw).forEach(([status, amount]) => {
      if (typeof amount === 'object' && amount !== null) {
        addValue(
          status,
          amount.total ?? amount.count ?? amount.value ?? amount.jumlah ?? amount.booking ?? 0,
        )
        return
      }

      addValue(status, amount)
    })
  }

  return BOOKING_STATUS_CONFIG.map((status) => ({
    name: status.label,
    key: status.key,
    color: status.color,
    value: totals[status.key] ?? 0,
  }))
}

const createBookingStatusData = (totals) =>
  BOOKING_STATUS_CONFIG.map((status) => ({
    name: status.label,
    key: status.key,
    color: status.color,
    value: Number(totals?.[status.key] ?? 0),
  }))

const parseBookingByHousingData = (raw, fallbackAll = []) => {
  const aggregateTotals = Object.fromEntries(BOOKING_STATUS_CONFIG.map((status) => [status.key, 0]))
  const housingMap = new Map()
  let hasRecognizedStatus = false

  const getOrCreateHousing = (name) => {
    const key = toSafeKey(name)
    if (!key) return null

    if (!housingMap.has(key)) {
      housingMap.set(key, {
        key,
        name: String(name).trim(),
        totals: Object.fromEntries(BOOKING_STATUS_CONFIG.map((status) => [status.key, 0])),
      })
    }

    return housingMap.get(key)
  }

  const addBookingValue = (statusName, amount, housingName = '') => {
    const statusKey = normalizeBookingStatus(statusName)
    if (!statusKey) return

    hasRecognizedStatus = true
    const numeric = Number(amount ?? 0)
    if (!Number.isFinite(numeric)) return

    aggregateTotals[statusKey] += numeric

    const housingEntry = getOrCreateHousing(housingName)
    if (!housingEntry) return
    housingEntry.totals[statusKey] += numeric
  }

  const processStatusEntries = (entries, housingName = '') => {
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return

    Object.entries(entries).forEach(([status, amount]) => {
      if (amount && typeof amount === 'object') {
        addBookingValue(
          status,
          amount.total ?? amount.count ?? amount.value ?? amount.jumlah ?? amount.booking ?? 0,
          housingName,
        )
        return
      }

      addBookingValue(status, amount, housingName)
    })
  }

  if (Array.isArray(raw)) {
    raw.forEach((item) => {
      if (!item || typeof item !== 'object') return

      const housingName = item.nama_perumahan ?? item.perumahan ?? item.nama ?? item.housing_name ?? ''
      const statusObject =
        item.status ??
        item.booking_by_status ??
        item.total_booking_berdasarkan_status ??
        item.status_booking ??
        item.booking_status

      if (statusObject && typeof statusObject === 'object' && !Array.isArray(statusObject)) {
        processStatusEntries(statusObject, housingName)
        return
      }

      addBookingValue(
        item.status ?? item.name ?? item.label ?? item.key,
        item.total ?? item.count ?? item.value ?? item.jumlah ?? item.booking ?? 0,
        housingName,
      )
    })
  } else if (raw && typeof raw === 'object') {
    Object.entries(raw).forEach(([key, value]) => {
      if (typeof value === 'number' || typeof value === 'string') {
        addBookingValue(key, value)
        return
      }

      if (!value || typeof value !== 'object' || Array.isArray(value)) return

      const housingName = value.nama_perumahan ?? value.perumahan ?? value.nama ?? key
      const statusObject =
        value.status ??
        value.booking_by_status ??
        value.total_booking_berdasarkan_status ??
        value.status_booking ??
        value.booking_status

      if (statusObject && typeof statusObject === 'object' && !Array.isArray(statusObject)) {
        processStatusEntries(statusObject, housingName)
        return
      }

      processStatusEntries(value, housingName)
    })
  }

  const fallbackData = Array.isArray(fallbackAll)
    ? fallbackAll.map((item) => ({
        name: item.name,
        key: item.key,
        color: item.color,
        value: Number(item.value ?? 0),
      }))
    : []

  const all = hasRecognizedStatus ? createBookingStatusData(aggregateTotals) : fallbackData
  const allTotal = all.reduce((sum, item) => sum + Number(item.value ?? 0), 0)

  const housings = Array.from(housingMap.values())
    .map((housing) => ({
      key: housing.key,
      name: housing.name,
      data: createBookingStatusData(housing.totals),
      total: Object.values(housing.totals).reduce((sum, value) => sum + Number(value ?? 0), 0),
    }))
    .sort((a, b) => a.name.localeCompare(b.name))

  return {
    all,
    allTotal,
    housings,
  }
}

const toLineData = (raw) => {
  if (!raw) return []
  if (Array.isArray(raw)) {
    return raw.map((item, index) => ({
      label: item.label ?? item.minggu ?? item.week ?? `Minggu ${index + 1}`,
      value: Number(item.value ?? item.progress ?? item.score ?? item.total ?? 0),
    }))
  }
  if (typeof raw === 'object') {
    return Object.entries(raw).map(([label, value]) => ({
      label,
      value: Number(value ?? 0),
    }))
  }
  return []
}

const toInternalPerformanceTrendData = (raw) => {
  if (!raw) return []

  const yearLabel = new Date().getFullYear()

  const normalizeWeekLabel = (value, fallbackIndex) => {
    if (value === null || value === undefined || value === '') {
      return `Minggu ${fallbackIndex + 1} - ${yearLabel}`
    }

    const text = String(value).trim()
    const number = Number(text)
    if (!Number.isNaN(number) && Number.isFinite(number)) {
      return `Minggu ${number} - ${yearLabel}`
    }

    return text
  }

  const readProgress = (item) =>
    toFiniteNumber(
      item?.rata_rata_progress ??
        item?.avg_progress ??
        item?.average_progress ??
        item?.progress ??
        item?.value ??
        item?.score ??
        item?.total,
    ) ?? 0

  const readRealization = (item) =>
    toFiniteNumber(
      item?.rata_rata_realisasi ??
        item?.avg_realisasi ??
        item?.average_realization ??
        item?.realisasi ??
        item?.realization ??
        item?.actual ??
        item?.actual_progress,
    ) ?? 0

  if (Array.isArray(raw)) {
    return raw.map((item, index) => ({
      label: normalizeWeekLabel(item?.label ?? item?.minggu ?? item?.week, index),
      progress: readProgress(item),
      realisasi: readRealization(item),
    }))
  }

  if (typeof raw === 'object') {
    return Object.entries(raw).map(([label, value], index) => {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        return {
          label: normalizeWeekLabel(label, index),
          progress: readProgress(value),
          realisasi: readRealization(value),
        }
      }

      return {
        label: normalizeWeekLabel(label, index),
        progress: toFiniteNumber(value) ?? 0,
        realisasi: 0,
      }
    })
  }

  return []
}

const projectStatusAlias = {
  aktif: 'aktif',
  active: 'aktif',
  berjalan: 'aktif',
  perencanaan: 'aktif',
  planning: 'aktif',
  planned: 'aktif',
  plan: 'aktif',
  dikerjakan: 'aktif',
  dalam_pengerjaan: 'aktif',
  proses: 'aktif',
  progress: 'aktif',
  in_progress: 'aktif',
  ongoing: 'aktif',
  selesai: 'selesai',
  completed: 'selesai',
  complete: 'selesai',
  done: 'selesai',
  closed: 'selesai',
  tertunda: 'tertunda',
  pending: 'tertunda',
  ditunda: 'tertunda',
  tunda: 'tertunda',
  on_hold: 'tertunda',
  hold: 'tertunda',
}

const normalizeProjectStatus = (value) => {
  if (!value) return ''
  const raw = String(value).trim().toLowerCase().replace(/\s+/g, '_')
  return projectStatusAlias[raw] ?? ''
}

const toProjectStatusData = (raw) => {
  const totals = Object.fromEntries(INTERNAL_PROJECT_STATUS_CONFIG.map((status) => [status.key, 0]))

  const addStatusValue = (statusName, amount) => {
    const key = normalizeProjectStatus(statusName)
    if (!key) return

    const numeric = toFiniteNumber(amount)
    if (numeric === null) return
    totals[key] += numeric
  }

  if (Array.isArray(raw)) {
    raw.forEach((item) => {
      if (!item || typeof item !== 'object') return
      addStatusValue(item.status ?? item.name ?? item.label ?? item.key, item.value ?? item.total ?? item.count ?? item.jumlah)
    })
  } else if (raw && typeof raw === 'object') {
    Object.entries(raw).forEach(([status, amount]) => {
      if (amount && typeof amount === 'object' && !Array.isArray(amount)) {
        addStatusValue(status, amount.value ?? amount.total ?? amount.count ?? amount.jumlah ?? amount.proyek ?? amount.project)
        return
      }

      addStatusValue(status, amount)
    })
  }

  return INTERNAL_PROJECT_STATUS_CONFIG.map((status) => ({
    key: status.key,
    name: status.label,
    color: status.color,
    value: Number(totals[status.key] ?? 0),
  }))
}

const projectDistributionAlias = {
  perencanaan: 'perencanaan',
  planning: 'perencanaan',
  planned: 'perencanaan',
  plan: 'perencanaan',
  backlog: 'perencanaan',
  dalam_pengerjaan: 'dalam_pengerjaan',
  dikerjakan: 'dalam_pengerjaan',
  aktif: 'dalam_pengerjaan',
  active: 'dalam_pengerjaan',
  proses: 'dalam_pengerjaan',
  progress: 'dalam_pengerjaan',
  in_progress: 'dalam_pengerjaan',
  ongoing: 'dalam_pengerjaan',
  tertunda: 'tertunda',
  pending: 'tertunda',
  ditunda: 'tertunda',
  tunda: 'tertunda',
  on_hold: 'tertunda',
  hold: 'tertunda',
  selesai: 'selesai',
  complete: 'selesai',
  completed: 'selesai',
  done: 'selesai',
  closed: 'selesai',
  finished: 'selesai',
}

const normalizeProjectDistributionStatus = (value) => {
  if (!value) return ''
  const raw = String(value).trim().toLowerCase().replace(/\s+/g, '_')
  return projectDistributionAlias[raw] ?? ''
}

const toProjectDistributionData = (raw) => {
  const totals = Object.fromEntries(INTERNAL_PROJECT_DISTRIBUTION_CONFIG.map((status) => [status.key, 0]))

  const addStatusValue = (statusName, amount) => {
    const key = normalizeProjectDistributionStatus(statusName)
    if (!key) return

    const numeric = toFiniteNumber(amount)
    if (numeric === null) return
    totals[key] += numeric
  }

  const processStatusObject = (entries) => {
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return
    Object.entries(entries).forEach(([status, amount]) => {
      if (amount && typeof amount === 'object' && !Array.isArray(amount)) {
        addStatusValue(
          status,
          amount.value ?? amount.total ?? amount.count ?? amount.jumlah ?? amount.proyek ?? amount.project,
        )
        return
      }

      addStatusValue(status, amount)
    })
  }

  if (Array.isArray(raw)) {
    raw.forEach((item) => {
      if (!item || typeof item !== 'object') return

      const statusName = item.status ?? item.name ?? item.label ?? item.key ?? item.tahap
      if (statusName) {
        addStatusValue(statusName, item.value ?? item.total ?? item.count ?? item.jumlah ?? item.proyek ?? item.project)
        return
      }

      processStatusObject(item)
    })
  } else if (raw && typeof raw === 'object') {
    processStatusObject(raw)
  }

  return INTERNAL_PROJECT_DISTRIBUTION_CONFIG.map((status) => ({
    key: status.key,
    name: status.label,
    color: status.color,
    value: Number(totals[status.key] ?? 0),
  }))
}

const toWeeklyTaskProgressData = (raw) => {
  if (!raw) return []

  const readCompletedValue = (value) =>
    toFiniteNumber(
      value?.tugas_selesai ??
        value?.jumlah_tugas_selesai ??
        value?.completed_tasks ??
        value?.tasks_completed ??
        value?.completed ??
        value?.done ??
        value?.value ??
        value?.total ??
        value?.jumlah,
    )

  const readReportValue = (value) =>
    toFiniteNumber(
      value?.laporan_terkirim ??
        value?.jumlah_laporan_terkirim ??
        value?.laporan_mingguan_terkirim ??
        value?.reports_sent ??
        value?.submitted_reports,
    )

  if (Array.isArray(raw)) {
    return raw.map((item, index) => ({
      label: item.label ?? item.minggu ?? item.week ?? `Minggu ${index + 1}`,
      tugas_selesai: readCompletedValue(item) ?? 0,
      laporan_terkirim: readReportValue(item) ?? 0,
    }))
  }

  if (typeof raw === 'object') {
    return Object.entries(raw).map(([label, value]) => {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        return {
          label,
          tugas_selesai: readCompletedValue(value) ?? 0,
          laporan_terkirim: readReportValue(value) ?? 0,
        }
      }

      return {
        label,
        tugas_selesai: toFiniteNumber(value) ?? 0,
        laporan_terkirim: 0,
      }
    })
  }

  return []
}

const unitStatusAlias = {
  tersedia: 'tersedia',
  available: 'tersedia',
  kosong: 'tersedia',
  ready: 'tersedia',
  terbooking: 'terbooking',
  booked: 'terbooking',
  booking: 'terbooking',
  terjual: 'terbooking',
  sold: 'terbooking',
  proses_booking: 'proses_booking',
  proses: 'proses_booking',
  pending: 'proses_booking',
  process: 'proses_booking',
  diproses: 'proses_booking',
  menunggu: 'proses_booking',
}

const housingCategoryAlias = {
  subsidi: 'subsidi',
  perumahan_subsidi: 'subsidi',
  komersil: 'komersil',
  komersial: 'komersil',
  perumahan_komersil: 'komersil',
  perumahan_komersial: 'komersil',
  commercial: 'komersil',
  townhouse: 'townhouse',
}

const normalizeUnitStatus = (value) => {
  if (!value) return ''
  const raw = String(value).trim().toLowerCase().replace(/\s+/g, '_')
  return unitStatusAlias[raw] ?? ''
}

const normalizeHousingCategory = (value) => {
  if (!value) return 'lainnya'
  const raw = String(value).trim().toLowerCase().replace(/\s+/g, '_')
  return housingCategoryAlias[raw] ?? 'lainnya'
}

const toSafeKey = (value) =>
  String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const createUnitStatusData = (totals) =>
  UNIT_STATUS_CONFIG.map((status) => ({
    key: status.key,
    name: status.label,
    color: status.color,
    value: Number(totals?.[status.key] ?? 0),
  }))

const parseUnitHousingData = (raw) => {
  const aggregateTotals = Object.fromEntries(UNIT_STATUS_CONFIG.map((status) => [status.key, 0]))
  const housingMap = new Map()

  const getOrCreateHousing = (name, category) => {
    const key = toSafeKey(name)
    if (!key) return null

    if (!housingMap.has(key)) {
      housingMap.set(key, {
        key,
        name: String(name).trim(),
        category,
        totals: Object.fromEntries(UNIT_STATUS_CONFIG.map((status) => [status.key, 0])),
      })
    }

    const entry = housingMap.get(key)
    if (entry && entry.category === 'lainnya' && category !== 'lainnya') {
      entry.category = category
    }

    return entry
  }

  const addStatusValue = (statusName, amount, housingName = '', housingCategory = 'lainnya') => {
    const statusKey = normalizeUnitStatus(statusName)
    if (!statusKey) return

    const numeric = Number(amount ?? 0)
    if (!Number.isFinite(numeric)) return

    aggregateTotals[statusKey] += numeric

    const housingEntry = getOrCreateHousing(housingName, housingCategory)
    if (!housingEntry) return
    housingEntry.totals[statusKey] += numeric
  }

  const processStatusEntries = (entries, housingName = '', housingCategory = 'lainnya') => {
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return
    Object.entries(entries).forEach(([status, value]) => {
      addStatusValue(status, value, housingName, housingCategory)
    })
  }

  if (Array.isArray(raw)) {
    raw.forEach((item) => {
      if (!item || typeof item !== 'object') return

      const housingName = item.nama_perumahan ?? item.perumahan ?? item.nama ?? ''
      const housingCategory = normalizeHousingCategory(
        item.kategori_perumahan ??
          item.kategori ??
          item.jenis_perumahan ??
          item.tipe_perumahan ??
          item.category ??
          item.type,
      )
      const statusObject = item.status ?? item.unit_by_status ?? item.status_unit ?? null

      if (statusObject && typeof statusObject === 'object' && !Array.isArray(statusObject)) {
        processStatusEntries(statusObject, housingName, housingCategory)
        return
      }

      // Support payload with direct status fields in each housing row, e.g.
      // { nama_perumahan, kategori_perumahan, tersedia, terbooking, proses_booking }.
      const directStatusEntries = Object.entries(item).filter(([statusName]) =>
        Boolean(normalizeUnitStatus(statusName)),
      )
      if (directStatusEntries.length > 0) {
        directStatusEntries.forEach(([statusName, amount]) => {
          addStatusValue(statusName, amount, housingName, housingCategory)
        })
        return
      }

      addStatusValue(
        item.status ?? item.label ?? item.name ?? item.key,
        item.total ?? item.value ?? item.count ?? item.jumlah ?? 0,
        housingName,
        housingCategory,
      )
    })
  } else if (raw && typeof raw === 'object') {
    Object.entries(raw).forEach(([key, value]) => {
      if (typeof value === 'number' || typeof value === 'string') {
        addStatusValue(key, value)
        return
      }

      if (!value || typeof value !== 'object' || Array.isArray(value)) return

      const housingName = value.nama_perumahan ?? value.perumahan ?? value.nama ?? key
      const housingCategory = normalizeHousingCategory(
        value.kategori_perumahan ??
          value.kategori ??
          value.jenis_perumahan ??
          value.tipe_perumahan ??
          value.category ??
          value.type,
      )

      const statusObject = value.status ?? value.unit_by_status ?? value.status_unit
      if (statusObject && typeof statusObject === 'object' && !Array.isArray(statusObject)) {
        processStatusEntries(statusObject, housingName, housingCategory)
        return
      }

      processStatusEntries(value, housingName, housingCategory)
    })
  }

  const categoryLabelMap = Object.fromEntries(HOUSING_CATEGORY_CONFIG.map((item) => [item.key, item.label]))
  const categoryOrderMap = Object.fromEntries(HOUSING_CATEGORY_CONFIG.map((item, index) => [item.key, index]))

  const housings = Array.from(housingMap.values())
    .map((housing) => ({
      key: housing.key,
      name: housing.name,
      category: housing.category,
      categoryLabel: categoryLabelMap[housing.category] ?? categoryLabelMap.lainnya,
      data: createUnitStatusData(housing.totals),
      total: Object.values(housing.totals).reduce((sum, value) => sum + Number(value ?? 0), 0),
    }))
    .sort((a, b) => {
      const categoryDiff = (categoryOrderMap[a.category] ?? 999) - (categoryOrderMap[b.category] ?? 999)
      if (categoryDiff !== 0) return categoryDiff
      return a.name.localeCompare(b.name)
    })

  const groups = HOUSING_CATEGORY_CONFIG.map((category) => ({
    key: category.key,
    label: category.label,
    items: housings.filter((housing) => housing.category === category.key),
  }))

  return {
    all: createUnitStatusData(aggregateTotals),
    allTotal: Object.values(aggregateTotals).reduce((sum, value) => sum + Number(value ?? 0), 0),
    housings,
    groups,
  }
}

const toArray = (raw) => (Array.isArray(raw) ? raw : [])

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const media = window.matchMedia(query)
    const handleChange = () => setMatches(media.matches)

    handleChange()
    media.addEventListener('change', handleChange)

    return () => media.removeEventListener('change', handleChange)
  }, [query])

  return matches
}

function useElementSize() {
  const ref = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const updateSize = () => {
      const rect = node.getBoundingClientRect()
      setSize({
        width: Math.floor(rect.width),
        height: Math.floor(rect.height),
      })
    }

    updateSize()

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateSize)
      return () => window.removeEventListener('resize', updateSize)
    }

    const observer = new ResizeObserver(updateSize)
    observer.observe(node)

    return () => observer.disconnect()
  }, [])

  return [ref, size]
}

function PieChartFrame({ children, className }) {
  const [frameRef, frameSize] = useElementSize()
  const chartSize = Math.max(120, Math.min(frameSize.width, frameSize.height || frameSize.width))

  return (
    <div ref={frameRef} className={className}>
      {frameSize.width > 0 ? (
        <PieChart width={chartSize} height={chartSize} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          {children}
        </PieChart>
      ) : null}
    </div>
  )
}

function ChartFrame({ children, className }) {
  const [frameRef, frameSize] = useElementSize()

  return (
    <div ref={frameRef} className={className}>
      {frameSize.width > 0 && frameSize.height > 0 ? children(frameSize) : null}
    </div>
  )
}

function SectionTitle({ title, description }) {
  return (
    <div className="mb-4 sm:mb-5">
      <h3 className="font-serif text-lg font-semibold leading-tight text-primary-900 sm:text-xl lg:text-[22px]">{title}</h3>
      {description ? <p className="mt-1 max-w-3xl text-[13px] leading-6 text-slate-500 sm:text-sm lg:text-base">{description}</p> : null}
    </div>
  )
}

export default function DashboardPage() {
  const [payload, setPayload] = useState(fallback)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedBookingFilter, setSelectedBookingFilter] = useState('all')
  const [isBookingFilterOpen, setIsBookingFilterOpen] = useState(false)
  const [selectedHousing, setSelectedHousing] = useState('all')
  const [isHousingFilterOpen, setIsHousingFilterOpen] = useState(false)
  const bookingFilterRef = useRef(null)
  const housingFilterRef = useRef(null)
  const isMobileChart = useMediaQuery('(max-width: 640px)')
  const marketingPie = isMobileChart
    ? { inner: 42, outer: 60, labelFont: 10, valueFont: 24, strokeWidth: 1 }
    : { inner: 78, outer: 108, labelFont: 15, valueFont: 44, strokeWidth: 2 }
  const internalPie = isMobileChart
    ? { inner: 40, outer: 58, labelFont: 10, valueFont: 23, strokeWidth: 1 }
    : { inner: 76, outer: 106, labelFont: 14, valueFont: 36, strokeWidth: 2 }
  const chartTickFont = isMobileChart ? 10 : 12
  const salesChartMargin = isMobileChart
    ? { top: 8, right: 4, left: -22, bottom: 0 }
    : { top: 4, right: 10, left: 0, bottom: 0 }
  const trendChartMargin = isMobileChart
    ? { top: 8, right: 4, left: -24, bottom: 0 }
    : { top: 8, right: 10, left: -12, bottom: 0 }

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await fetchDashboardStatsFromBothBackends()
        setPayload({
          combined: data.combined ?? fallback.combined,
          marketing: data.marketing ?? {},
          internal: data.internal ?? {},
        })
      } catch (requestError) {
        setError(
          formatDualBackendError(
            requestError,
            INTERNAL_BACKEND_ENABLED
              ? 'Gagal mengambil data dashboard dari backend marketing/internal.'
              : 'Gagal mengambil data dashboard dari backend marketing.',
          ),
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (housingFilterRef.current && !housingFilterRef.current.contains(event.target)) {
        setIsHousingFilterOpen(false)
      }
      if (bookingFilterRef.current && !bookingFilterRef.current.contains(event.target)) {
        setIsBookingFilterOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const marketingMonthlySales = useMemo(
    () => toMonthlyCategoryData(payload.marketing.penjualan_per_bulan),
    [payload.marketing.penjualan_per_bulan],
  )

  const marketingBookingStatus = useMemo(
    () => toBookingStatusData(payload.marketing.total_booking_berdasarkan_status),
    [payload.marketing.total_booking_berdasarkan_status],
  )

  const bookingByHousingRaw = useMemo(
    () =>
      payload.marketing.total_booking_berdasarkan_status_dan_nama_perumahan ??
      payload.marketing.total_booking_perumahan_berdasarkan_status ??
      payload.marketing.booking_berdasarkan_status_dan_nama_perumahan ??
      payload.marketing.booking_berdasarkan_perumahan ??
      payload.marketing.booking_perumahan ??
      null,
    [
      payload.marketing.total_booking_berdasarkan_status_dan_nama_perumahan,
      payload.marketing.total_booking_perumahan_berdasarkan_status,
      payload.marketing.booking_berdasarkan_status_dan_nama_perumahan,
      payload.marketing.booking_berdasarkan_perumahan,
      payload.marketing.booking_perumahan,
    ],
  )

  const parsedBookingByHousing = useMemo(
    () => parseBookingByHousingData(bookingByHousingRaw, marketingBookingStatus),
    [bookingByHousingRaw, marketingBookingStatus],
  )

  const bookingFilterOptions = useMemo(
    () => [
      { key: 'all', name: 'All' },
      ...parsedBookingByHousing.housings.map((housing) => ({
        key: housing.key,
        name: housing.name,
      })),
    ],
    [parsedBookingByHousing.housings],
  )

  const selectedBookingOption = useMemo(
    () => bookingFilterOptions.find((item) => item.key === selectedBookingFilter) ?? bookingFilterOptions[0],
    [bookingFilterOptions, selectedBookingFilter],
  )

  useEffect(() => {
    if (selectedBookingFilter === 'all') return

    const exists = parsedBookingByHousing.housings.some((housing) => housing.key === selectedBookingFilter)
    if (!exists) {
      setSelectedBookingFilter('all')
    }
  }, [parsedBookingByHousing.housings, selectedBookingFilter])

  const selectedBookingHousing = useMemo(() => {
    if (selectedBookingFilter === 'all') return null
    return parsedBookingByHousing.housings.find((item) => item.key === selectedBookingFilter) ?? null
  }, [parsedBookingByHousing.housings, selectedBookingFilter])

  const bookingChartData = useMemo(() => {
    if (!selectedBookingHousing) return parsedBookingByHousing.all
    return selectedBookingHousing.data
  }, [parsedBookingByHousing.all, selectedBookingHousing])

  const totalBookingByStatus = useMemo(
    () => bookingChartData.reduce((sum, item) => sum + Number(item.value ?? 0), 0),
    [bookingChartData],
  )

  const parsedHousing = useMemo(
    () => parseUnitHousingData(payload.marketing.total_unit_perumahan_berdasarkan_status_dan_nama_perumahan),
    [payload.marketing.total_unit_perumahan_berdasarkan_status_dan_nama_perumahan],
  )

  const selectedHousingDetail = useMemo(() => {
    if (selectedHousing === 'all') return null
    return parsedHousing.housings.find((item) => item.key === selectedHousing) ?? null
  }, [parsedHousing, selectedHousing])

  const housingData = useMemo(() => {
    if (!selectedHousingDetail) return parsedHousing.all
    return selectedHousingDetail.data
  }, [parsedHousing.all, selectedHousingDetail])

  const housingTotalUnits = useMemo(() => {
    if (!selectedHousingDetail) return parsedHousing.allTotal ?? 0
    return selectedHousingDetail.total ?? 0
  }, [parsedHousing.allTotal, selectedHousingDetail])

  const selectedHousingLabel = selectedHousingDetail?.name ?? 'All'

  const metricSources = [payload.internal, payload.combined]
  const totalInternalTasks = pickMetricNumber(metricSources, ['total_tugas'], 0)
  const tasksInProgress = pickMetricNumber(
    [payload.internal],
    ['tugas_sedang_dikerjakan', 'tugas_dikerjakan', 'tasks_in_progress', 'ongoing_tasks'],
    0,
  )
  const priorityTasks = pickMetricNumber(
    [payload.internal],
    ['tugas_prioritas', 'total_tugas_prioritas', 'prioritas', 'high_priority_tasks', 'priority_tasks'],
    0,
  )
  const overdueTasks = pickMetricNumber(
    [payload.internal],
    ['tugas_terlambat', 'total_tugas_terlambat', 'overdue_tasks', 'late_tasks'],
    0,
  )
  const todayScheduledTasks = pickMetricNumber(
    [payload.internal],
    ['tugas_hari_ini', 'tugas_dijadwalkan_hari_ini', 'tasks_today', 'scheduled_today_tasks'],
    0,
  )
  const completedTasks = pickMetricNumber(
    [payload.internal],
    ['tugas_selesai', 'total_tugas_selesai', 'jumlah_tugas_selesai', 'completed_tasks', 'tasks_completed'],
    0,
  )
  const explicitTaskCompletionRate = pickMetricNumber(
    [payload.internal],
    [
      'tingkat_penyelesaian_tugas',
      'persentase_penyelesaian_tugas',
      'task_completion_rate',
      'completion_rate_tugas',
    ],
    null,
  )
  const taskCompletionRate =
    explicitTaskCompletionRate ?? (totalInternalTasks > 0 ? (completedTasks / totalInternalTasks) * 100 : 0)

  const totalInternalProjects = pickMetricNumber(metricSources, ['total_proyek'], 0)
  const averageProjectProgress = pickMetricNumber(
    [payload.internal],
    ['rata_rata_progress_proyek', 'average_project_progress', 'avg_progress_proyek'],
    0,
  )
  const overallAverageProgress = pickMetricNumber(
    metricSources,
    [
      'rata_rata_progress_keseluruhan',
      'rata_rata_progress_total',
      'overall_progress',
      'overall_average_progress',
      'rata_rata_progress',
    ],
    averageProjectProgress,
  )

  const internalProjectStatusRaw = useMemo(
    () =>
      payload.internal.total_proyek_berdasarkan_status ??
      payload.internal.proyek_berdasarkan_status ??
      payload.internal.distribusi_proyek_berdasarkan_status ??
      null,
    [
      payload.internal.total_proyek_berdasarkan_status,
      payload.internal.proyek_berdasarkan_status,
      payload.internal.distribusi_proyek_berdasarkan_status,
    ],
  )

  const internalProjectStatusData = useMemo(
    () => toProjectStatusData(internalProjectStatusRaw),
    [internalProjectStatusRaw],
  )

  const internalProjectStatusSegments = useMemo(
    () => internalProjectStatusData.filter((item) => Number(item.value ?? 0) > 0),
    [internalProjectStatusData],
  )

  const internalProjectStatusTotal = useMemo(
    () => internalProjectStatusData.reduce((sum, item) => sum + Number(item.value ?? 0), 0),
    [internalProjectStatusData],
  )

  const internalProjectTotalDisplay =
    internalProjectStatusTotal > 0 ? internalProjectStatusTotal : totalInternalProjects

  const internalProjectDistribution = useMemo(
    () =>
      toProjectDistributionData(
        payload.internal.distribusi_proyek_berdasarkan_status ??
          payload.internal.total_proyek_berdasarkan_status ??
          payload.internal.proyek_berdasarkan_status ??
          null,
      ),
    [
      payload.internal.distribusi_proyek_berdasarkan_status,
      payload.internal.total_proyek_berdasarkan_status,
      payload.internal.proyek_berdasarkan_status,
    ],
  )

  const internalProjectDistributionWithColor = useMemo(
    () =>
      internalProjectDistribution.map((item, index) => ({
        ...item,
        color: item.color ?? PIE_COLORS[index % PIE_COLORS.length],
      })),
    [internalProjectDistribution],
  )

  const internalProjectDistributionSegments = useMemo(
    () => internalProjectDistributionWithColor.filter((item) => Number(item.value ?? 0) > 0),
    [internalProjectDistributionWithColor],
  )

  const internalProjectDistributionTotal = useMemo(
    () => internalProjectDistributionWithColor.reduce((sum, item) => sum + Number(item.value ?? 0), 0),
    [internalProjectDistributionWithColor],
  )

  const internalWeeklyTrend = useMemo(
    () => toLineData(payload.internal.tren_kinerja_mingguan),
    [payload.internal.tren_kinerja_mingguan],
  )

  const internalPerformanceTrend = useMemo(
    () => toInternalPerformanceTrendData(payload.internal.tren_kinerja_mingguan).slice(-8),
    [payload.internal.tren_kinerja_mingguan],
  )

  const internalWeeklyTaskProgressRaw = useMemo(
    () =>
      payload.internal.progress_tugas_mingguan ??
      payload.internal.tugas_selesai_mingguan ??
      payload.internal.weekly_task_progress ??
      null,
    [
      payload.internal.progress_tugas_mingguan,
      payload.internal.tugas_selesai_mingguan,
      payload.internal.weekly_task_progress,
    ],
  )

  const internalWeeklyTaskProgress = useMemo(
    () => toWeeklyTaskProgressData(internalWeeklyTaskProgressRaw),
    [internalWeeklyTaskProgressRaw],
  )

  const weeklyTaskProgressChartData = useMemo(() => {
    const source =
      internalWeeklyTaskProgress.length > 0
        ? internalWeeklyTaskProgress
        : internalWeeklyTrend.map((item) => ({
            label: item.label,
            tugas_selesai: Number(item.value ?? 0),
            laporan_terkirim: 0,
          }))

    return source.slice(-8)
  }, [internalWeeklyTaskProgress, internalWeeklyTrend])

  const internalPerformanceChartData = useMemo(() => {
    if (internalPerformanceTrend.length > 0) return internalPerformanceTrend

    return internalWeeklyTrend
      .map((item) => ({
        label: item.label,
        progress: Number(item.value ?? 0),
        realisasi: 0,
      }))
      .slice(-8)
  }, [internalPerformanceTrend, internalWeeklyTrend])

  const topProjects = toArray(payload.internal.top_proyek_progress)
   const upcomingDeadlines = useMemo(
    () =>
      toArray(payload.internal.upcoming_deadline).map((item) => ({
        ...item,
        nama_tugas:
          item?.nama_tugas ?? item?.nama_proyek ?? item?.tugas ?? item?.judul ?? item?.task_name ?? '-',
      })),
    [payload.internal.upcoming_deadline],
  )
  const recentTasks = useMemo(
    () =>
      toArray(payload.internal.recent_tasks).map((item) => ({
        ...item,
        nama_tugas:
          item?.nama_tugas ?? item?.judul ?? item?.tugas ?? item?.task_name ?? item?.nama_proyek ?? '-',
      })),
    [payload.internal.recent_tasks],
  )

  if (loading) {
    return (
      <div data-ui="card" className="rounded-2xl border bg-white p-5 text-center text-sm text-slate-600 sm:p-8 sm:text-base">
        Memuat statistik superadmin...
      </div>
    )
  }

  return (
    <div className="admin-ui w-full min-w-0 max-w-full space-y-4 overflow-x-hidden sm:space-y-6">
      <section className="min-w-0 px-0 pt-1 sm:px-1" id="dashboard-overview">
        <h1 className="font-serif text-2xl font-bold leading-tight text-primary-900 sm:text-3xl lg:text-[34px]">Dashboard</h1>
        <p className="mt-1 text-[13px] leading-6 text-slate-500 sm:text-sm lg:text-base">Ringkasan performa sistem pemasaran perumahan.</p>
      </section>

      {error ? (
        <div data-ui="card" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] leading-6 text-rose-700 sm:text-sm">
          {error}
        </div>
      ) : null}

      <section data-ui="card" className="min-w-0 max-w-full rounded-2xl border bg-white p-4 sm:p-5" id="ringkasan-cepat">
        <SectionTitle title="Ringkasan Cepat" description="Gabungan KPI lintas sistem pemasaran dan internal." />
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:gap-4">
          <StatCard
            title="Total Booking"
            value={payload.combined.total_booking}
            subtitle="Total booking seluruh sistem"
            icon="bookmark"
            color="indigo"
          />
          <StatCard
            title="Total Perumahan"
            value={payload.combined.total_perumahan}
            subtitle="Total unit perumahan terdaftar"
            icon="building"
            color="amber"
          />
          <StatCard
            title="Total Tugas"
            value={payload.combined.total_tugas}
            subtitle="Total tugas internal aktif"
            icon="clipboard"
            color="emerald"
          />
          <StatCard
            title="Total Proyek"
            value={payload.combined.total_proyek}
            subtitle="Total proyek internal berjalan"
            icon="folder"
            color="slate"
          />
          <StatCard
            title="Laporan Mingguan"
            value={payload.combined.total_laporan_mingguan}
            subtitle="Jumlah laporan mingguan masuk"
            icon="chart"
            color="rose"
          />
          <StatCard
            title="Target Tercapai"
            value={payload.combined.target_tercapai}
            subtitle="Total target yang sudah tercapai"
            icon="check"
            color="sky"
          />
        </div>
      </section>

      <section data-ui="card" className="min-w-0 max-w-full rounded-2xl border bg-white p-4 sm:p-5" id="statistik-pemasaran">
        <SectionTitle title="Statistik Pemasaran" description="Insight performa penjualan dan booking dari Repo 1." />
        <div className="mb-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
          <StatCard
            title="Perumahan Subsidi"
            value={payload.marketing.total_perumahan_subsidi}
            subtitle="Total perumahan subsidi"
            icon="building"
            color="indigo"
          />
          <StatCard
            title="Perumahan Komersil"
            value={payload.marketing.total_perumahan_komersil}
            subtitle="Total perumahan komersil"
            icon="building"
            color="sky"
          />
          <StatCard
            title="Perumahan Townhouse"
            value={payload.marketing.total_perumahan_townhouse}
            subtitle="Total perumahan townhouse"
            icon="home"
            color="amber"
          />
          <StatCard
            title="Total Booking"
            value={payload.marketing.total_booking}
            subtitle="Seluruh booking terdaftar"
            icon="bookmark"
            color="rose"
          />
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          <div data-ui="card" className="order-3 min-w-0 max-w-full overflow-hidden rounded-2xl border p-3.5 sm:p-4 xl:col-span-2">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
              <div>
                <h4 className="font-serif text-base font-semibold text-primary-900 sm:text-lg">Data Penjualan</h4>
                <p className="text-[13px] font-medium leading-6 text-slate-500 sm:text-sm">Booking per kategori (2026)</p>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4">
                {SALES_SERIES.map((series) => (
                  <div key={series.key} className="inline-flex items-center gap-2">
                    <span
                      className="inline-flex h-3.5 w-3.5 rounded-[2px] border-2"
                      style={{ borderColor: series.color, backgroundColor: `${series.color}1f` }}
                    />
                    <span className="text-xs font-semibold sm:text-[14px]" style={{ color: series.color }}>
                      {series.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="min-w-0 max-w-full overflow-hidden pb-2">
              <ChartFrame className="h-64 w-full min-w-0 max-w-full sm:h-80">
                {({ width, height }) => (
                  <BarChart
                    width={width}
                    height={height}
                    data={marketingMonthlySales}
                    barGap={isMobileChart ? 3 : 8}
                    barCategoryGap={isMobileChart ? 8 : 24}
                    margin={salesChartMargin}
                  >
                    <CartesianGrid strokeDasharray="3 5" stroke="#e9edf4" vertical={false} />
                    <XAxis
                      dataKey="bulan"
                      interval={isMobileChart ? 1 : 0}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#6b7280', fontSize: chartTickFont, fontWeight: 500 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      width={isMobileChart ? 28 : 40}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#94a3b8', fontSize: chartTickFont, fontWeight: 500 }}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                      contentStyle={{
                        borderRadius: '0.75rem',
                        border: '1px solid #dce2ec',
                        boxShadow: '0 12px 26px -18px rgba(15,23,42,0.5)',
                      }}
                    />
                    <Bar dataKey="komersil" name="Komersil" fill="#14b88a" radius={[8, 8, 0, 0]} barSize={isMobileChart ? 5 : 16} />
                    <Bar dataKey="subsidi" name="Subsidi" fill="#3a5798" radius={[8, 8, 0, 0]} barSize={isMobileChart ? 5 : 16} />
                    <Bar dataKey="townhouse" name="Townhouse" fill="#f4a300" radius={[8, 8, 0, 0]} barSize={isMobileChart ? 5 : 16} />
                  </BarChart>
                )}
              </ChartFrame>
            </div>
          </div>

          <div data-ui="card" className="order-2 min-w-0 rounded-2xl border p-3 sm:p-4">
            <div className="mb-3 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h4 className="font-serif text-base font-semibold text-primary-900 sm:text-lg">
                Booking Berdasarkan Status
              </h4>
              <div className="relative min-w-0 max-w-full sm:w-[260px] sm:shrink-0" ref={bookingFilterRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsBookingFilterOpen((prev) => !prev)
                    setIsHousingFilterOpen(false)
                  }}
                  className="flex h-9 w-full max-w-full items-center justify-between rounded-full border border-[#c1cce1] bg-white px-3 text-left sm:h-11 sm:border-[#9aabd0] sm:px-4"
                >
                  <span className="inline-flex min-w-0 items-center gap-2 text-primary-900">
                    <FilterIcon className="h-3 w-3 shrink-0 text-slate-500 sm:h-3.5 sm:w-3.5" />
                    <span className="truncate text-[13px] sm:text-sm">{selectedBookingOption?.name ?? 'All'}</span>
                  </span>
                  <ChevronDownIcon
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${isBookingFilterOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isBookingFilterOpen ? (
                  <div className="absolute left-0 top-full z-20 mt-2 w-full rounded-2xl border border-[#dfe5f0] bg-white p-3 shadow-[0_18px_34px_-24px_rgba(15,23,42,0.55)] sm:left-auto sm:right-0 sm:w-[260px]">
                    <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Perumahan</p>
                    <div className="mt-2 max-h-[260px] space-y-1 overflow-y-auto sm:max-h-[340px]">
                      {bookingFilterOptions.map((option) => {
                        const isActive = selectedBookingFilter === option.key
                        return (
                          <button
                            type="button"
                            key={option.key}
                            onClick={() => {
                              setSelectedBookingFilter(option.key)
                              setIsBookingFilterOpen(false)
                            }}
                            className={`flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                              isActive ? 'bg-[#f2f5fb] text-primary-900' : 'text-slate-700 hover:bg-[#f8fafc]'
                            }`}
                          >
                            <span className="min-w-0 truncate">{option.name}</span>
                            {isActive ? <CheckIcon className="h-4 w-4 text-primary-900" /> : null}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            <PieChartFrame className="mx-auto flex h-[188px] w-full max-w-[188px] items-center justify-center overflow-hidden min-[380px]:h-[210px] min-[380px]:max-w-[210px] sm:h-[288px] sm:max-w-[288px]">
                  <Pie
                    data={[{ name: 'Latar', value: 1 }]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={marketingPie.inner}
                    outerRadius={marketingPie.outer}
                    cx="50%"
                    cy="50%"
                    fill="#eef2f7"
                    stroke="none"
                    isAnimationActive={false}
                  />
                  <Pie
                    data={bookingChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={marketingPie.inner}
                    outerRadius={marketingPie.outer}
                    cx="50%"
                    cy="50%"
                    paddingAngle={2}
                    cornerRadius={8}
                    stroke="#ffffff"
                    strokeWidth={marketingPie.strokeWidth}
                  >
                    {bookingChartData.map((entry, index) => (
                      <Cell key={entry.name} fill={entry.color ?? PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <text x="50%" y="43%" textAnchor="middle" fill="#64748b" fontSize={marketingPie.labelFont} fontWeight="600">
                    Total Booking
                  </text>
                  <text x="50%" y="61%" textAnchor="middle" fill="#10214b" fontSize={marketingPie.valueFont} fontWeight="700">
                    {totalBookingByStatus}
                  </text>
                  <Tooltip />
            </PieChartFrame>
            <div className="mt-2 grid w-full max-w-full grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-5">
              {bookingChartData.map((status) => (
                <div key={status.key} className="inline-flex min-w-0 items-center gap-2 text-[11px] font-semibold text-slate-600 sm:text-[13px]">
                  <span
                    className="inline-flex h-3 w-3 shrink-0 rounded-[2px] border-2 sm:h-3.5 sm:w-3.5"
                    style={{ borderColor: status.color, backgroundColor: `${status.color}1f` }}
                  />
                  <span className="min-w-0 truncate">{status.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div data-ui="card" className="order-1 min-w-0 rounded-2xl border p-3 sm:p-4">
            <div className="mb-3 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h4 className="font-serif text-base font-semibold text-primary-900 sm:text-lg">
                Status Properti
              </h4>

              <div className="relative min-w-0 max-w-full sm:w-[260px]" ref={housingFilterRef}>
                <button
                  type="button"
                  onClick={() => setIsHousingFilterOpen((prev) => !prev)}
                  className="flex h-9 w-full max-w-full items-center justify-between rounded-full border border-[#c1cce1] bg-white px-3 text-left sm:h-11 sm:border-[#9aabd0] sm:px-4"
                >
                  <span className="inline-flex min-w-0 items-center gap-2 text-primary-900">
                    <FilterIcon className="h-3 w-3 shrink-0 text-slate-500 sm:h-3.5 sm:w-3.5" />
                    <span className="truncate text-[13px] sm:text-sm">{selectedHousingLabel}</span>
                  </span>
                  <ChevronDownIcon className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${isHousingFilterOpen ? 'rotate-180' : ''}`} />
                </button>

                {isHousingFilterOpen ? (
                  <div className="absolute left-0 top-full z-20 mt-2 w-full rounded-2xl border border-[#dfe5f0] bg-white p-3 shadow-[0_18px_34px_-24px_rgba(15,23,42,0.55)] sm:left-auto sm:right-0 sm:w-[280px]">
                    <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Kategori</p>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedHousing('all')
                        setIsHousingFilterOpen(false)
                      }}
                      className={`mt-2 flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                        selectedHousing === 'all' ? 'bg-[#f2f5fb] text-primary-900' : 'text-slate-700 hover:bg-[#f8fafc]'
                      }`}
                    >
                      <span className="text-sm">All</span>
                      {selectedHousing === 'all' ? <CheckIcon className="h-5 w-5 text-primary-900" /> : null}
                    </button>

                    <div className="my-2 h-px bg-[#e7ebf3]" />

                    <div className="max-h-[260px] space-y-3 overflow-y-auto pr-1 sm:max-h-[340px]">
                      {parsedHousing.groups.map((group) =>
                        group.items.length > 0 ? (
                          <div key={group.key}>
                            <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                              {group.label}
                            </p>
                            <div className="mt-1 space-y-1">
                              {group.items.map((housing) => {
                                const isActive = selectedHousing === housing.key
                                return (
                                  <button
                                    type="button"
                                    key={housing.key}
                                    onClick={() => {
                                      setSelectedHousing(housing.key)
                                      setIsHousingFilterOpen(false)
                                    }}
                                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                                      isActive ? 'bg-[#f2f5fb] text-primary-900' : 'text-slate-700 hover:bg-[#f8fafc]'
                                    }`}
                                  >
                                    <span className="min-w-0 truncate text-sm font-semibold">{housing.name}</span>
                                    {isActive ? <CheckIcon className="h-4 w-4 text-primary-900" /> : null}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        ) : null,
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <PieChartFrame className="mx-auto flex h-[188px] w-full max-w-[188px] items-center justify-center overflow-hidden min-[380px]:h-[210px] min-[380px]:max-w-[210px] sm:h-[288px] sm:max-w-[288px]">
                  <Pie
                    data={[{ name: 'Latar', value: 1 }]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={marketingPie.inner}
                    outerRadius={marketingPie.outer}
                    cx="50%"
                    cy="50%"
                    fill="#eef2f7"
                    stroke="none"
                    isAnimationActive={false}
                  />
                  <Pie
                    data={housingData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={marketingPie.inner}
                    outerRadius={marketingPie.outer}
                    cx="50%"
                    cy="50%"
                    paddingAngle={2}
                    cornerRadius={8}
                    stroke="#ffffff"
                    strokeWidth={marketingPie.strokeWidth}
                  >
                    {housingData.map((entry, index) => (
                      <Cell key={entry.name} fill={entry.color ?? PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <text x="50%" y="43%" textAnchor="middle" fill="#64748b" fontSize={marketingPie.labelFont} fontWeight="600">
                    Total Unit
                  </text>
                  <text x="50%" y="61%" textAnchor="middle" fill="#10214b" fontSize={marketingPie.valueFont} fontWeight="700">
                    {housingTotalUnits}
                  </text>
                  <Tooltip />
            </PieChartFrame>

            <div className="mt-2 grid w-full max-w-full grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-6">
              {housingData.map((status) => (
                <div key={status.key} className="inline-flex min-w-0 items-center gap-2 text-[11px] font-semibold text-slate-600 sm:text-[13px]">
                  <span
                    className="inline-flex h-3 w-3 shrink-0 rounded-[2px] border-2 sm:h-3.5 sm:w-3.5"
                    style={{ borderColor: status.color, backgroundColor: `${status.color}1f` }}
                  />
                  <span className="min-w-0 truncate">{status.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

<<<<<<< HEAD
      <section data-ui="card" className="rounded-2xl border bg-white p-5" id="statistik-internal">
=======
      <section data-ui="card" className="min-w-0 max-w-full rounded-2xl border bg-white p-4 sm:p-5" id="statistik-internal">
>>>>>>> e296fc71bdfd1fd29d6d0f8fa987d875e0b84915
        <SectionTitle
          title="Statistik Internal"
          description={
            INTERNAL_BACKEND_ENABLED
              ? 'Ringkasan produktivitas tugas dan progres proyek dari backend internal.'
              : 'Ringkasan produktivitas tugas dan progres proyek internal. Saat mode test single-backend aktif, bagian ini memakai fallback placeholder.'
          }
        />
<<<<<<< HEAD
        <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
=======
        <div className="mb-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 2xl:gap-4">
>>>>>>> e296fc71bdfd1fd29d6d0f8fa987d875e0b84915
          <StatCard
            title="Total Tugas"
            value={totalInternalTasks}
            subtitle="Total tugas internal"
            icon="clipboard"
            color="indigo"
          />
          <StatCard
            title="Tugas Dikerjakan"
            value={tasksInProgress}
            subtitle="Tugas dalam proses pengerjaan"
            icon="activity"
            color="amber"
          />
          <StatCard
            title="Tugas Prioritas"
            value={priorityTasks}
            subtitle="Tugas prioritas tinggi"
            icon="bookmark"
            color="rose"
          />
          <StatCard
            title="Tugas Terlambat"
            value={overdueTasks}
            subtitle="Tugas melewati deadline"
            icon="check"
            color="sky"
          />
          <StatCard
            title="Tugas Hari Ini"
            value={todayScheduledTasks}
            subtitle="Tugas dijadwalkan hari ini"
            icon="home"
            color="cyan"
          />
          <StatCard
            title="Tingkat Penyelesaian Tugas"
            value={formatPercent(taskCompletionRate)}
            subtitle="Persentase tugas selesai"
            icon="check"
            color="emerald"
          />
          <StatCard
            title="Total Proyek"
            value={totalInternalProjects}
            subtitle="Total proyek internal"
            icon="folder"
            color="emerald"
          />
          <StatCard
            title="Rata-rata Progress Proyek"
            value={formatPercent(averageProjectProgress)}
            subtitle="Rata-rata progress seluruh proyek"
            icon="chart"
            color="slate"
          />
          <StatCard
            title="Rata-rata Progress Keseluruhan"
            value={formatPercent(overallAverageProgress)}
            subtitle="Rata-rata progress lintas metrik"
            icon="chart"
            color="indigo"
          />
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          <div data-ui="card" className="min-w-0 rounded-2xl border p-3 sm:p-4">
            <h4 className="mb-3 font-serif text-base font-semibold text-primary-900 sm:text-lg">Total Proyek Berdasarkan Status</h4>
            <PieChartFrame className="mx-auto flex h-[184px] w-full max-w-[184px] items-center justify-center overflow-hidden min-[380px]:h-[204px] min-[380px]:max-w-[204px] sm:h-[256px] sm:max-w-[256px]">
                  <Pie
                    data={[{ name: 'Latar', value: 1 }]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={internalPie.inner}
                    outerRadius={internalPie.outer}
                    cx="50%"
                    cy="50%"
                    fill="#eef2f7"
                    stroke="none"
                    isAnimationActive={false}
                  />
                  {internalProjectStatusSegments.length > 0 ? (
                    <Pie
                      data={internalProjectStatusSegments}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={internalPie.inner}
                      outerRadius={internalPie.outer}
                      cx="50%"
                      cy="50%"
                      paddingAngle={2}
                      cornerRadius={8}
                      stroke="#ffffff"
                      strokeWidth={internalPie.strokeWidth}
                    >
                      {internalProjectStatusSegments.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  ) : null}
                  <text x="50%" y="43%" textAnchor="middle" fill="#64748b" fontSize={internalPie.labelFont} fontWeight="600">
                    Total Proyek
                  </text>
                  <text x="50%" y="60%" textAnchor="middle" fill="#10214b" fontSize={internalPie.valueFont} fontWeight="700">
                    {internalProjectTotalDisplay}
                  </text>
                  <Tooltip />
            </PieChartFrame>
            <div className="mt-2 grid w-full max-w-full grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-5">
              {internalProjectStatusData.map((status) => (
                <div key={status.key} className="inline-flex min-w-0 items-center gap-2 text-[11px] font-semibold text-slate-600 sm:text-[13px]">
                  <span
                    className="inline-flex h-3 w-3 shrink-0 rounded-[2px] border-2 sm:h-3.5 sm:w-3.5"
                    style={{ borderColor: status.color, backgroundColor: `${status.color}1f` }}
                  />
                  <span className="min-w-0 truncate">{status.name}</span>
                  <span className="text-slate-500">({status.value})</span>
                </div>
              ))}
            </div>
          </div>

          <div data-ui="card" className="min-w-0 rounded-2xl border p-3 sm:p-4">
            <h4 className="mb-3 font-serif text-base font-semibold text-primary-900 sm:text-lg">Distribusi Proyek Berdasarkan Status</h4>
            <PieChartFrame className="mx-auto flex h-[184px] w-full max-w-[184px] items-center justify-center overflow-hidden min-[380px]:h-[204px] min-[380px]:max-w-[204px] sm:h-[256px] sm:max-w-[256px]">
                  <Pie
                    data={[{ name: 'Latar', value: 1 }]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={internalPie.inner}
                    outerRadius={internalPie.outer}
                    cx="50%"
                    cy="50%"
                    fill="#eef2f7"
                    stroke="none"
                    isAnimationActive={false}
                  />
                  {internalProjectDistributionSegments.length > 0 ? (
                    <Pie
                      data={internalProjectDistributionSegments}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={internalPie.inner}
                      outerRadius={internalPie.outer}
                      cx="50%"
                      cy="50%"
                      paddingAngle={2}
                      cornerRadius={8}
                      stroke="#ffffff"
                      strokeWidth={internalPie.strokeWidth}
                    >
                      {internalProjectDistributionSegments.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  ) : null}
                  <text x="50%" y="43%" textAnchor="middle" fill="#64748b" fontSize={internalPie.labelFont} fontWeight="600">
                    Distribusi
                  </text>
                  <text x="50%" y="60%" textAnchor="middle" fill="#10214b" fontSize={internalPie.valueFont} fontWeight="700">
                    {internalProjectDistributionTotal > 0 ? internalProjectDistributionTotal : internalProjectTotalDisplay}
                  </text>
                  <Tooltip />
            </PieChartFrame>
            <div className="mt-2 grid w-full max-w-full grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-5">
              {internalProjectDistributionWithColor.map((status) => (
                <div key={status.name} className="inline-flex min-w-0 items-center gap-2 text-[11px] font-semibold text-slate-600 sm:text-[13px]">
                  <span
                    className="inline-flex h-3 w-3 shrink-0 rounded-[2px] border-2 sm:h-3.5 sm:w-3.5"
                    style={{ borderColor: status.color, backgroundColor: `${status.color}1f` }}
                  />
                  <span className="min-w-0 truncate">{status.name}</span>
                  <span className="text-slate-500">({status.value})</span>
                </div>
              ))}
            </div>
          </div>

          <div data-ui="card" className="min-w-0 max-w-full overflow-hidden rounded-2xl border p-3.5 sm:p-4">
            <h4 className="font-serif text-base font-semibold text-primary-900 sm:text-lg">Tren Kinerja Mingguan</h4>
            <p className="mb-3 text-[13px] font-medium leading-6 text-slate-500 sm:text-sm">Perbandingan 8 minggu terakhir</p>
            <div className="min-w-0 max-w-full overflow-hidden pb-2">
              <ChartFrame className="h-56 w-full min-w-0 max-w-full sm:h-64">
                {({ width, height }) => (
                  <AreaChart width={width} height={height} data={weeklyTaskProgressChartData} margin={trendChartMargin}>
                    <CartesianGrid stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      interval={isMobileChart ? 1 : 0}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#7a879c', fontSize: chartTickFont, fontWeight: 600 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      width={isMobileChart ? 28 : 40}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#7a879c', fontSize: chartTickFont, fontWeight: 600 }}
                    />
                    <Tooltip
                      formatter={(value, name) => [
                        Number(value ?? 0),
                        name === 'tugas_selesai' ? 'Tugas Selesai' : 'Laporan Terkirim',
                      ]}
                      contentStyle={{
                        borderRadius: '0.75rem',
                        border: '1px solid #dce2ec',
                        boxShadow: '0 12px 26px -18px rgba(15,23,42,0.5)',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="tugas_selesai"
                      name="Tugas Selesai"
                      stroke={WEEKLY_TASK_CHART_COLOR}
                      strokeWidth={3}
                      fill={WEEKLY_TASK_AREA_FILL}
                      fillOpacity={1}
                      dot={{ r: 3, fill: WEEKLY_TASK_CHART_COLOR }}
                      activeDot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="laporan_terkirim"
                      name="Laporan Terkirim"
                      stroke={WEEKLY_REPORT_CHART_COLOR}
                      strokeWidth={2}
                      dot={{ r: 3, fill: WEEKLY_REPORT_CHART_COLOR }}
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                )}
              </ChartFrame>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-600 sm:gap-x-5 sm:text-[13px]">
              <div className="inline-flex items-center gap-2">
                <span
                  className="inline-flex h-3.5 w-3.5 rounded-[2px] border-2"
                  style={{ borderColor: WEEKLY_TASK_CHART_COLOR, backgroundColor: '#eef2fb' }}
                />
                <span>Tugas Selesai</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <span
                  className="inline-flex h-3.5 w-3.5 rounded-[2px] border-2"
                  style={{ borderColor: WEEKLY_REPORT_CHART_COLOR, backgroundColor: '#faf7ef' }}
                />
                <span>Laporan Terkirim</span>
              </div>
            </div>
          </div>

          <div data-ui="card" className="min-w-0 max-w-full overflow-hidden rounded-2xl border p-3.5 sm:p-4">
            <h4 className="mb-3 font-serif text-base font-semibold text-primary-900 sm:text-lg">Trend Progress Per Minggu</h4>
            <div className="min-w-0 max-w-full overflow-hidden pb-2">
              <ChartFrame className="h-56 w-full min-w-0 max-w-full sm:h-64">
                {({ width, height }) => (
                  <LineChart width={width} height={height} data={internalPerformanceChartData} margin={trendChartMargin}>
                    <CartesianGrid stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      interval={isMobileChart ? 1 : 0}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#7a879c', fontSize: chartTickFont, fontWeight: 600 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      formatter={(value, name) => [
                        Number(value ?? 0),
                        name === 'progress' ? 'Rata-rata Progress (%)' : 'Rata-rata Realisasi (%)',
                      ]}
                      contentStyle={{
                        borderRadius: '0.75rem',
                        border: '1px solid #dce2ec',
                        boxShadow: '0 12px 26px -18px rgba(15,23,42,0.5)',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="progress"
                      name="Rata-rata Progress (%)"
                      stroke={INTERNAL_PROGRESS_COLOR}
                      strokeWidth={3}
                      dot={{ r: 3, fill: INTERNAL_PROGRESS_COLOR }}
                      activeDot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="realisasi"
                      name="Rata-rata Realisasi (%)"
                      stroke={INTERNAL_REALIZATION_COLOR}
                      strokeWidth={3}
                      dot={{ r: 3, fill: INTERNAL_REALIZATION_COLOR }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                )}
              </ChartFrame>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-600 sm:gap-x-5 sm:text-[13px]">
              <div className="inline-flex items-center gap-2">
                <span
                  className="inline-flex h-3.5 w-3.5 rounded-[2px] border-2"
                  style={{ borderColor: INTERNAL_PROGRESS_COLOR, backgroundColor: '#edf3ff' }}
                />
                <span>Rata-rata Progress (%)</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <span
                  className="inline-flex h-3.5 w-3.5 rounded-[2px] border-2"
                  style={{ borderColor: INTERNAL_REALIZATION_COLOR, backgroundColor: '#eaf9f1' }}
                />
                <span>Rata-rata Realisasi (%)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section data-ui="card" className="min-w-0 max-w-full rounded-2xl border bg-white p-4 sm:p-5" id="tabel-internal">
        <SectionTitle title="Tabel Internal" description="Top proyek, deadline terdekat, dan task terbaru." />
        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3">
          <DataTable
            title="Top Proyek Progress"
            rows={topProjects}
            columns={[
              { key: 'nama_proyek', label: 'Proyek' },
              { key: 'progress', label: 'Progress' },
            ]}
          />
          <DataTable
            title="Upcoming Deadline"
            rows={upcomingDeadlines}
            columns={[
              { key: 'nama_tugas', label: 'Tugas' },
              { key: 'deadline', label: 'Deadline' },
            ]}
          />
          <DataTable
            title="Recent Tasks"
            rows={recentTasks}
            columns={[
              { key: 'nama_tugas', label: 'Tugas' },
              { key: 'status', label: 'Status' },
            ]}
          />
        </div>
      </section>
    </div>
  )
}

function FilterIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h12" />
      <path d="M4 12h16" />
      <path d="M4 17h10" />
      <circle cx="18" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
    </svg>
  )
}

function ChevronDownIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function CheckIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

function DataTable({ title, rows, columns }) {
  return (
    <div data-ui="card" className="min-w-0 max-w-full overflow-hidden rounded-2xl border">
      <div className="border-b border-slate-200 bg-slate-50 px-3 py-3 text-slate-700 sm:px-4">
        <h4 className="font-serif text-base font-semibold leading-[1.3] text-slate-700 sm:text-lg lg:text-[20px]">{title}</h4>
      </div>
      <div className="admin-table-wrap">
        <table className="min-w-[420px] text-left text-sm sm:min-w-full">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="px-3 py-2 sm:px-4">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((row, index) => (
                <tr key={index}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 py-2 sm:px-4">
                      {row[col.key] ?? '-'}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-3 py-6 text-center text-slate-500 sm:px-4" colSpan={columns.length}>
                  Data belum tersedia.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
