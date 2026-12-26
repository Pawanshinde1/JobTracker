import { AlertCircle, BriefcaseBusiness, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

export function LoadingState({ label = 'Loading your applications' }) {
  return (
    <div className="feedback-state" role="status">
      <span className="loading-icon"><LoaderCircle size={22} /></span>
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="feedback-state feedback-error" role="alert">
      <AlertCircle size={21} />
      <span>{message || 'Something went wrong while loading your data.'}</span>
      {onRetry && <button className="text-button" type="button" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function EmptyState({ title, description, action, actionLabel }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><BriefcaseBusiness size={22} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <Link className="primary-button" to={action}>{actionLabel}</Link>}
    </div>
  )
}
