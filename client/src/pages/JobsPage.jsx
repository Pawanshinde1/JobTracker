import { useEffect, useState } from 'react'
import { ListFilter, Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import api from '../api/client.js'
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx'
import JobTable from '../components/JobTable.jsx'
import PageHeader from '../components/PageHeader.jsx'

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected']

export default function JobsPage() {
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const { data } = await api.get('/jobs', {
          params: { ...(search.trim() ? { search: search.trim() } : {}), ...(status ? { status } : {}) },
          signal: controller.signal,
        })
        setJobs(data.jobs)
      } catch (requestError) {
        if (requestError.code !== 'ERR_CANCELED') {
          setError(requestError.response?.data?.error || 'Could not load your applications.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 180)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [search, status, reloadKey])

  const clearFilters = () => {
    setSearch('')
    setStatus('')
  }
  const hasFilters = Boolean(search || status)

  return (
    <>
      <PageHeader eyebrow="YOUR OPPORTUNITIES" title="Applications" description="Every opportunity, organized in one place." action="/jobs/new" actionLabel={<><Plus size={17} /> Add application</>} />

      <section className="list-toolbar content-card">
        <label className="search-box">
          <Search size={18} />
          <span className="sr-only">Search by company or role</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search company or role…" />
          {search && <button type="button" className="search-clear" onClick={() => setSearch('')} aria-label="Clear search"><X size={16} /></button>}
        </label>
        <label className="status-filter">
          <SlidersHorizontal size={17} />
          <span className="sr-only">Filter by application status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        {hasFilters && <button className="clear-filters" type="button" onClick={clearFilters}><X size={15} /> Clear</button>}
      </section>

      <section className="applications-panel content-card">
        <div className="panel-heading">
          <div><span className="panel-heading-icon"><ListFilter size={17} /></span><strong>All applications</strong></div>
          {!loading && <span className="result-count">{jobs.length} {jobs.length === 1 ? 'result' : 'results'}</span>}
        </div>
        {error ? <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} /> : loading ? <LoadingState /> : jobs.length === 0 ? (
          hasFilters
            ? <EmptyState title="No matches found" description="Try a different search or clear your filters to see all applications." />
            : <EmptyState title="No applications yet" description="Add a job to start building a clear picture of your search." action="/jobs/new" actionLabel="Add an application" />
        ) : <JobTable jobs={jobs} />}
      </section>
    </>
  )
}
