import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import GlassCard from '../components/shared/GlassCard'
import GlassButton from '../components/shared/GlassButton'
import NeonBadge from '../components/shared/NeonBadge'
import LoadingOrb from '../components/shared/LoadingOrb'
import { healingService } from '../services/healingService'
import useUIStore from '../store/uiStore'
import toast from 'react-hot-toast'

const STRATEGY_COLORS = {
  'css': '#00f5ff', 'xpath': '#bf5af2', 'aria': '#30d158',
  'text': '#ffd60a', 'ai-vision': '#ff9f0a',
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(10,10,30,0.9)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, padding: '6px 10px' }}>
      <p style={{ color: payload[0].payload.fill, fontWeight: 600, fontSize: 12 }}>
        {payload[0].name}: {payload[0].value}
      </p>
    </div>
  )
}

export default function SelfHealing() {
  const [events, setEvents] = useState([])
  const [stats, setStats] = useState(null)
  const [filter, setFilter] = useState('pending')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { activeProject } = useUIStore()
  const navigate = useNavigate()

  const loadData = () => {
    if (!activeProject) { setLoading(false); return }
    setLoading(true)
    setError(null)
    Promise.all([
      healingService.listEvents(activeProject, filter),
      healingService.getStats(activeProject),
    ])
      .then(([ev, st]) => {
        setEvents(ev.data?.events || [])
        setStats(st.data)
      })
      .catch((err) => setError(err?.response?.data?.detail || err.message || 'Failed to load'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [activeProject, filter])

  const handleApprove = async (id) => {
    await healingService.approveEvent(id)
    setEvents((prev) => prev.map((e) => e.id === id ? { ...e, status: 'approved' } : e))
    toast.success('Healing approved and applied')
  }

  const handleReject = async (id) => {
    await healingService.rejectEvent(id)
    setEvents((prev) => prev.filter((e) => e.id !== id))
    toast.success('Healing rejected')
  }

  // Build strategy distribution from events
  const strategyData = Object.entries(
    [...events, ...(stats?.strategy_breakdown || [])].reduce((acc, e) => {
      const s = e.healing_strategy || e.strategy
      if (s) acc[s] = (acc[s] || 0) + 1
      return acc
    }, {})
  ).map(([name, value]) => ({ name, value }))

  if (!activeProject) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <PageHeader />
        <GlassCard style={{ padding: '60px 28px', textAlign: 'center' }}>
          <p style={{ fontSize: 40, marginBottom: 12 }}>🔧</p>
          <p style={{ color: '#fff', fontWeight: 600, fontSize: 16, marginBottom: 8 }}>No Project Selected</p>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14, marginBottom: 20 }}>Select a project in Settings first.</p>
          <button className="glass-btn glass-btn-primary" onClick={() => navigate('/settings')} style={{ padding: '10px 24px', fontSize: 14, cursor: 'pointer' }}>⚙️ Settings</button>
        </GlassCard>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader />

      {error && (
        <div className="glass-card" style={{ padding: '14px 18px', borderLeft: '3px solid #ff453a' }}>
          <p style={{ color: '#ff453a', fontSize: 13 }}>⚠ {error}</p>
        </div>
      )}

      {/* Stats row */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          {[
            { label: 'Total Events', value: stats.total, color: '#00f5ff' },
            { label: 'Pending', value: stats.pending, color: '#ffd60a' },
            { label: 'Approved', value: stats.approved, color: '#30d158' },
            { label: 'Success Rate', value: `${stats.success_rate ?? 0}%`, color: '#bf5af2' },
          ].map(({ label, value, color }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <GlassCard style={{ padding: '14px 16px', textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color, marginBottom: 4, textShadow: `0 0 14px ${color}44` }}>
                  {value}
                </div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{label}</div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}

      {/* Strategy breakdown chart */}
      {strategyData.length > 0 && (
        <GlassCard style={{ padding: 20 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', fontSize: 14, marginBottom: 16 }}>
            Healing Strategy Distribution
          </h3>
          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <div style={{ width: 160, height: 160, flexShrink: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={strategyData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={4} dataKey="value" labelLine={false}>
                    {strategyData.map((entry, i) => (
                      <Cell key={i} fill={STRATEGY_COLORS[entry.name] || '#64d2ff'} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {strategyData.map((d, i) => {
                const total = strategyData.reduce((s, x) => s + x.value, 0)
                const pct = Math.round((d.value / total) * 100)
                const color = STRATEGY_COLORS[d.name] || '#64d2ff'
                return (
                  <div key={d.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{d.name}</span>
                      <span style={{ fontSize: 12, fontWeight: 600, color }}>{pct}%</span>
                    </div>
                    <div style={{ height: 5, background: 'rgba(255,255,255,0.07)', borderRadius: 3 }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.1 + i * 0.08, duration: 0.5, ease: 'easeOut' }}
                        style={{ height: '100%', background: color, borderRadius: 3, boxShadow: `0 0 8px ${color}55` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </GlassCard>
      )}

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {['pending', 'approved', 'rejected'].map((s) => {
          const count = s === filter ? events.length : null
          return (
            <button
              key={s} onClick={() => setFilter(s)} className="glass-btn"
              style={{
                padding: '7px 18px', fontSize: 13, textTransform: 'capitalize',
                borderColor: filter === s ? '#00f5ff' : undefined,
                color: filter === s ? '#00f5ff' : undefined,
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              {s}
              {filter === s && count !== null && (
                <span style={{ fontSize: 10, background: 'rgba(0,245,255,0.2)', borderRadius: 10, padding: '1px 6px' }}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <LoadingOrb message="Loading healing events..." />
        </div>
      ) : events.length === 0 ? (
        <GlassCard style={{ padding: 60, textAlign: 'center' }}>
          <p style={{ fontSize: 48, marginBottom: 12 }}>✨</p>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', fontSize: 18, marginBottom: 6 }}>All clear!</p>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>No {filter} healing events</p>
        </GlassCard>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <AnimatePresence>
            {events.map((event, idx) => {
              const confidence = Math.round((event.confidence_score || 0) * 100)
              const confColor = confidence >= 80 ? '#30d158' : confidence >= 60 ? '#ffd60a' : '#ff453a'
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: idx * 0.04 }}
                >
                  <GlassCard style={{ padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        {/* Header row */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                          <NeonBadge status={event.status} />
                          {event.healing_strategy && (
                            <span className="badge badge-medium" style={{ fontSize: 10 }}>
                              {event.healing_strategy}
                            </span>
                          )}
                          <span style={{
                            fontSize: 11, fontWeight: 700, color: confColor,
                            padding: '2px 8px', borderRadius: 8,
                            background: `${confColor}18`, border: `1px solid ${confColor}33`,
                          }}>
                            {confidence}% confidence
                          </span>
                        </div>

                        {/* Confidence bar */}
                        <div style={{ height: 4, background: 'rgba(255,255,255,0.07)', borderRadius: 2, marginBottom: 14, maxWidth: 320 }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${confidence}%` }}
                            transition={{ delay: 0.1, duration: 0.5 }}
                            style={{ height: '100%', background: confColor, borderRadius: 2, boxShadow: `0 0 6px ${confColor}66` }}
                          />
                        </div>

                        {/* Selector diff */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                          <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(255,69,58,0.07)', border: '1px solid rgba(255,69,58,0.2)' }}>
                            <p style={{ fontSize: 10, color: '#ff453a', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                              ✕ Original
                            </p>
                            <code style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'rgba(255,255,255,0.6)', wordBreak: 'break-all', lineHeight: 1.5 }}>
                              {event.original_selector}
                            </code>
                          </div>
                          <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(48,209,88,0.07)', border: '1px solid rgba(48,209,88,0.2)' }}>
                            <p style={{ fontSize: 10, color: '#30d158', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                              ✓ Healed
                            </p>
                            <code style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'rgba(255,255,255,0.6)', wordBreak: 'break-all', lineHeight: 1.5 }}>
                              {event.healed_selector}
                            </code>
                          </div>
                        </div>
                      </div>

                      {event.status === 'pending' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
                          <GlassButton size="sm" onClick={() => handleApprove(event.id)} style={{ borderColor: '#30d158', color: '#30d158' }}>
                            ✓ Approve
                          </GlassButton>
                          <GlassButton size="sm" onClick={() => handleReject(event.id)} style={{ borderColor: '#ff453a', color: '#ff453a' }}>
                            ✕ Reject
                          </GlassButton>
                        </div>
                      )}
                    </div>
                  </GlassCard>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

function PageHeader() {
  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', fontSize: 26, marginBottom: 4, letterSpacing: '-0.5px' }}>
        Self-Healing
      </h1>
      <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>Review and approve AI-repaired selector changes</p>
    </div>
  )
}
