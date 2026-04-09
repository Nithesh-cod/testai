import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import GlassCard from '../components/shared/GlassCard'
import GlassButton from '../components/shared/GlassButton'
import NeonBadge from '../components/shared/NeonBadge'
import LoadingOrb from '../components/shared/LoadingOrb'
import FlakinessBarChart from '../components/charts/FlakinessBarChart'
import RadialGauge from '../components/charts/RadialGauge'
import { analyticsService } from '../services/analyticsService'
import useUIStore from '../store/uiStore'
import { formatScore } from '../utils/formatters'
import toast from 'react-hot-toast'

export default function FlakyTests() {
  const [tests, setTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState(null)
  const [sort, setSort] = useState('score') // 'score' | 'runs' | 'name'
  const { activeProject } = useUIStore()
  const navigate = useNavigate()

  const loadFlaky = () => {
    if (!activeProject) { setLoading(false); return }
    setLoading(true)
    setError(null)
    analyticsService.listFlakyTests(activeProject)
      .then(({ data }) => setTests(data.flaky_tests || []))
      .catch((err) => setError(err?.response?.data?.detail || err.message || 'Failed to load'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadFlaky() }, [activeProject])

  const handleAnalyze = async () => {
    if (!activeProject) { toast.error('Select a project first'); return }
    setAnalyzing(true)
    try {
      await analyticsService.analyzeFlaky(activeProject)
      loadFlaky()
      toast.success('Flakiness analysis complete!')
    } catch {
      toast.error('Analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleQuarantine = async (testId) => {
    await analyticsService.quarantineTest(testId)
    setTests((prev) => prev.filter((t) => t.test_case_id !== testId))
    toast.success('Test quarantined')
  }

  const sorted = [...tests].sort((a, b) => {
    if (sort === 'score') return (b.flakiness_score || 0) - (a.flakiness_score || 0)
    if (sort === 'runs') return (b.total_runs || 0) - (a.total_runs || 0)
    return (a.test_cases?.title || '').localeCompare(b.test_cases?.title || '')
  })

  const highCount = tests.filter((t) => (t.flakiness_score || 0) >= 0.7).length
  const medCount = tests.filter((t) => (t.flakiness_score || 0) >= 0.4 && (t.flakiness_score || 0) < 0.7).length
  const avgScore = tests.length ? tests.reduce((s, t) => s + (t.flakiness_score || 0), 0) / tests.length : 0

  if (!activeProject) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <PageHeader onAnalyze={handleAnalyze} analyzing={analyzing} />
        <GlassCard style={{ padding: '60px 28px', textAlign: 'center' }}>
          <p style={{ fontSize: 40, marginBottom: 12 }}>⚠️</p>
          <p style={{ color: '#fff', fontWeight: 600, fontSize: 16, marginBottom: 8 }}>No Project Selected</p>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14, marginBottom: 20 }}>Select a project in Settings first.</p>
          <button className="glass-btn glass-btn-primary" onClick={() => navigate('/settings')} style={{ padding: '10px 24px', fontSize: 14, cursor: 'pointer' }}>⚙️ Settings</button>
        </GlassCard>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader onAnalyze={handleAnalyze} analyzing={analyzing} />

      {error && (
        <div className="glass-card" style={{ padding: '14px 18px', borderLeft: '3px solid #ff453a' }}>
          <p style={{ color: '#ff453a', fontSize: 13 }}>⚠ {error}</p>
        </div>
      )}

      {/* Stats row */}
      {!loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          {[
            { label: 'Total Flaky', value: tests.length, color: '#ffd60a' },
            { label: 'High Severity', value: highCount, color: '#ff453a' },
            { label: 'Medium', value: medCount, color: '#ff9f0a' },
            { label: 'Avg Score', value: `${Math.round(avgScore * 100)}%`, color: '#bf5af2' },
          ].map(({ label, value, color }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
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

      {/* Chart row */}
      {!loading && tests.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
          <GlassCard style={{ padding: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', fontSize: 14, marginBottom: 16 }}>Flakiness Score Distribution</h3>
            <div style={{ height: 200 }}>
              <FlakinessBarChart data={sorted.slice(0, 8)} />
            </div>
          </GlassCard>
          <GlassCard style={{ padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 8 }}>Average Flakiness</p>
            <RadialGauge value={Math.round(avgScore * 100)} label="Avg Score" color={avgScore >= 0.7 ? '#ff453a' : avgScore >= 0.4 ? '#ffd60a' : '#30d158'} size={140} />
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 8, textAlign: 'center' }}>
              {avgScore >= 0.7 ? '❌ Critical attention needed' : avgScore >= 0.4 ? '⚠️ Some flakiness detected' : '✅ Mostly stable suite'}
            </p>
          </GlassCard>
        </div>
      )}

      {/* Sort controls */}
      {!loading && tests.length > 0 && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>Sort by:</span>
          {[
            { key: 'score', label: 'Score' },
            { key: 'runs', label: 'Run Count' },
            { key: 'name', label: 'Name' },
          ].map(({ key, label }) => (
            <button key={key} onClick={() => setSort(key)} className="glass-btn"
              style={{ padding: '5px 12px', fontSize: 12, borderColor: sort === key ? '#ffd60a' : undefined, color: sort === key ? '#ffd60a' : undefined }}>
              {label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><LoadingOrb message="Loading flaky tests..." /></div>
      ) : sorted.length === 0 ? (
        <GlassCard style={{ padding: 60, textAlign: 'center' }}>
          <p style={{ fontSize: 48, marginBottom: 12 }}>🎉</p>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', fontSize: 18, marginBottom: 6 }}>No Flaky Tests!</p>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>
            {activeProject ? 'Run analysis to check for flaky tests.' : 'Select a project first.'}
          </p>
          <div style={{ marginTop: 20 }}>
            <GlassButton variant="primary" onClick={handleAnalyze} loading={analyzing}>
              🔍 Run Analysis
            </GlassButton>
          </div>
        </GlassCard>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <AnimatePresence>
            {sorted.map((test, idx) => {
              const scoreInfo = formatScore(test.flakiness_score)
              const pct = Math.round((test.flakiness_score || 0) * 100)
              return (
                <motion.div
                  key={test.test_case_id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: idx * 0.04 }}
                >
                  <GlassCard style={{ padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 700, color: '#fff', fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {test.test_cases?.title || 'Unknown Test'}
                          </span>
                          <span className="badge" style={{ background: `${scoreInfo.color}22`, border: `1px solid ${scoreInfo.color}55`, color: scoreInfo.color, flexShrink: 0 }}>
                            {scoreInfo.label}
                          </span>
                          {test.test_cases?.framework && (
                            <span className="badge badge-medium" style={{ fontSize: 10, flexShrink: 0 }}>{test.test_cases.framework}</span>
                          )}
                        </div>

                        {/* Progress bar */}
                        <div style={{ height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 3, marginBottom: 10, maxWidth: 400 }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ delay: 0.1, duration: 0.6, ease: 'easeOut' }}
                            style={{ height: '100%', background: `linear-gradient(90deg, ${scoreInfo.color}88, ${scoreInfo.color})`, borderRadius: 3, boxShadow: `0 0 8px ${scoreInfo.color}66` }}
                          />
                        </div>

                        <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'rgba(255,255,255,0.4)', flexWrap: 'wrap', marginBottom: 8 }}>
                          <span>Runs: <strong style={{ color: 'rgba(255,255,255,0.7)' }}>{test.total_runs}</strong></span>
                          <span style={{ color: '#30d158' }}>✓ {test.pass_count} passed</span>
                          <span style={{ color: '#ff453a' }}>✗ {test.fail_count} failed</span>
                          <span style={{ color: '#ffd60a' }}>~ {test.flaky_count} flaky</span>
                          {test.avg_duration_ms && (
                            <span>Avg: <strong style={{ color: 'rgba(255,255,255,0.6)' }}>{(test.avg_duration_ms / 1000).toFixed(1)}s</strong></span>
                          )}
                        </div>

                        {test.recommendation && (
                          <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(0,245,255,0.06)', border: '1px solid rgba(0,245,255,0.15)', marginBottom: 8 }}>
                            <p style={{ fontSize: 12, color: 'rgba(0,245,255,0.8)', lineHeight: 1.5 }}>
                              💡 {test.recommendation}
                            </p>
                          </div>
                        )}

                        {test.root_cause_tags?.length > 0 && (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {test.root_cause_tags.map((tag) => (
                              <span key={tag} className="badge badge-medium" style={{ fontSize: 10 }}>{tag}</span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0, alignItems: 'flex-end' }}>
                        <div style={{
                          fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: scoreInfo.color,
                          textAlign: 'center', textShadow: `0 0 12px ${scoreInfo.color}55`,
                        }}>
                          {pct}%
                        </div>
                        <GlassButton size="sm" onClick={() => handleQuarantine(test.test_case_id)}
                          style={{ borderColor: '#ffd60a', color: '#ffd60a', fontSize: 12 }}>
                          ⚠ Quarantine
                        </GlassButton>
                      </div>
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

function PageHeader({ onAnalyze, analyzing }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', fontSize: 26, marginBottom: 4, letterSpacing: '-0.5px' }}>
          Flaky Test Detector
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>Identify, analyze, and quarantine unreliable tests</p>
      </div>
      <GlassButton variant="primary" onClick={onAnalyze} loading={analyzing}>
        {analyzing ? 'Analyzing…' : '🔍 Run Analysis'}
      </GlassButton>
    </div>
  )
}
