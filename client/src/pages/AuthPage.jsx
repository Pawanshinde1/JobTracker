import { useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Check, CircleCheck, LockKeyhole } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { isAuthenticated, login, register } = useAuth()
  const notify = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const update = (field) => (event) => setForm((previous) => ({ ...previous, [field]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isRegister) {
        const result = await register({ name: form.name, email: form.email, password: form.password })
        notify(`Welcome, ${result.user.name}. Your account is ready.`)
      } else {
        const result = await login({ email: form.email, password: form.password })
        notify(`Welcome back, ${result.user.name}.`)
      }
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'We could not complete that request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link className="brand auth-brand" to="/login">
          <span className="brand-mark"><BriefcaseBusiness size={20} strokeWidth={2.4} /></span>
          <span>track<span className="brand-accent">wise</span></span>
        </Link>
        <div className="story-content">
          <span className="story-kicker"><span /> YOUR NEXT CHAPTER STARTS HERE</span>
          <h1>A little more clarity in your job search.</h1>
          <p>Bring your applications, conversations, and next steps into one calm workspace.</p>
          <div className="story-proof">
            <span className="proof-icon"><CircleCheck size={17} /></span>
            <span>One place for every opportunity you’re pursuing</span>
          </div>
          <div className="story-proof">
            <span className="proof-icon"><Check size={17} /></span>
            <span>A clear view of where each application stands</span>
          </div>
        </div>
        <div className="story-footer">Make your next move with intention.</div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">
            <span className="brand-mark"><BriefcaseBusiness size={20} /></span>
            <span>track<span className="brand-accent">wise</span></span>
          </div>
          <div className="auth-heading">
            <span className="auth-lock"><LockKeyhole size={18} /></span>
            <p className="eyebrow">{isRegister ? 'START YOUR WORKSPACE' : 'WELCOME BACK'}</p>
            <h2>{isRegister ? 'Create your account' : 'Sign in to Trackwise'}</h2>
            <p>{isRegister ? 'A few details and you’re ready to go.' : 'Pick up right where your job search left off.'}</p>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {isRegister && (
              <label className="field-label">
                Full name
                <input autoComplete="name" required maxLength={100} value={form.name} onChange={update('name')} placeholder="Jordan Lee" />
              </label>
            )}
            <label className="field-label">
              Email address
              <input type="email" autoComplete="email" required value={form.email} onChange={update('email')} placeholder="you@example.com" />
            </label>
            <label className="field-label">
              Password
              <input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={isRegister ? 8 : undefined} required value={form.password} onChange={update('password')} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} />
            </label>

            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="primary-button auth-submit" type="submit" disabled={submitting}>
              {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? 'Already have an account?' : 'New to Trackwise?'}{' '}
            <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link>
          </p>
          <p className="auth-secure">Your job search, organized and private.</p>
        </div>
      </section>
    </main>
  )
}
