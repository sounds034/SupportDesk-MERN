import { Inbox } from 'lucide-react'

function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon"><Inbox size={23} aria-hidden="true" /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  )
}

export default EmptyState