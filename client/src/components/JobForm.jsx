import { useState } from 'react'
import { ArrowLeft, LoaderCircle, Save } from 'lucide-react'
import { Link } from 'react-router-dom'

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary', 'Other']
const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected']

function dateInputValue(value) {
  if (!value) return new Date().toISOString().slice(0, 10)
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

export default function JobForm({ initialData, onSubmit, saving, error, submitLabel }) {
  const [form, setForm] = useState({
    companyName: initialData?.companyName || '',
    jobRole: initialData?.jobRole || '',
    location: initialData?.location || '',
    salary: initialData?.salary ?? '',
    jobType: initialData?.jobType || 'Full-time',
    applicationDate: dateInputValue(initialData?.applicationDate),
    jobUrl: initialData?.jobUrl || '',
    notes: initialData?.notes || '',
    status: initialData?.status || 'Applied',
  })

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const submit = (event) => {
    event.preventDefault()
    onSubmit({
      ...form,
      salary: form.salary === '' ? null : Number(form.salary),
    })
  }

  return (
    <form className="job-form" onSubmit={submit}>
      <div className="form-section-heading">
        <div><span className="section-number">01</span><h2>Role details</h2></div>
        <p>Start with the basics so you can find this opportunity later.</p>
      </div>

      <div className="form-grid">
        <label className="field-label">
          Company name <span className="required-mark">*</span>
          <input autoFocus maxLength={120} required value={form.companyName} onChange={update('companyName')} placeholder="Company or organization" />
        </label>
        <label className="field-label">
          Job role <span className="required-mark">*</span>
          <input maxLength={120} required value={form.jobRole} onChange={update('jobRole')} placeholder="e.g. Product Designer" />
        </label>
        <label className="field-label">
          Location
          <input maxLength={160} value={form.location} onChange={update('location')} placeholder="City, region, or remote" />
        </label>
        <label className="field-label">
          Job type <span className="required-mark">*</span>
          <select required value={form.jobType} onChange={update('jobType')}>
            {JOB_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <label className="field-label">
          Salary
          <input type="number" min="0" step="1" value={form.salary} onChange={update('salary')} placeholder="Optional" />
          <span className="field-hint">Enter a number in your preferred currency.</span>
        </label>
        <label className="field-label">
          Application date
          <input type="date" value={form.applicationDate} onChange={update('applicationDate')} />
        </label>
        <label className="field-label form-grid-wide">
          Job posting URL
          <input type="url" maxLength={2048} value={form.jobUrl} onChange={update('jobUrl')} placeholder="https://company.com/careers/role" />
        </label>
      </div>

      <div className="form-section-heading form-section-followup">
        <div><span className="section-number">02</span><h2>Keep track</h2></div>
        <p>Add the current stage and anything you want to remember.</p>
      </div>
      <div className="form-grid">
        <label className="field-label">
          Application status
          <select value={form.status} onChange={update('status')}>
            {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <label className="field-label form-grid-wide">
          Notes
          <textarea rows="4" maxLength={5000} value={form.notes} onChange={update('notes')} placeholder="Interview details, contacts, follow-up reminders…" />
        </label>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="job-form-actions">
        <Link to="/jobs" className="secondary-button"><ArrowLeft size={16} /> Cancel</Link>
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? <LoaderCircle className="loading-icon" size={17} /> : <Save size={17} />}
          {saving ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
