import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getSubjects, createSubject, analyzeFace, analyzeVoice, confirmAttend, teacherRecords } from '../../api/client'
import Navbar from '../../components/Navbar'
import StatCard from '../../components/StatCard'
import SubjectCard from '../../components/SubjectCard'
import { Plus, Camera, Mic, BarChart3, Upload, X, CheckCircle, XCircle, Share2, BookOpen } from 'lucide-react'

export default function TeacherDashboard() {
  const { teacher, logoutTeacher } = useAuth()
  const nav = useNavigate()

  useEffect(() => { if (!teacher) nav('/teacher') }, [teacher])

  const [tab, setTab] = useState('attendance')
  const [subjects, setSubjects] = useState([])

  useEffect(() => {
    if (teacher) getSubjects(teacher.teacher_id).then(r => setSubjects(r.data))
  }, [teacher])

  if (!teacher) return null

  const totalStudents = subjects.reduce((a, s) => a + (s.total_students || 0), 0)
  const totalClasses = subjects.reduce((a, s) => a + (s.total_classes || 0), 0)

  const handleLogout = () => { logoutTeacher(); nav('/') }

  return (
    <div style={{ minHeight: '100vh', background: '#F1F5F9' }}>
      <Navbar userName={teacher.name} onLogout={handleLogout} />

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2rem' }}>
          <StatCard icon="📚" label="Subjects" value={subjects.length} />
          <StatCard icon="👥" label="Students" value={totalStudents} />
          <StatCard icon="📅" label="Sessions" value={totalClasses} />
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 10, marginBottom: '1.5rem' }}>
          {[
            { id: 'attendance', label: 'Take Attendance', icon: <Camera size={15} /> },
            { id: 'subjects',   label: 'My Subjects',    icon: <BookOpen size={15} /> },
            { id: 'records',    label: 'Records',        icon: <BarChart3 size={15} /> },
          ].map(t => (
            <button key={t.id}
              className={tab === t.id ? 'btn-primary' : 'btn-ghost'}
              onClick={() => setTab(t.id)}
              style={{ padding: '9px 18px', fontSize: '0.88rem' }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {tab === 'attendance' && <AttendanceTab subjects={subjects} />}
        {tab === 'subjects'   && <SubjectsTab subjects={subjects} setSubjects={setSubjects} teacher={teacher} />}
        {tab === 'records'    && <RecordsTab teacher={teacher} />}
      </div>
    </div>
  )
}

// ── Take Attendance ───────────────────────────────────────────────────────────

function AttendanceTab({ subjects }) {
  const [selectedId, setSelectedId] = useState('')
  const [images, setImages] = useState([])
  const [imageURLs, setImageURLs] = useState([])
  const [results, setResults] = useState(null)
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState('face')
  const [voiceFile, setVoiceFile] = useState(null)
  const [saved, setSaved] = useState(false)
  const fileRef = useRef()
  const savedTimerRef = useRef(null)

  useEffect(() => { if (subjects.length) setSelectedId(String(subjects[0].subject_id)) }, [subjects])

  useEffect(() => {
    const urls = images.map(f => URL.createObjectURL(f))
    setImageURLs(urls)
    return () => urls.forEach(url => URL.revokeObjectURL(url))
  }, [images])

  useEffect(() => () => { if (savedTimerRef.current) clearTimeout(savedTimerRef.current) }, [])

  const switchMode = useCallback((next) => {
    if (next === mode) return
    if (results && !confirm('Switch mode? Current results will be cleared.')) return
    setMode(next); setResults(null); setSaved(false)
  }, [mode, results])

  const MAX_PHOTOS = 20
  const addImages = (e) => {
    const files = Array.from(e.target.files)
    setImages(prev => {
      const remaining = MAX_PHOTOS - prev.length
      if (remaining <= 0) { alert(`Maximum ${MAX_PHOTOS} photos allowed.`); return prev }
      if (files.length > remaining) alert(`Only ${remaining} more photo(s) can be added (max ${MAX_PHOTOS}).`)
      return [...prev, ...files.slice(0, remaining)]
    })
    setResults(null); setSaved(false)
    e.target.value = ''
  }

  const runFace = async () => {
    if (!images.length || !selectedId) return
    setLoading(true); setResults(null)
    try {
      const fd = new FormData()
      fd.append('subject_id', selectedId)
      images.forEach(f => fd.append('images', f))
      const { data } = await analyzeFace(fd)
      setResults(data.results); setLogs(data.logs)
    } catch (err) {
      alert(err.response?.data?.detail || 'Analysis failed.')
    } finally { setLoading(false) }
  }

  const runVoice = async () => {
    if (!voiceFile || !selectedId) return
    setLoading(true); setResults(null)
    try {
      const fd = new FormData()
      fd.append('subject_id', selectedId)
      fd.append('audio', voiceFile)
      const { data } = await analyzeVoice(fd)
      setResults(data.results); setLogs(data.logs)
    } catch (err) {
      alert(err.response?.data?.detail || 'Voice analysis failed.')
    } finally { setLoading(false) }
  }

  const save = async () => {
    await confirmAttend(logs)
    setResults(null); setImages([]); setLogs([])
    setSaved(true)
    savedTimerRef.current = setTimeout(() => setSaved(false), 4000)
  }

  if (!subjects.length) return (
    <EmptyState icon="📚" text="No subjects yet. Create one in My Subjects." />
  )

  return (
    <div className="card" style={{ padding: '1.75rem' }}>
      <h2 style={{ margin: '0 0 1.25rem', fontSize: '1.25rem', color: '#0F172A' }}>Take AI Attendance</h2>

      <div style={{ display: 'flex', gap: 12, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <label className="label">Subject</label>
          <select className="input" value={selectedId} onChange={e => { setSelectedId(e.target.value); setResults(null) }}>
            {subjects.map(s => <option key={s.subject_id} value={s.subject_id}>{s.name} — {s.subject_code}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
          <button className={mode === 'face' ? 'btn-primary' : 'btn-ghost'} onClick={() => switchMode('face')} style={{ padding: '10px 16px' }}>
            <Camera size={14} /> Face
          </button>
          <button className={mode === 'voice' ? 'btn-primary' : 'btn-ghost'} onClick={() => switchMode('voice')} style={{ padding: '10px 16px' }}>
            <Mic size={14} /> Voice
          </button>
        </div>
      </div>

      {mode === 'face' && (
        <>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={addImages} style={{ display: 'none' }} />
          <div style={{ display: 'flex', gap: 10, marginBottom: images.length ? '1rem' : 0 }}>
            <button className="btn-secondary" onClick={() => fileRef.current.click()} style={{ padding: '9px 16px', fontSize: '0.85rem' }}>
              <Upload size={14} /> Add Photos
            </button>
            {images.length > 0 && (
              <>
                <button className="btn-primary" onClick={runFace} disabled={loading} style={{ padding: '9px 16px', fontSize: '0.85rem' }}>
                  {loading ? 'Analyzing…' : '🔍 Run Analysis'}
                </button>
                <button className="btn-ghost" onClick={() => { setImages([]); setResults(null) }} style={{ padding: '9px 12px' }}>
                  <X size={14} />
                </button>
              </>
            )}
          </div>
          {imageURLs.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginTop: 10 }}>
              {imageURLs.map((url, i) => (
                <img key={i} src={url} alt={`Photo ${i+1}`}
                  style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 10, border: '1px solid #E2E8F0' }} />
              ))}
            </div>
          )}
        </>
      )}

      {mode === 'voice' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <VoiceRecorderInline onRecorded={setVoiceFile} />
          {voiceFile && (
            <button className="btn-primary" onClick={runVoice} disabled={loading} style={{ alignSelf: 'flex-start', padding: '9px 18px', fontSize: '0.85rem' }}>
              {loading ? 'Analyzing…' : '🔍 Analyze Audio'}
            </button>
          )}
        </div>
      )}

      {saved && (
        <div style={{ marginTop: '1.25rem', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 10, padding: '10px 16px', color: '#166534', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckCircle size={16} /> Attendance saved successfully!
        </div>
      )}

      {results && (
        <div style={{ marginTop: '1.5rem' }}>
          <h3 style={{ color: '#0F172A', margin: '0 0 12px', fontSize: '1rem' }}>Results</h3>
          <AttendanceTable results={results} />
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <button className="btn-primary" onClick={save} style={{ padding: '10px 20px', fontSize: '0.88rem' }}>
              <CheckCircle size={15} /> Confirm & Save
            </button>
            <button className="btn-ghost" onClick={() => setResults(null)} style={{ padding: '10px 16px', fontSize: '0.88rem' }}>
              Discard
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function VoiceRecorderInline({ onRecorded }) {
  const [recording, setRecording] = useState(false)
  const [audioURL, setAudioURL] = useState(null)
  const mediaRef = useRef(null)
  const chunksRef = useRef([])

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      alert('Your browser does not support audio recording.')
      return
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    })
    const recorder = new MediaRecorder(stream)
    mediaRef.current = recorder; chunksRef.current = []
    recorder.ondataavailable = e => chunksRef.current.push(e.data)
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
      setAudioURL(URL.createObjectURL(blob))
      onRecorded(new File([blob], 'audio.webm', { type: 'audio/webm' }))
      stream.getTracks().forEach(t => t.stop())
    }
    recorder.start(); setRecording(true)
  }
  const stop = () => { mediaRef.current?.stop(); setRecording(false) }
  const clear = () => { setAudioURL(null); onRecorded(null) }

  return (
    <div>
      <p style={{ color: '#64748B', fontSize: '0.85rem', margin: '0 0 10px' }}>
        Record students saying "I am present". AI will identify each voice.
      </p>
      {!audioURL ? (
        <button type="button" className={recording ? 'btn-danger' : 'btn-ghost'} onClick={recording ? stop : start}>
          <Mic size={14} /> {recording ? 'Stop Recording' : 'Start Recording'}
        </button>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <audio src={audioURL} controls style={{ height: 36, flex: 1 }} />
          <button className="btn-ghost" onClick={clear} style={{ padding: '7px 12px' }}><X size={14} /></button>
        </div>
      )}
    </div>
  )
}

function AttendanceTable({ results }) {
  return (
    <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
        <thead>
          <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
            {['Name', 'Source', 'Status'].map(h => (
              <th key={h} style={{ padding: '10px 14px', textAlign: 'left', color: '#64748B', fontWeight: 600 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
              <td style={{ padding: '10px 14px', fontWeight: 500, color: '#0F172A' }}>{r.name}</td>
              <td style={{ padding: '10px 14px', color: '#64748B', fontSize: '0.82rem' }}>{r.source}</td>
              <td style={{ padding: '10px 14px' }}>
                {r.is_present
                  ? <span style={{ color: '#37352F', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}><CheckCircle size={14} /> Present</span>
                  : <span style={{ color: '#9B9A97', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}><XCircle size={14} /> Absent</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Subjects ──────────────────────────────────────────────────────────────────

function SubjectsTab({ subjects, setSubjects, teacher }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', subject_code: '', section: '' })
  const [loading, setLoading] = useState(false)

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleCreate = async (e) => {
    e.preventDefault(); setLoading(true)
    try {
      await createSubject({ ...form, teacher_id: teacher.teacher_id })
      const { data } = await getSubjects(teacher.teacher_id)
      setSubjects(data); setShowForm(false)
      setForm({ name: '', subject_code: '', section: '' })
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to create subject.')
    } finally { setLoading(false) }
  }

  const copyJoinLink = (code) => {
    const url = `${window.location.origin}/student?join-code=${code}`
    navigator.clipboard.writeText(url)
    alert('Join link copied!')
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#0F172A' }}>My Subjects</h2>
        <button className="btn-primary" onClick={() => setShowForm(v => !v)} style={{ padding: '9px 16px', fontSize: '0.85rem' }}>
          <Plus size={14} /> New Subject
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderTop: '4px solid #37352F' }}>
          <h3 style={{ margin: '0 0 16px', color: '#0F172A', fontSize: '1rem' }}>Create Subject</h3>
          <form onSubmit={handleCreate} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: 2, minWidth: 160 }}>
              <label className="label">Subject Name</label>
              <input className="input" placeholder="e.g. Mathematics" value={form.name} onChange={set('name')} required />
            </div>
            <div style={{ flex: 1, minWidth: 120 }}>
              <label className="label">Code</label>
              <input className="input" placeholder="MATH101" value={form.subject_code} onChange={set('subject_code')} required />
            </div>
            <div style={{ flex: 1, minWidth: 100 }}>
              <label className="label">Section</label>
              <input className="input" placeholder="A" value={form.section} onChange={set('section')} required />
            </div>
            <button className="btn-primary" type="submit" disabled={loading} style={{ padding: '10px 18px' }}>
              {loading ? 'Creating…' : 'Create'}
            </button>
          </form>
        </div>
      )}

      {!subjects.length
        ? <EmptyState icon="📚" text="No subjects yet. Create your first one above." />
        : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '1rem' }}>
            {subjects.map(s => (
              <SubjectCard key={s.subject_id}
                name={s.name} code={s.subject_code} section={s.section}
                stats={[
                  { icon: '👥', label: 'Students', value: s.total_students },
                  { icon: '📅', label: 'Classes',  value: s.total_classes },
                ]}
                footer={
                  <button className="btn-ghost" onClick={() => copyJoinLink(s.subject_code)}
                    style={{ padding: '7px 12px', fontSize: '0.8rem', width: '100%', justifyContent: 'center' }}>
                    <Share2 size={13} /> Share Join Link
                  </button>
                }
              />
            ))}
          </div>
        )}
    </div>
  )
}

// ── Records ───────────────────────────────────────────────────────────────────

function RecordsTab({ teacher }) {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    teacherRecords(teacher.teacher_id)
      .then(r => setRecords(r.data))
      .finally(() => setLoading(false))
  }, [teacher])

  if (loading) return <p style={{ color: '#64748B', padding: '2rem 0' }}>Loading records…</p>
  if (!records.length) return <EmptyState icon="📊" text="No attendance records yet." />

  // Group by timestamp + subject
  const grouped = {}
  records.forEach(r => {
    const key = `${r.timestamp?.split('.')[0]}__${r.subject_id}`
    if (!grouped[key]) grouped[key] = { time: r.timestamp, subject: r.subjects?.name, code: r.subjects?.subject_code, present: 0, total: 0 }
    grouped[key].total++
    if (r.is_present) grouped[key].present++
  })

  const rows = Object.values(grouped).sort((a, b) => b.time?.localeCompare(a.time))

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
        <thead>
          <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
            {['Time', 'Subject', 'Code', 'Attendance'].map(h => (
              <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#64748B', fontWeight: 600 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
              <td style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.82rem' }}>
                {new Date(r.time).toLocaleString()}
              </td>
              <td style={{ padding: '12px 16px', fontWeight: 500, color: '#0F172A' }}>{r.subject}</td>
              <td style={{ padding: '12px 16px' }}><span className="badge">{r.code}</span></td>
              <td style={{ padding: '12px 16px', color: '#37352F', fontWeight: 600 }}>✅ {r.present} / {r.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EmptyState({ icon, text }) {
  return (
    <div style={{ textAlign: 'center', padding: '3rem 1rem', background: 'white', borderRadius: 18, border: '1px solid #E2E8F0' }}>
      <p style={{ fontSize: '2.5rem', margin: 0 }}>{icon}</p>
      <p style={{ color: '#64748B', fontSize: '0.95rem', margin: '0.5rem 0 0' }}>{text}</p>
    </div>
  )
}
