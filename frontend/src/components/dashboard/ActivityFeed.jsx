import GlassCard from '../shared/GlassCard'
import NeonBadge from '../shared/NeonBadge'
import { formatRelative } from '../../utils/formatters'

export default function ActivityFeed({ activities = [] }) {
  return (
    <GlassCard style={{ padding: 20 }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 16 }}>
        Live Activity
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto' }}>
        {activities.length === 0 ? (
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>No recent activity</p>
        ) : (
          activities.map((a, i) => (
            <div
              key={i}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                padding: '10px 12px', borderRadius: 10,
                background: 'rgba(255,255,255,0.04)',
              }}
            >
              <NeonBadge status={a.status} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {a.message}
                </p>
                <p style={{ fontSize: 11, marginTop: 2, color: 'rgba(255,255,255,0.3)' }}>
                  {formatRelative(a.created_at)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </GlassCard>
  )
}
