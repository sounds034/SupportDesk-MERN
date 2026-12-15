import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, Pencil, Save, Trash2, X } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import PageHeader from '../components/PageHeader.jsx'
import PriorityBadge from '../components/PriorityBadge.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useToast } from '../components/useToast.js'
import { deleteTicket, getApiErrorMessage, getTicket, ticketCategories, ticketPriorities, ticketStatuses, updateTicket } from '../services/ticketService.js'

const formatDate = (date) => new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeStyle: 'short',
}).format(new Date(date))

function TicketDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notify = useToast()
  const [ticket, setTicket] = useState(null)
  const [form, setForm] = useState(null)
  const [loadedTicketId, setLoadedTicketId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [ticketToDelete, setTicketToDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const loading = loadedTicketId !== id

  useEffect(() => {
    let active = true
    getTicket(id)
      .then((response) => {
        if (!active) return
        setTicket(response.data)
        setForm({
          title: response.data.title,
          description: response.data.description,
          category: response.data.category,
          priority: response.data.priority,
          status: response.data.status,
        })
        setLoadError('')
      })
      .catch((error) => {
        if (!active) return
        setLoadError(getApiErrorMessage(error))
      })
      .finally(() => active && setLoadedTicketId(id))
    return () => { active = false }
  }, [id])

  const beginEditing = () => {
    setForm({
      title: ticket.title,
      description: ticket.description,
      category: ticket.category,
      priority: ticket.priority,
      status: ticket.status,
    })
    setEditing(true)
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.description.trim() || !form.category.trim()) {
      notify('Title, description, and category are required.', 'error')
      return
    }

    setSaving(true)
    try {
      const response = await updateTicket(id, {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
      })
      setTicket(response.data)
      setEditing(false)
      notify('Ticket updated successfully.')
    } catch (error) {
      notify(getApiErrorMessage(error), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteTicket(id)
      notify('Ticket deleted.')
      navigate('/tickets')
    } catch (error) {
      notify(getApiErrorMessage(error), 'error')
    } finally {
      setDeleting(false)
      setTicketToDelete(false)
    }
  }

  if (loading) return <LoadingSpinner label="Loading ticket" />
  if (loadError || !ticket) {
    return (
      <div className="page-stack">
        <Link className="back-link" to="/tickets"><ArrowLeft size={16} /> Back to tickets</Link>
        <section className="panel detail-error-panel">
          <h2>Ticket unavailable</h2>
          <p>{loadError || 'This ticket could not be found.'}</p>
        </section>
      </div>
    )
  }

  return (
    <div className="page-stack">
      <Link className="back-link" to="/tickets"><ArrowLeft size={16} /> Back to tickets</Link>
      <PageHeader
        title={editing ? 'Edit ticket' : 'Ticket details'}
        description={`Ticket #${ticket._id.slice(-6).toUpperCase()}`}
        actions={editing ? (
          <>
            <button className="button button-secondary" type="button" onClick={() => setEditing(false)} disabled={saving}><X size={16} /> Cancel</button>
            <button className="button button-primary" type="submit" form="ticket-edit-form" disabled={saving}><Save size={16} /> {saving ? 'Saving…' : 'Save changes'}</button>
          </>
        ) : (
          <>
            <button className="button button-secondary" type="button" onClick={beginEditing}><Pencil size={16} /> Edit ticket</button>
            <button className="button button-danger-outline" type="button" onClick={() => setTicketToDelete(true)}><Trash2 size={16} /> Delete</button>
          </>
        )}
      />

      <section className="panel detail-panel">
        {editing ? (
          <form id="ticket-edit-form" className="ticket-form detail-edit-form" onSubmit={handleSave}>
            <div className="form-field">
              <label htmlFor="edit-title">Ticket title</label>
              <input id="edit-title" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} maxLength={160} required />
            </div>
            <div className="form-field">
              <label htmlFor="edit-description">Description</label>
              <textarea id="edit-description" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} rows="7" required />
            </div>
            <div className="form-grid-two">
              <div className="form-field">
                <label htmlFor="edit-category">Category</label>
                <select id="edit-category" value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}>
                  {!ticketCategories.includes(form.category) && <option value={form.category}>{form.category}</option>}
                  {ticketCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="edit-status">Status</label>
                <select id="edit-status" value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}>
                  {ticketStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="edit-priority">Priority</label>
                <select id="edit-priority" value={form.priority} onChange={(event) => setForm((current) => ({ ...current, priority: event.target.value }))}>
                  {ticketPriorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                </select>
              </div>
            </div>
          </form>
        ) : (
          <>
            <div className="detail-title-row">
              <div>
                <div className="detail-eyebrow">{ticket.category}</div>
                <h2 className="detail-title">{ticket.title}</h2>
              </div>
              <div className="detail-badges"><StatusBadge status={ticket.status} /><PriorityBadge priority={ticket.priority} /></div>
            </div>
            <div className="detail-divider" />
            <h3 className="detail-section-label">Description</h3>
            <p className="detail-description">{ticket.description}</p>
            <div className="detail-meta">
              <div><CalendarDays size={16} aria-hidden="true" /><span>Created <strong>{formatDate(ticket.createdAt)}</strong></span></div>
              <div><CalendarDays size={16} aria-hidden="true" /><span>Last updated <strong>{formatDate(ticket.updatedAt)}</strong></span></div>
            </div>
          </>
        )}
      </section>

      <ConfirmDialog
        open={ticketToDelete}
        title="Delete this ticket?"
        message={`“${ticket.title}” will be permanently removed.`}
        busy={deleting}
        onCancel={() => !deleting && setTicketToDelete(false)}
        onConfirm={handleDelete}
      />
    </div>
  )
}

export default TicketDetails