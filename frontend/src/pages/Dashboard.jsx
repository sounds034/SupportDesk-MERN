import { useEffect, useState } from 'react'
import { Activity, CircleCheck, CircleDot, Clock3, Plus, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import PageHeader from '../components/PageHeader.jsx'
import StatCard from '../components/StatCard.jsx'
import TicketTable from '../components/TicketTable.jsx'
import { useToast } from '../components/useToast.js'
import { getApiErrorMessage, getTicketStats, getTickets } from '../services/ticketService.js'

const statDefinitions = [
  { key: 'totalTickets', title: 'Total tickets', note: 'Across all categories', icon: Ticket, tone: 'blue' },
  { key: 'openTickets', title: 'Open', note: 'Waiting for attention', icon: CircleDot, tone: 'amber' },
  { key: 'inProgressTickets', title: 'In progress', note: 'Currently being worked', icon: Activity, tone: 'teal' },
  { key: 'resolvedTickets', title: 'Resolved', note: 'Successfully closed', icon: CircleCheck, tone: 'green' },
]

function Dashboard() {
  const notify = useToast()
  const [stats, setStats] = useState(null)
  const [recentTickets, setRecentTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getTicketStats(), getTickets({ page: 1, limit: 5 })])
      .then(([statsResponse, ticketsResponse]) => {
        if (!active) return
        setStats(statsResponse.data)
        setRecentTickets(ticketsResponse.data)
        setLoadError('')
      })
      .catch((error) => {
        if (!active) return
        const message = getApiErrorMessage(error)
        setLoadError(message)
        notify(message, 'error')
      })
      .finally(() => active && setLoading(false))

    return () => { active = false }
  }, [notify])

  return (
    <div className="page-stack">
      <PageHeader
        title="Dashboard"
        description="A clear view of your support activity."
        actions={(
          <Link className="button button-primary" to="/tickets/new">
            <Plus size={17} aria-hidden="true" /> New ticket
          </Link>
        )}
      />

      <section className="stats-grid" aria-label="Ticket statistics">
        {statDefinitions.map(({ key, ...stat }) => (
          <StatCard
            key={key}
            {...stat}
            value={loading || loadError ? '—' : (stats?.[key] ?? 0)}
          />
        ))}
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>Recently created</h3>
            <p>Your latest support requests</p>
          </div>
          <Link className="text-link" to="/tickets">View all tickets <span aria-hidden="true">→</span></Link>
        </div>
        {loading ? (
          <LoadingSpinner label="Loading recent tickets" />
        ) : loadError ? (
          <EmptyState title="Could not load tickets" description="Check the API connection and refresh the page." />
        ) : recentTickets.length ? (
          <TicketTable tickets={recentTickets} compact />
        ) : (
          <EmptyState
            title="No tickets yet"
            description="Create the first support ticket to get started."
            action={<Link className="button button-secondary" to="/tickets/new"><Plus size={16} /> Create a ticket</Link>}
          />
        )}
        {!loading && !loadError && recentTickets.length > 0 && (
          <div className="recent-footnote"><Clock3 size={14} aria-hidden="true" /> Updated from live ticket data</div>
        )}
      </section>
    </div>
  )
}

export default Dashboard