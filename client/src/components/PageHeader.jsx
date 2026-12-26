import { Link } from 'react-router-dom'

export default function PageHeader({ eyebrow, title, description, action, actionLabel }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {action && <Link className="primary-button heading-action" to={action}>{actionLabel}</Link>}
    </div>
  )
}
