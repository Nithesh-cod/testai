import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import GlassCard from '../shared/GlassCard'

function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0)
  const prev = useRef(0)
  useEffect(() => {
    const start = prev.current
    const end = typeof target === 'number' ? target : 0
    if (start === end) return
    const startTime = performance.now()
    const tick = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3) // cubic ease-out
      setValue(Math.round(start + (end - start) * ease))
      if (progress < 1) requestAnimationFrame(tick)
      else prev.current = end
    }
    requestAnimationFrame(tick)
  }, [target, duration])
  return value
}

export default function AnimatedMetricCard({
  icon, title, value, subtitle, color = '#00f5ff', trend, sparkData = [], index = 0,
}) {
  const isNumeric = typeof value === 'number'
  const isPercent = typeof value === 'string' && value.endsWith('%')
  const numVal = isNumeric ? value : isPercent ? parseFloat(value) : 0
  const animated = useCountUp(numVal)
  const displayVal = isNumeric ? animated : isPercent ? `${animated}%` : value

  const sparkMax = Math.max(...sparkData, 1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
    >
      <GlassCard style={{ padding: 20, position: 'relative', overflow: 'hidden' }}>
        {/* Background accent */}
        <div style={{
          position: 'absolute', bottom: -20, right: -20, width: 100, height: 100,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${color}18 0%, transparent 70%)`,
          pointerEvents: 'none',
        }} />

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: `${color}18`,
            border: `1px solid ${color}33`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20,
          }}>
            {icon}
          </div>
          {trend !== undefined && (
            <span style={{
              fontSize: 11, padding: '3px 8px', borderRadius: 20, fontWeight: 600,
              background: trend >= 0 ? 'rgba(48,209,88,0.15)' : 'rgba(255,69,58,0.15)',
              color: trend >= 0 ? '#30d158' : '#ff453a',
              border: `1px solid ${trend >= 0 ? 'rgba(48,209,88,0.3)' : 'rgba(255,69,58,0.3)'}`,
            }}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
        </div>

        <div style={{
          fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, color,
          marginBottom: 2, lineHeight: 1,
          textShadow: `0 0 20px ${color}44`,
        }}>
          {displayVal === undefined || displayVal === null ? '—' : displayVal}
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'rgba(255,255,255,0.8)', fontSize: 13, marginBottom: 2 }}>
          {title}
        </div>
        {subtitle && (
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>{subtitle}</div>
        )}

        {/* Mini sparkline */}
        {sparkData.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, marginTop: 12, height: 24 }}>
            {sparkData.map((v, i) => (
              <div
                key={i}
                style={{
                  flex: 1, borderRadius: '2px 2px 0 0',
                  height: `${Math.max(10, (v / sparkMax) * 100)}%`,
                  background: i === sparkData.length - 1 ? color : `${color}44`,
                  transition: 'height 0.3s ease',
                }}
              />
            ))}
          </div>
        )}
      </GlassCard>
    </motion.div>
  )
}
