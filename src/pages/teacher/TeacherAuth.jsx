import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { teacherLogin, teacherRegister } from '../../api/client'
import { ArrowLeft, LogIn, UserPlus } from 'lucide-react'

export default function TeacherAuth() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ username: '', password: '', name: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { loginTeacher } = useAuth()
  const nav = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleLogin = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const { data } = await teacherLogin({ username: form.username, password: form.password })
      loginTeacher(data)
      nav('/teacher/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed.')
    } finally { setLoading(false) }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) { setError("Passwords don't match."); return }
    setError(''); setLoading(true)
    try {
      await teacherRegister({ username: form.username, password: form.password, name: form.name })
      setForm({ username: '', password: '', name: '', confirmPassword: '' })
      setMode('login')
      setError('')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed.')
    } finally { setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#F1F5F9',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Back */}
        <button className="btn-ghost" style={{ marginBottom: 24, fontSize: '0.82rem', padding: '7px 14px' }} onClick={() => nav('/')}>
          <ArrowLeft size={14} /> Back to Home
        </button>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <span className="font-brand" style={{ fontSize: '1.3rem', letterSpacing: 1, color: '#37352F' }}>
            ATTENDLY
          </span>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
          <h2 style={{ color: '#0F172A', margin: '0 0 4px', fontSize: '1.5rem', fontWeight: 700 }}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <p style={{ color: '#64748B', margin: '0 0 24px', fontSize: '0.88rem' }}>
            {mode === 'login' ? 'Sign in to your teacher account.' : 'Set up your teacher profile.'}
          </p>

          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <div>
                <label className="label">Full Name</label>
                <input className="input" placeholder="e.g. Ananya Roy" value={form.name} onChange={set('name')} required />
              </div>
            )}
            <div>
              <label className="label">Username</label>
              <input className="input" placeholder="e.g. ananya.roy" value={form.username} onChange={set('username')} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="Enter password" value={form.password} onChange={set('password')} required />
            </div>
            {mode === 'register' && (
              <div>
                <label className="label">Confirm Password</label>
                <input className="input" type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={set('confirmPassword')} required />
              </div>
            )}

            {error && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: '10px 14px', color: '#DC2626', fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: 4, width: '100%', justifyContent: 'center', padding: '12px' }}>
              {mode === 'login' ? <><LogIn size={15} /> {loading ? 'Signing in…' : 'Sign In'}</> : <><UserPlus size={15} /> {loading ? 'Creating…' : 'Create Account'}</>}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, borderTop: '1px solid #F1F5F9', paddingTop: 16 }}>
            <span style={{ color: '#64748B', fontSize: '0.85rem' }}>
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            </span>
            <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
              style={{ color: '#37352F', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}>
              {mode === 'login' ? 'Register' : 'Sign In'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
