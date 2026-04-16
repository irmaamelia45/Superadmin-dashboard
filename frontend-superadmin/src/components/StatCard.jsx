export default function StatCard({ title, value, subtitle, icon = 'home', color = 'indigo' }) {
  const colorMap = {
    indigo: 'border-[#e7dfd0] bg-white',
    rose: 'border-[#e7dfd0] bg-white',
    amber: 'border-[#e7dfd0] bg-white',
    sky: 'border-[#e7dfd0] bg-white',
    emerald: 'border-[#e7dfd0] bg-white',
    slate: 'border-[#e7dfd0] bg-white',
    cyan: 'border-[#e7dfd0] bg-white',
  }

  return (
    <article className={`admin-stat-card ${colorMap[color] ?? colorMap.indigo} relative`}>
      <div className="admin-stat-head">
        <div className="admin-stat-info">
          <p className="admin-stat-label">{title}</p>
          <p className="admin-stat-value">{value ?? 0}</p>
          {subtitle ? <p className="admin-stat-desc pr-8">{subtitle}</p> : null}
          <span className="admin-stat-icon absolute bottom-4 right-4">
            <CardIcon icon={icon} />
          </span>
        </div>
      </div>
    </article>
  )
}

function CardIcon({ icon }) {
  const paths = {
    home: 'M12 3.4 2.5 10.8l1.2 1.5L5 11.2V20h5.8v-5.8h2.4V20H19v-8.8l1.3 1.1 1.2-1.5L12 3.4z',
    building:
      'M5 3h14v18h-4v-5h-6v5H5V3zm3 3v2h2V6H8zm0 4v2h2v-2H8zm0 4v2h2v-2H8zm4-8v2h2V6h-2zm0 4v2h2v-2h-2z',
    clipboard: 'M9 2h6l1 2h3v18H5V4h3l1-2zm0 6v2h6V8H9zm0 4v2h6v-2H9z',
    chart: 'M4 19h16v2H4zM7 10h3v7H7zm7-5h3v12h-3zm-4 3h3v9h-3z',
    bookmark: 'M7 3h10v18l-5-3-5 3V3z',
    check: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-1.1 14.2-3.4-3.3 1.4-1.4 2 2 4.2-4.2 1.4 1.4z',
    folder: 'M3 6h7l2 2h9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z',
    activity: 'M3 13h4l2-4 3 8 3-6h6',
  }

  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-primary-700" fill="currentColor" aria-hidden="true">
      <path d={paths[icon] ?? paths.home} />
    </svg>
  )
}
