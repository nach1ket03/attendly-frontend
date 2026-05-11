export default function StatCard({ icon, label, value }) {
  return (
    <div className="stat-card">
      <p style={{ color: '#9B9A97', fontSize: '0.75rem', margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {icon} {label}
      </p>
      <p style={{ color: '#37352F', fontSize: '1.9rem', fontWeight: 800, margin: '4px 0 0', lineHeight: 1 }}>
        {value}
      </p>
    </div>
  )
}
