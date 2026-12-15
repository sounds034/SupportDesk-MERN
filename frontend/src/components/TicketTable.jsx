import { Eye, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import PriorityBadge from './PriorityBadge.jsx'
import StatusBadge from './StatusBadge.jsx'

const formatDate = (date) => new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
}).format(new Date(date))

function TicketTable({ tickets, onDelete, compact = false }) {
  if (!tickets.length) return null

  return (
    <div className={`table-scroll${compact ? ' table-scroll-compact' : ''}`}>
      <table className="ticket-table">
        <thead>
          <tr>
            <th scope="col">Ticket ID</th>
            <th scope="col">Title</th>
            <th scope="col">Category</th>
            <th scope="col">Priority</th>
            <th scope="col">Status</th>
            <th scope="col">Created</th>
            <th className="table-actions-heading" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket._id}>
              <td className="ticket-id-cell">#{ticket._id.slice(-6).toUpperCase()}</td>
              <td>
                <Link className="ticket-title-link" to={`/tickets/${ticket._id}`}>{ticket.title}</Link>
                {!compact && <span className="ticket-description-preview">{ticket.description}</span>}
              </td>
              <td><span className="category-label">{ticket.category}</span></td>
              <td><PriorityBadge priority={ticket.priority} /></td>
              <td><StatusBadge status={ticket.status} /></td>
              <td className="date-cell">{formatDate(ticket.createdAt)}</td>
              <td>
                <div className="table-actions">
                  <Link className="icon-button table-action-button" to={`/tickets/${ticket._id}`} aria-label={`View ${ticket.title}`} title="View ticket">
                    <Eye size={16} />
                  </Link>
                  {onDelete && (
                    <button className="icon-button table-action-button table-delete-button" type="button" aria-label={`Delete ${ticket.title}`} title="Delete ticket" onClick={() => onDelete(ticket)}>
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default TicketTable