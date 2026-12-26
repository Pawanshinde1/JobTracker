import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge.jsx'

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date)
}

function formatSalary(value) {
  if (value === null || value === undefined || value === '') return 'Not listed'
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value)
}

export default function JobTable({ jobs }) {
  return (
    <div className="table-scroll">
      <table className="jobs-table">
        <thead>
          <tr>
            <th>Company &amp; role</th>
            <th>Applied</th>
            <th>Job type</th>
            <th>Salary</th>
            <th>Status</th>
            <th><span className="sr-only">Open job</span></th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                <Link className="job-company-cell" to={`/jobs/${job.id}`}>
                  <span className="company-mark">{job.companyName?.charAt(0)?.toUpperCase() || 'J'}</span>
                  <span className="job-primary-copy">
                    <strong>{job.companyName}</strong>
                    <span>{job.jobRole}{job.location ? ` · ${job.location}` : ''}</span>
                  </span>
                </Link>
              </td>
              <td>{formatDate(job.applicationDate)}</td>
              <td>{job.jobType}</td>
              <td>{formatSalary(job.salary)}</td>
              <td><StatusBadge status={job.status} /></td>
              <td><Link className="table-open-link" to={`/jobs/${job.id}`} aria-label={`View ${job.jobRole} at ${job.companyName}`}><ArrowUpRight size={17} /></Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
