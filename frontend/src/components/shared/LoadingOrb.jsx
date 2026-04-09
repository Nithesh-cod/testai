export default function LoadingOrb({ size = 40, message, color = '#00f5ff' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div
        style={{
          width: size, height: size, borderRadius: '50%',
          border: `${Math.max(2, size / 14)}px solid rgba(255,255,255,0.15)`,
          borderTopColor: color,
          animation: 'spin 0.8s linear infinite',
        }}
      />
      {message && (
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>{message}</p>
      )}
    </div>
  )
}
