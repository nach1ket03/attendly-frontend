import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getStudentSubjects, studentRecords, unenrollStudent } from '../../api/client'
import Navbar from '../../components/Navbar'
import StatCard from '../../components/StatCard'
import SubjectCard from '../../components/SubjectCard'

export default function StudentDashboard() {
  const { student, logoutStudent } = useAuth()
  const nav = useNavigate()

  useEffect(() => { if (!student) nav('/student') }, [student])

  const [subjects, setSubjects] = useState([])
  const [logs, setLogs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [visibleLogs, setVisibleLogs] = useState(20)

  useEffect(() => {
    if (!student) return
    Promise.all([
      getStudentSubjects(student.student_id),
      studentRecords(student.student_id),
    ]).then(([sr, lr]) => {
      setSubjects(sr.data)
      setLogs(lr.data)
    }).finally(() => setLoading(false))
  }, [student])

  if (!student) return null

  // Build per-subject stats
  const statsMap = {}
  logs.forEach(l => {
    if (!statsMap[l.subject_id]) statsMap[l.subject_id] = { total: 0, attended: 0 }
    statsMap[l.subject_id].total++
    if (l.is_present) statsMap[l.subject_id].attended++
  })

  const totalAttended = Object.values(statsMap).reduce((a, s) => a + s.attended, 0)
  const totalClasses  = Object.values(statsMap).reduce((a, s) => a + s.total,    0)
  const rate = totalClasses ? Math.round(totalAttended / totalClasses * 100) : 0

  const handleUnenroll = async (student_id, subject_id, name) => {
    if (!confirm(`Unenroll from ${name}?`)) return
    await unenrollStudent({ student_id, subject_id })
    setSubjects(prev => prev.filter(s => s.subjects.subject_id !== subject_id))
  }

  const handleLogout = () => { logoutStudent(); nav('/') }

  return (
    <div style={{ minHeight: '100vh', background: '#F1F5F9' }}>
      <Navbar userName={student.name} onLogout={handleLogout} />

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1.5rem' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2rem' }}>
          <StatCard icon="📚" label="Enrolled"  value={subjects.length} />
          <StatCard icon="✅" label="Attended"  value={totalAttended} />
          <StatCard icon="📈" label="Rate"      value={`${rate}%`} />
        </div>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#0F172A' }}>Enrolled Subjects</h2>
        </div>

        {loading
          ? <p style={{ color: '#64748B' }}>Loading…</p>
          : subjects.length === 0
            ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', background: 'white', borderRadius: 18, border: '1px solid #E2E8F0' }}>
                <p style={{ fontSize: '2.5rem', margin: 0 }}>🎓</p>
                <p style={{ color: '#64748B', margin: '0.5rem 0 0' }}>Not enrolled in any subjects. Ask your teacher for a join link.</p>
              </div>
            )
            : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1rem' }}>
                {subjects.map(({ subjects: sub }) => {
                  const s = statsMap[sub.subject_id] || { total: 0, attended: 0 }
                  const pct = s.total ? Math.round(s.attended / s.total * 100) : 0
                  return (
                    <SubjectCard key={sub.subject_id}
                      name={sub.name} code={sub.subject_code} section={sub.section}
                      stats={[
                        { icon: '📅', label: 'Total',    value: s.total },
                        { icon: '✅', label: 'Attended', value: s.attended },
                        { icon: '📈', label: 'Rate',     value: `${pct}%` },
                      ]}
                      footer={
                        <button className="btn-danger" style={{ width: '100%', justifyContent: 'center', fontSize: '0.8rem' }}
                          onClick={() => handleUnenroll(student.student_id, sub.subject_id, sub.name)}>
                          Unenroll
                        </button>
                      }
                    />
                  )
                })}
              </div>
            )}

        {/* Attendance log */}
        {logs.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ color: '#0F172A', margin: '0 0 1rem', fontSize: '1.05rem' }}>Attendance History</h3>
            <div className="card" style={{ overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                    {['Time', 'Subject', 'Status'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: '#64748B', fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...logs].reverse().slice(0, visibleLogs).map((l, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '10px 16px', color: '#64748B', fontSize: '0.8rem' }}>
                        {new Date(l.timestamp).toLocaleString()}
                      </td>
                      <td style={{ padding: '10px 16px', fontWeight: 500, color: '#0F172A' }}>
                        {l.subjects?.name}
                      </td>
                      <td style={{ padding: '10px 16px', fontWeight: 600, color: l.is_present ? '#37352F' : '#9B9A97' }}>
                        {l.is_present ? '✅ Present' : '❌ Absent'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {logs.length > visibleLogs && (
                <div style={{ padding: '12px 16px', borderTop: '1px solid #F1F5F9', textAlign: 'center' }}>
                  <button className="btn-ghost" onClick={() => setVisibleLogs(v => v + 20)}
                    style={{ fontSize: '0.85rem', padding: '7px 18px' }}>
                    Load more ({logs.length - visibleLogs} remaining)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
