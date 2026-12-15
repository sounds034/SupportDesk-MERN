function LoadingSpinner({ label = 'Loading', inline = false }) {
  return (
    <div className={`loading-state${inline ? ' loading-inline' : ''}`} role="status">
      <span className="loading-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export default LoadingSpinner