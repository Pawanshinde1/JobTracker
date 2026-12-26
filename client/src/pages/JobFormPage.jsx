import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/client.js'
import { ErrorState, LoadingState } from '../components/Feedback.jsx'
import JobForm from '../components/JobForm.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function JobFormPage({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const notify = useToast()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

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
    if (!isEdit) return undefined
    const controller = new AbortController()
    loadJob(controller.signal)
    return () => controller.abort()
  }, [isEdit, loadJob])

  const save = async (payload) => {
    setSaving(true)
    setError('')
    try {
      const { data } = isEdit
        ? await api.patch(`/jobs/${id}`, payload)
        : await api.post('/jobs', payload)
      notify(isEdit ? 'Application updated.' : 'Application added.')
      navigate(`/jobs/${data.job.id}`, { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not save this application. Please try again.')
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={isEdit ? 'UPDATE YOUR TRACKER' : 'NEW OPPORTUNITY'}
        title={isEdit ? 'Edit application' : 'Add an application'}
        description={isEdit ? 'Keep the details and next steps up to date.' : 'Capture the details now, then keep your search moving.'}
      />
      {loading ? <LoadingState label="Loading application details" /> : error && isEdit && !job ? (
        <ErrorState message={error} onRetry={() => loadJob(new AbortController().signal)} />
      ) : (
        <div className="form-card content-card">
          <JobForm initialData={job} onSubmit={save} saving={saving} error={error} submitLabel={isEdit ? 'Save changes' : 'Save application'} />
        </div>
      )}
    </>
  )
}
