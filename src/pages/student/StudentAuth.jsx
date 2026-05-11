import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { studentFaceLogin, studentRegister } from '../../api/client'
import WebcamCapture from '../../components/WebcamCapture'
import VoiceRecorder from '../../components/VoiceRecorder'
import { ArrowLeft, UserPlus } from 'lucide-react'

export default function StudentAuth() {
  const [capturedFile, setCapturedFile] = useState(null)
  const [status, setStatus] = useState(null)   // null | 'scanning' | 'not_found' | 'error'
  const [message, setMessage] = useState('')
  const [showRegister, setShowRegister] = useState(false)
  const [name, setName] = useState('')
  const [voiceFile, setVoiceFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const { loginStudent } = useAuth()
  const nav = useNavigate()

  const handleCapture = useCallback(async (file) => {
    setCapturedFile(file)
    setShowRegister(false)
    setStatus(null)
    if (!file) return

    setStatus('scanning')
    try {
      const fd = new FormData()
      fd.append('image', file)
      const { data } = await studentFaceLogin(fd)
      loginStudent(data)
      nav('/student/dashboard')
    } catch (err) {
      const detail = err.response?.data?.detail
      if (detail === 'no_face') setMessage('No face detected. Center your face and try again.')
      else if (detail === 'multiple_faces') setMessage('Multiple faces detected. Only one person at a time.')
      else { setMessage('Face not recognized. Are you new?'); setShowRegister(true) }
      setStatus('error')
    }
  }, [loginStudent, nav])

  const handleRegister = async (e) => {
    e.preventDefault()
    if (!name || !capturedFile) return
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('name', name)
      fd.append('face_image', capturedFile)
      if (voiceFile) fd.append('voice_audio', voiceFile)
      const { data } = await studentRegister(fd)
      loginStudent(data)
      nav('/student/dashboard')
    } catch (err) {
      setMessage(err.response?.data?.detail || 'Registration failed.')
      setStatus('error')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F1F5F9', padding: '2rem' }}>
      <div style={{ maxWidth: 520, margin: '0 auto' }}>
        <button className="btn-ghost" style={{ marginBottom: 24, fontSize: '0.82rem', padding: '7px 14px' }} onClick={() => nav('/')}>
          <ArrowLeft size={14} /> Back to Home
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <span className="font-brand" style={{ fontSize: '1.3rem', letterSpacing: 1, color: '#37352F' }}>
            ATTENDLY
          </span>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
          <h2 style={{ color: '#0F172A', margin: '0 0 4px', fontSize: '1.5rem', fontWeight: 700 }}>Student Sign In</h2>
          <p style={{ color: '#64748B', margin: '0 0 24px', fontSize: '0.88rem' }}>
            Look at your camera to log in with Face ID. No password needed.
          </p>

          <WebcamCapture onCapture={handleCapture} />

          {status === 'scanning' && (
            <div style={{ textAlign: 'center', marginTop: 16, color: '#787774', fontWeight: 600, fontSize: '0.9rem' }}>
              ⏳ Scanning with AI…
            </div>
          )}

          {status === 'error' && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: '10px 14px', color: '#DC2626', fontSize: '0.85rem', marginTop: 14 }}>
              {message}
            </div>
          )}
        </div>

        {showRegister && (
          <div className="card" style={{ padding: '2rem', marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <UserPlus size={18} color="#37352F" />
              <h3 style={{ margin: 0, color: '#0F172A', fontWeight: 700 }}>Create your profile</h3>
            </div>
            <p style={{ color: '#64748B', fontSize: '0.85rem', margin: '0 0 20px' }}>
              Your face photo above will be used for all future logins.
            </p>

            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="label">Full Name</label>
                <input className="input" placeholder="e.g. Hamza Rizvi" value={name} onChange={e => setName(e.target.value)} required />
              </div>

              <VoiceRecorder
                label="Optional: Voice enrollment — enables voice-based attendance"
                onRecorded={setVoiceFile}
              />

              <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
                <UserPlus size={15} /> {loading ? 'Creating profile…' : 'Create Account'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
