export default function NeonBadge({ status, label, size = 'sm' }) {
  const text = label || status
  return (
    <span
      className={`badge badge-${(status || '').toLowerCase()}`}
      style={size === 'lg' ? { fontSize: 12, padding: '4px 12px' } : {}}
    >
      {text}
    </span>
  )
}
