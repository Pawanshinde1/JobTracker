import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, BriefcaseBusiness, CalendarDays, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../api/client.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { ErrorState, LoadingState } from '../components/Feedback.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useToast } from '../context/ToastContext.jsx'

function formattedDate(value) {
  if (!value) return 'Not specified'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Not specified' : new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' }).format(date)
}

function formattedSalary(value) {
  return value === null || value === undefined ? 'Not listed' : new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value)
}

export default function JobDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notify = useToast()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const loadJob = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get(`/jobs/${id}`, { signal })
      setJob(data.job)
    } catch (requestError) {
      if (requestError.code !== 'ERR_CANCELED') {
        setError(requestError.response?.data?.error || 'Could not load this application.')
      }
    } finally {
      if (!signal.aborted) setLoading(false)
    }
  }, [id])

  useEffect(() => {
    const controller = new AbortController()
    loadJob(controller.signal)
    return () => controller.abort()
  }, [loadJob])

  const remove = async () => {
    setDeleting(true)
    setDeleteError('')
    try {
      await api.delete(`/jobs/${id}`)
      notify('Application deleted.')
      navigate('/jobs', { replace: true })
    } catch (requestError) {
      setDeleteError(requestError.response?.data?.error || 'Could not delete this application.')
      setDeleting(false)
    }
  }

  if (loading) return <LoadingState label="Loading application details" />
  if (error) return <ErrorState message={error} onRetry={() => loadJob(new AbortController().signal)} />
  if (!job) return null

  return (
    <>
      <Link className="back-link" to="/jobs"><ArrowLeft size={16} /> All applications</Link>
      <section className="details-hero content-card">
        <span className="details-company-mark">{job.companyName?.charAt(0)?.toUpperCase() || 'J'}</span>
        <div className="details-title-copy">
          <p className="eyebrow">APPLICATION DETAILS</p>
          <h1>{job.jobRole}</h1>
          <p className="details-company-line"><strong>{job.companyName}</strong>{job.location && <><span>·</span><MapPin size={15} /> {job.location}</>}</p>
        </div>
        <div className="details-actions">
          <Link className="secondary-button" to={`/jobs/${job.id}/edit`}><Pencil size={16} /> Edit</Link>
          <button className="danger-outline-button" type="button" onClick={() => setDialogOpen(true)}><Trash2 size={16} /> Delete</button>
        </div>
      </section>

      {deleteError && <ErrorState message={deleteError} />}

      <div className="details-grid">
        <section className="content-card detail-card">
          <div className="detail-card-heading"><span className="panel-heading-icon"><BriefcaseBusiness size={17} /></span><h2>Application overview</h2></div>
          <div className="detail-facts">
            <div><span>Status</span><StatusBadge status={job.status} /></div>
            <div><span>Application date</span><strong className="fact-date"><CalendarDays size={15} />{formattedDate(job.applicationDate)}</strong></div>
            <div><span>Job type</span><strong>{job.jobType || 'Not specified'}</strong></div>
            <div><span>Salary</span><strong>{formattedSalary(job.salary)}</strong></div>
          </div>
          {job.jobUrl && <a className="posting-link" href={job.jobUrl} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Open job posting</a>}
        </section>

        <section className="content-card detail-card notes-card">
          <div className="detail-card-heading"><span className="notes-mark">N</span><h2>Notes</h2></div>
          {job.notes ? <p className="job-notes">{job.notes}</p> : <p className="notes-empty">No notes added yet.</p>}
        </section>
      </div>

      <ConfirmDialog
        open={dialogOpen}
        title="Delete this application?"
        description={`This will permanently remove ${job.jobRole} at ${job.companyName} from your tracker.`}
        busy={deleting}
        onCancel={() => setDialogOpen(false)}
        onConfirm={remove}
      />
    </>
  )
}
