import { useDeferredValue, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, RotateCcw, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import PageHeader from '../components/PageHeader.jsx'
import TicketTable from '../components/TicketTable.jsx'
import { useToast } from '../components/useToast.js'
import { deleteTicket, getApiErrorMessage, getTickets, ticketCategories, ticketPriorities, ticketStatuses } from '../services/ticketService.js'

const pageSize = 10
const initialFilters = { search: '', status: '', priority: '', category: '' }

function Tickets() {
  const notify = useToast()
  const [filters, setFilters] = useState(initialFilters)
  const [page, setPage] = useState(1)
  const deferredSearch = useDeferredValue(filters.search)
  const [result, setResult] = useState({ data: [], pagination: { totalTickets: 0, totalPages: 0 } })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [ticketToDelete, setTicketToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true
    getTickets({
      page,
      limit: pageSize,
      search: deferredSearch.trim() || undefined,
      status: filters.status || undefined,
      priority: filters.priority || undefined,
      category: filters.category || undefined,
    })
      .then((response) => {
        if (!active) return
        setResult(response)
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
  }, [page, deferredSearch, filters.status, filters.priority, filters.category, refreshKey, notify])

  const updateFilter = (name, value) => {
    setLoading(true)
    setFilters((current) => ({ ...current, [name]: value }))
    setPage(1)
  }

  const clearFilters = () => {
    setLoading(true)
    setFilters(initialFilters)
    setPage(1)
  }

  const changePage = (nextPage) => {
    setLoading(true)
    setPage(nextPage)
  }

  const confirmDelete = async () => {
    if (!ticketToDelete) return
    setDeleting(true)
    try {
      await deleteTicket(ticketToDelete._id)
      notify('Ticket deleted.')
      setTicketToDelete(null)
      setLoading(true)
      const remainingPages = Math.ceil(Math.max(0, result.pagination.totalTickets - 1) / pageSize)
      const nextPage = Math.min(page, Math.max(1, remainingPages))
      if (nextPage !== page) setPage(nextPage)
      else setRefreshKey((key) => key + 1)
    } catch (error) {
      notify(getApiErrorMessage(error), 'error')
    } finally {
      setDeleting(false)
    }
  }

  const hasFilters = Object.values(filters).some(Boolean)
  const totalPages = result.pagination.totalPages

  return (
    <div className="page-stack">
      <PageHeader
        title="All tickets"
        description="Search, filter, and manage support requests."
        actions={<Link className="button button-primary" to="/tickets/new"><Plus size={17} /> New ticket</Link>}
      />

      <section className="panel tickets-panel">
        <div className="filter-toolbar">
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <span className="visually-hidden">Search tickets</span>
            <input type="search" value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} placeholder="Search title or description" />
          </label>
          <label className="filter-select-label"><span className="visually-hidden">Filter by status</span>
            <select value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">All statuses</option>
              {ticketStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
          <label className="filter-select-label"><span className="visually-hidden">Filter by priority</span>
            <select value={filters.priority} onChange={(event) => updateFilter('priority', event.target.value)}>
              <option value="">All priorities</option>
              {ticketPriorities.map((priority) => <option key={priority} value={priority}>{priority} priority</option>)}
            </select>
          </label>
          <label className="filter-select-label"><span className="visually-hidden">Filter by category</span>
            <select value={filters.category} onChange={(event) => updateFilter('category', event.target.value)}>
              <option value="">All categories</option>
              {ticketCategories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          {hasFilters && <button className="button button-quiet clear-filters" type="button" onClick={clearFilters}><RotateCcw size={15} /> Clear</button>}
        </div>

        <div className="list-summary">
          <span>{loading ? 'Loading tickets…' : `${result.pagination.totalTickets} ${result.pagination.totalTickets === 1 ? 'ticket' : 'tickets'}`}</span>
          <span>Newest first</span>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading tickets" />
        ) : loadError ? (
          <EmptyState title="Tickets could not be loaded" description="Check your connection and try again." action={<button className="button button-secondary" type="button" onClick={() => { setLoading(true); setRefreshKey((key) => key + 1) }}>Try again</button>} />
        ) : result.data.length ? (
          <TicketTable tickets={result.data} onDelete={setTicketToDelete} />
        ) : (
          <EmptyState
            title={hasFilters ? 'No matching tickets' : 'No tickets yet'}
            description={hasFilters ? 'Adjust or clear the filters to see more results.' : 'Create a ticket to start tracking support requests.'}
            action={hasFilters ? <button className="button button-secondary" type="button" onClick={clearFilters}>Clear filters</button> : <Link className="button button-primary" to="/tickets/new"><Plus size={16} /> Create ticket</Link>}
          />
        )}

        {!loading && !loadError && result.data.length > 0 && (
          <div className="pagination-bar">
            <span>Page {page}{totalPages ? ` of ${totalPages}` : ''}</span>
            <div className="pagination-controls">
              <button className="button button-secondary button-small" type="button" onClick={() => changePage(Math.max(1, page - 1))} disabled={page <= 1}>
                <ChevronLeft size={16} /> Previous
              </button>
              <button className="button button-secondary button-small" type="button" onClick={() => changePage(page + 1)} disabled={page >= totalPages}>
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(ticketToDelete)}
        title="Delete this ticket?"
        message={ticketToDelete ? `“${ticketToDelete.title}” will be permanently removed.` : ''}
        busy={deleting}
        onCancel={() => !deleting && setTicketToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}

export default Tickets