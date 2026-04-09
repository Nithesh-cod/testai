export default function GlassButton({
  children, onClick, variant = 'default', size = 'md',
  disabled, className = '', type = 'button', loading, style,
}) {
  const sizes = {
    sm: { padding: '6px 14px', fontSize: 13 },
    md: { padding: '10px 22px', fontSize: 14 },
    lg: { padding: '14px 32px', fontSize: 16 },
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`glass-btn${variant === 'primary' ? ' glass-btn-primary' : ''} ${className}`}
      style={{ ...sizes[size], ...style }}
    >
      {loading && (
        <span
          style={{
            width: 14, height: 14, borderRadius: '50%',
            border: '2px solid rgba(255,255,255,0.3)',
            borderTopColor: '#fff',
            animation: 'spin 0.7s linear infinite',
            flexShrink: 0,
          }}
        />
      )}
      {children}
    </button>
  )
}
