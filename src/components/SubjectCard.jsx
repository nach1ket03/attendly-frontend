export default function SubjectCard({ name, code, section, stats = [], footer }) {
  return (
    <div style={{
      background: '#fff',
      borderRadius: 10,
      border: '1px solid #E3E2E0',
      overflow: 'hidden',
      marginBottom: '0.85rem',
    }}>
      <div style={{ height: 3, background: '#37352F' }} />
      <div style={{ padding: '1.1rem 1.3rem 1rem' }}>
        <h3 style={{ margin: '0 0 5px', color: '#37352F', fontSize: '1rem', fontWeight: 700 }}>
          {name}
        </h3>
        <p style={{ color: '#9B9A97', margin: 0, fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: 7 }}>
          <span className="badge">{code}</span>
          <span>· Section {section}</span>
        </p>

        {stats.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {stats.map(({ icon, label, value }) => (
              <span key={label} className="badge">
                {icon} {value} {label}
              </span>
            ))}
          </div>
        )}

        {footer && <div style={{ marginTop: 12 }}>{footer}</div>}
      </div>
    </div>
  )
}
