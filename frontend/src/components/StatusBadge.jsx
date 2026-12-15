const statusClassNames = {
  Open: 'status-open',
  'In Progress': 'status-progress',
  Resolved: 'status-resolved',
}

function StatusBadge({ status }) {
  return <span className={`status-badge ${statusClassNames[status] || 'status-open'}`}>{status}</span>
}

export default StatusBadge