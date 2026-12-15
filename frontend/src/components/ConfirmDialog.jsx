import { AlertTriangle, X } from 'lucide-react'

function ConfirmDialog({ open, title, message, confirmLabel = 'Delete ticket', busy = false, onCancel, onConfirm }) {
  if (!open) return null

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !busy && onCancel()}>
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
        <button className="icon-button dialog-close" type="button" aria-label="Close dialog" onClick={onCancel} disabled={busy}>
          <X size={18} />
        </button>
        <div className="dialog-icon"><AlertTriangle size={21} aria-hidden="true" /></div>
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-message">{message}</p>
        <div className="dialog-actions">
          <button className="button button-secondary" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className="button button-danger" type="button" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  )
}

export default ConfirmDialog