import { useState } from 'react'
import { ArrowLeft, Send } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import { useToast } from '../components/useToast.js'
import { createTicket, getApiErrorMessage, ticketCategories, ticketPriorities } from '../services/ticketService.js'

const initialForm = { title: '', description: '', category: '', priority: 'Medium' }

function CreateTicket() {
  const navigate = useNavigate()
  const notify = useToast()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [requestError, setRequestError] = useState('')

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setRequestError('')
  }

  const validate = () => {
    const nextErrors = {}
    if (!form.title.trim()) nextErrors.title = 'Enter a ticket title.'
    if (!form.description.trim()) nextErrors.description = 'Add a description of the issue.'
    if (!form.category) nextErrors.category = 'Choose a category.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    setRequestError('')
    try {
      await createTicket({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        priority: form.priority,
      })
      notify('Ticket created successfully.')
      navigate('/tickets')
    } catch (error) {
      const message = getApiErrorMessage(error)
      setRequestError(message)
      notify(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-stack form-page">
      <PageHeader title="Create ticket" description="Describe the issue so the right person can help." />
      <section className="panel form-panel">
        <form className="ticket-form" onSubmit={handleSubmit} noValidate>
          <div className="form-section-title">Ticket information</div>
          <div className="form-field">
            <label htmlFor="ticket-title">Ticket title <span className="required-mark">*</span></label>
            <input id="ticket-title" name="title" value={form.title} onChange={updateField} placeholder="Briefly describe the issue" maxLength={160} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'title-error' : undefined} />
            {errors.title && <span className="field-error" id="title-error">{errors.title}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="ticket-description">Description <span className="required-mark">*</span></label>
            <textarea id="ticket-description" name="description" value={form.description} onChange={updateField} placeholder="Include what happened and any steps to reproduce it" rows="6" maxLength={4000} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'description-error' : undefined} />
            <div className="field-meta">
              {errors.description ? <span className="field-error" id="description-error">{errors.description}</span> : <span>Be as specific as possible.</span>}
              <span>{form.description.length}/4000</span>
            </div>
          </div>
          <div className="form-grid-two">
            <div className="form-field">
              <label htmlFor="ticket-category">Category <span className="required-mark">*</span></label>
              <select id="ticket-category" name="category" value={form.category} onChange={updateField} aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? 'category-error' : undefined}>
                <option value="">Select a category</option>
                {ticketCategories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
              {errors.category && <span className="field-error" id="category-error">{errors.category}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="ticket-priority">Priority</label>
              <select id="ticket-priority" name="priority" value={form.priority} onChange={updateField}>
                {ticketPriorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
              </select>
            </div>
          </div>
          {requestError && <div className="form-request-error" role="alert">{requestError}</div>}
          <div className="form-actions">
            <Link className="button button-secondary" to="/tickets"><ArrowLeft size={16} /> Cancel</Link>
            <button className="button button-primary" type="submit" disabled={submitting}>
              <Send size={16} aria-hidden="true" /> {submitting ? 'Creating…' : 'Create ticket'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default CreateTicket