import { LogOut } from 'lucide-react'

export default function Navbar({ userName, onLogout }) {
  return (
    <nav style={{
      background: '#fff',
      borderBottom: '1px solid #E3E2E0',
      padding: '0 2rem',
      height: '56px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <span className="font-brand" style={{ fontSize: '1.2rem', color: '#37352F', letterSpacing: 1 }}>
        ATTENDLY
      </span>

      {userName && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ color: '#787774', fontSize: '0.85rem', fontWeight: 500 }}>
            {userName}
          </span>
          <button className="btn-ghost" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={onLogout}>
            <LogOut size={13} /> Logout
          </button>
        </div>
      )}
    </nav>
  )
}
