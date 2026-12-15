function StatCard({ title, value, note, icon: Icon, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-icon-${tone}`}>
        <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
      </div>
      <div className="stat-card-label">{title}</div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-note">{note}</div>
    </article>
  )
}

export default StatCard