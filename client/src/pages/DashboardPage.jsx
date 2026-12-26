import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Check, CircleCheck, Clock3, Plus, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../api/client.js'
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx'
import JobTable from '../components/JobTable.jsx'
import PageHeader from '../components/PageHeader.jsx'

const cards = [
  { key: 'total', label: 'Total applications', icon: BriefcaseBusiness, color: 'blue' },
  { key: 'Applied', label: 'Applied', icon: Clock3, color: 'violet' },
  { key: 'Interview', label: 'Interviews', icon: Check, color: 'amber' },
  { key: 'Offer', label: 'Offers', icon: CircleCheck, color: 'green' },
  { key: 'Rejected', label: 'Rejected', icon: XCircle, color: 'rose' },
]

function getStats(jobs) {
  return {
    total: jobs.length,
    Applied: jobs.filter((job) => job.status === 'Applied').length,
    Interview: jobs.filter((job) => job.status === 'Interview').length,
    Offer: jobs.filter((job) => job.status === 'Offer').length,
    Rejected: jobs.filter((job) => job.status === 'Rejected').length,
  }
}

export default function DashboardPage() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const loadJobs = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/jobs', { signal })
      setJobs(data.jobs)
    } catch (requestError) {
      if (requestError.code !== 'ERR_CANCELED') {
        setError(requestError.response?.data?.error || 'Could not load your job applications.')
      }
    } finally {
      if (!signal.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadJobs(controller.signal)
    return () => controller.abort()
  }, [loadJobs, reloadKey])

  const stats = getStats(jobs)

  return (
    <>
      <PageHeader eyebrow="YOUR WORKSPACE" title="Dashboard" description="A clear view of the opportunities you’re pursuing." action="/jobs/new" actionLabel={<><Plus size={17} /> Add application</>} />
      {error ? <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} /> : (
        <>
          <section className="stats-grid" aria-label="Application summary">
            {cards.map(({ key, label, icon: Icon, color }) => (
              <article className={`stat-card stat-${color}`} key={key}>
                <div className="stat-card-top"><span>{label}</span><span className="stat-icon"><Icon size={18} /></span></div>
                <strong className="stat-value">{loading ? <span className="skeleton-number" /> : stats[key]}</strong>
                <span className="stat-caption">{key === 'total' ? 'Across your job search' : 'Applications in this stage'}</span>
              </article>
            ))}
          </section>

          <section className="dashboard-section">
            <div className="section-heading-row">
              <div><p className="eyebrow">KEEP THE MOMENTUM</p><h2>Recent applications</h2></div>
              <Link className="inline-link" to="/jobs">View all <ArrowRight size={15} /></Link>
            </div>
            <div className="content-card">
              {loading ? <LoadingState label="Loading recent applications" /> : jobs.length === 0 ? (
                <EmptyState title="Your next opportunity starts here" description="Add your first application to keep every step in one place." action="/jobs/new" actionLabel="Add your first job" />
              ) : <JobTable jobs={jobs.slice(0, 5)} />}
            </div>
          </section>

          {!loading && jobs.length > 0 && (
            <section className="dashboard-nudge">
              <span className="nudge-icon"><BriefcaseBusiness size={19} /></span>
              <div><strong>One step at a time.</strong><span>Keep your applications up to date and your next move will feel clearer.</span></div>
              <Link to="/jobs/new" aria-label="Add a job application"><Plus size={18} /></Link>
            </section>
          )}
        </>
      )}
    </>
  )
}
