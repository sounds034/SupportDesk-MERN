function PriorityBadge({ priority }) {
  return (
    <span className={`priority-badge priority-${String(priority).toLowerCase()}`}>
      <span className="priority-dot" aria-hidden="true" />
      {priority}
    </span>
  )
}

export default PriorityBadge