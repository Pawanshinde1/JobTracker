import { AlertTriangle, LoaderCircle } from 'lucide-react'

export default function ConfirmDialog({ open, title, description, busy, onCancel, onConfirm }) {
  if (!open) return null
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !busy && onCancel()}>
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-description">
        <span className="dialog-icon"><AlertTriangle size={21} /></span>
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-description">{description}</p>
        <div className="dialog-actions">
          <button className="secondary-button" type="button" onClick={onCancel} disabled={busy}>Keep application</button>
          <button className="danger-button" type="button" onClick={onConfirm} disabled={busy}>
            {busy && <LoaderCircle className="loading-icon" size={16} />}
            {busy ? 'Deleting…' : 'Delete application'}
          </button>
        </div>
      </section>
    </div>
  )
}
