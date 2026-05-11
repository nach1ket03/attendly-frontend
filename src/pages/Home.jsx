import { useNavigate } from 'react-router-dom'
import { GraduationCap, BookOpen, Scan, Mic, BarChart3, QrCode } from 'lucide-react'

const features = [
  { icon: <Scan size={14} />, label: 'Face Recognition' },
  { icon: <Mic size={14} />, label: 'Voice ID' },
  { icon: <BarChart3 size={14} />, label: 'Instant Reports' },
  { icon: <QrCode size={14} />, label: 'QR Enrollment' },
]

export default function Home() {
  const nav = useNavigate()

  return (
    <div style={{
      minHeight: '100vh',
      background: '#F7F6F3',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
    }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 className="font-brand" style={{
          fontSize: '3.5rem', color: '#37352F',
          margin: '0 0 12px', letterSpacing: 2,
        }}>
          ATTENDLY
        </h1>
        <p style={{ color: '#787774', fontSize: '1rem', margin: 0 }}>
          AI-powered attendance, redefined.
        </p>
        <p style={{ color: '#9B9A97', fontSize: '0.85rem', marginTop: 6 }}>
          Face recognition · Voice identification · Instant reports
        </p>
      </div>

      {/* Portal cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', width: '100%', maxWidth: 520 }}>
        <PortalCard
          icon={<GraduationCap size={28} color="#37352F" />}
          title="Student Portal"
          desc="Log in with your face. No passwords needed."
          onClick={() => nav('/student')}
        />
        <PortalCard
          icon={<BookOpen size={28} color="#37352F" />}
          title="Teacher Portal"
          desc="Manage subjects and take AI attendance."
          onClick={() => nav('/teacher')}
        />
      </div>

      {/* Feature badges */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: '2.5rem' }}>
        {features.map(f => (
          <div key={f.label} style={{
            background: '#fff',
            border: '1px solid #E3E2E0',
            padding: '6px 14px',
            borderRadius: 6,
            color: '#787774',
            fontSize: '0.78rem',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {f.icon} {f.label}
          </div>
        ))}
      </div>

      <p style={{ color: '#C7C5BF', fontSize: '0.72rem', marginTop: '3rem' }}>
        Attendly · AI-powered attendance for modern classrooms
      </p>
    </div>
  )
}

function PortalCard({ icon, title, desc, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: '#fff',
        border: '1px solid #E3E2E0',
        borderRadius: 10,
        padding: '1.75rem 1.5rem',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'background 0.15s ease',
      }}
      onMouseEnter={e => e.currentTarget.style.background = '#F7F6F3'}
      onMouseLeave={e => e.currentTarget.style.background = '#fff'}
    >
      <div style={{ marginBottom: 10 }}>{icon}</div>
      <h3 style={{ color: '#37352F', margin: '0 0 7px', fontSize: '0.98rem', fontWeight: 700 }}>{title}</h3>
      <p style={{ color: '#9B9A97', fontSize: '0.8rem', margin: '0 0 16px', lineHeight: 1.5 }}>{desc}</p>
      <div style={{
        background: '#37352F', color: '#fff',
        fontWeight: 600, fontSize: '0.82rem',
        padding: '8px 0', borderRadius: 7,
      }}>
        Enter →
      </div>
    </div>
  )
}
