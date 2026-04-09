export default function GlassCard({ children, className = '', hover = true, glow, onClick, style }) {
  return (
    <div
      className={`glass-card${hover ? '' : ' no-hover'}${glow ? ` neon-glow-${glow}` : ''} ${className}`}
      onClick={onClick}
      style={style}
    >
      {children}
    </div>
  )
}
