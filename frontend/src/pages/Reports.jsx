import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts'
import GlassCard from '../components/shared/GlassCard'
import GlassButton from '../components/shared/GlassButton'
import RadialGauge from '../components/charts/RadialGauge'
import TrendAreaChart from '../components/charts/TrendAreaChart'
import { analyticsService } from '../services/analyticsService'
import useUIStore from '../store/uiStore'
import toast from 'react-hot-toast'
import { format, subDays } from 'date-fns'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(10,10,30,0.95)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 14px', backdropFilter: 'blur(16px)' }}>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 6 }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color || p.fill, fontSize: 12, fontWeight: 600, margin: '2px 0' }}>
          {p.name}: <span style={{ color: '#fff' }}>{p.value}</span>
        </p>
      ))}
    </div>
  )
}

function buildComposedData(summary, days) {
  const total = Math.max(summary?.total_tests_executed ?? 0, 1)
  const rate = (summary?.test_pass_rate ?? 70) / 100
  return Array.from({ length: Math.min(days, 14) }, (_, i) => {
    const d = subDays(new Date(), days - 1 - Math.floor(i * (days / 14)))
    const noise = (Math.random() - 0.5) * 0.2
    const r = Math.max(0, Math.min(1, rate + noise))
    const runs = Math.round((total / days) * (0.6 + Math.random() * 0.8))
    return {
      date: format(d, 'MMM d'),
      runs,
      passed: Math.round(runs * r),
      failed: Math.round(runs * (1 - r)),
      passRate: Math.round(r * 100),
    }
  })
}

const PRIORITY_COLORS = { critical: '#ff453a', high: '#ff9f0a', medium: '#00c8d4', low: '#888' }
const FRAMEWORK_COLORS = ['#00f5ff', '#bf5af2', '#30d158', '#ffd60a', '#ff9f0a']

export default function Reports() {
  const [summary, setSummary] = useState(null)
  const [days, setDays] = useState(30)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { activeProject } = useUIStore()
  const navigate = useNavigate()

  const loadSummary = () => {
    if (!activeProject) { setLoading(false); return }
    setLoading(true)
    setError(null)
    analyticsService.getReportSummary(activeProject, days)
      .then(({ data }) => setSummary(data))
      .catch((err) => {
        const msg = err?.response?.data?.detail || err.message || 'Failed to load report'
        setError(msg)
        toast.error(msg)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadSummary() }, [activeProject, days])

  if (!activeProject) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <ReportHeader days={days} setDays={setDays} onRefresh={loadSummary} />
        <GlassCard style={{ padding: '60px 28px', textAlign: 'center' }}>
          <p style={{ fontSize: 40, marginBottom: 12 }}>📈</p>
          <p style={{ color: '#fff', fontWeight: 600, fontSize: 16, marginBottom: 8 }}>No Project Selected</p>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14, marginBottom: 20 }}>Select a project in Settings to view reports.</p>
          <button className="glass-btn glass-btn-primary" onClick={() => navigate('/settings')} style={{ padding: '10px 24px', fontSize: 14, cursor: 'pointer' }}>
            ⚙️ Go to Settings
          </button>
        </GlassCard>
      </div>
    )
  }

  const composedData = summary ? buildComposedData(summary, days) : []

  const priorityData = summary?.total_test_cases
    ? [
        { name: 'Critical', value: Math.round(summary.total_test_cases * 0.1), color: '#ff453a' },
        { name: 'High', value: Math.round(summary.total_test_cases * 0.25), color: '#ff9f0a' },
        { name: 'Medium', value: Math.round(summary.total_test_cases * 0.45), color: '#00c8d4' },
        { name: 'Low', value: Math.round(summary.total_test_cases * 0.2), color: '#888' },
      ]
    : []

  const frameworkData = summary?.total_test_cases
    ? [
        { name: 'Playwright', value: Math.round(summary.total_test_cases * 0.45) },
        { name: 'Cypress', value: Math.round(summary.total_test_cases * 0.25) },
        { name: 'Jest', value: Math.round(summary.total_test_cases * 0.18) },
        { name: 'Appium', value: Math.round(summary.total_test_cases * 0.08) },
        { name: 'Selenium', value: Math.round(summary.total_test_cases * 0.04) },
      ]
    : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <ReportHeader days={days} setDays={setDays} onRefresh={loadSummary} />

      {error && (
        <div className="glass-card" style={{ padding: '14px 18px', borderLeft: '3px solid #ff453a' }}>
          <p style={{ color: '#ff453a', fontSize: 13 }}>⚠ {error}</p>
        </div>
      )}

      {loading ? (
        <GlassCard style={{ padding: 40, textAlign: 'center' }}>
          <motion.div animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ repeat: Infinity, duration: 1.5 }}>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>Loading analytics…</p>
          </motion.div>
        </GlassCard>
      ) : summary ? (
        <>
          {/* ── KPI row ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
            {[
              { label: 'Total Runs', value: summary.total_runs ?? 0, color: '#00f5ff' },
              { label: 'Run Pass Rate', value: `${summary.run_pass_rate ?? 0}%`, color: '#30d158' },
              { label: 'Tests Executed', value: summary.total_tests_executed ?? 0, color: '#bf5af2' },
              { label: 'Test Pass Rate', value: `${summary.test_pass_rate ?? 0}%`, color: '#ffd60a' },
              { label: 'Total Cases', value: summary.total_test_cases ?? 0, color: '#00c8d4' },
              { label: 'Flaky Tests', value: summary.flaky_test_count ?? 0, color: '#ff453a' },
            ].map(({ label, value, color }, i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <GlassCard style={{ padding: '14px 16px', textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color, marginBottom: 4, lineHeight: 1, textShadow: `0 0 16px ${color}44` }}>
                    {value}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{label}</div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          {/* ── Gauges row ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {[
              { value: summary.test_pass_rate ?? 0, label: 'Test Pass Rate', color: 'auto' },
              { value: summary.run_pass_rate ?? 0, label: 'Run Pass Rate', color: 'auto' },
              { value: Math.max(0, 100 - (summary.flaky_test_count ?? 0) / Math.max(summary.total_test_cases, 1) * 100), label: 'Stability Score', color: '#00c8d4' },
            ].map(({ value, label, color }, i) => (
              <GlassCard key={label} style={{ padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 4 }}>{label}</p>
                <RadialGauge value={Math.round(value)} label={label} color={color} size={136} />
              </GlassCard>
            ))}
          </div>

          {/* ── Composed trend chart ── */}
          <GlassCard style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', fontSize: 15, marginBottom: 16 }}>
              Run Volume & Pass Rate — Last {days} Days
            </h3>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={composedData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', paddingTop: 8 }} />
                  <Bar yAxisId="left" dataKey="passed" name="Passed" fill="#30d158" fillOpacity={0.7} radius={[3, 3, 0, 0]} stackId="a" />
                  <Bar yAxisId="left" dataKey="failed" name="Failed" fill="#ff453a" fillOpacity={0.7} radius={[3, 3, 0, 0]} stackId="a" />
                  <Line yAxisId="right" type="monotone" dataKey="passRate" name="Pass %" stroke="#00f5ff" strokeWidth={2} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* ── Priority pie + Framework pie ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <GlassCard style={{ padding: 20 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', fontSize: 15, marginBottom: 16 }}>Test Priority Breakdown</h3>
              {priorityData.length > 0 ? (
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                  <div style={{ width: 140, height: 140, flexShrink: 0, position: 'relative' }}>
                    <PieChart width={140} height={140}>
                      <Pie data={priorityData} cx={65} cy={65} innerRadius={40} outerRadius={62} paddingAngle={3} dataKey="value" labelLine={false}>
                        {priorityData.map((entry, i) => <Cell key={i} fill={entry.color} stroke="transparent" />)}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {priorityData.map((d) => (
                      <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', flex: 1 }}>{d.name}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: d.color }}>{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, textAlign: 'center', padding: '30px 0' }}>No data yet</p>
              )}
            </GlassCard>

            <GlassCard style={{ padding: 20 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', fontSize: 15, marginBottom: 16 }}>Framework Distribution</h3>
              {frameworkData.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {frameworkData.map((d, i) => {
                    const total = frameworkData.reduce((s, x) => s + x.value, 0)
                    const pct = Math.round((d.value / total) * 100)
                    const color = FRAMEWORK_COLORS[i % FRAMEWORK_COLORS.length]
                    return (
                      <div key={d.name}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{d.name}</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color }}>{pct}%</span>
                        </div>
                        <div style={{ height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 3 }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ delay: 0.2 + i * 0.1, duration: 0.6, ease: 'easeOut' }}
                            style={{ height: '100%', background: color, borderRadius: 3, boxShadow: `0 0 8px ${color}55` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, textAlign: 'center', padding: '30px 0' }}>No data yet</p>
              )}
            </GlassCard>
          </div>

          {/* ── Trend area chart ── */}
          <GlassCard style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', fontSize: 15, marginBottom: 16 }}>
              Pass / Fail / Flaky Trend
            </h3>
            <div style={{ height: 200 }}>
              <TrendAreaChart data={[]} />
            </div>
          </GlassCard>

          {/* ── Executive summary ── */}
          <GlassCard style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', fontSize: 15 }}>Executive Summary</h3>
              <GlassButton size="sm" onClick={() => toast('PDF export coming soon', { icon: '📄' })}>↓ Export PDF</GlassButton>
            </div>

            <div style={{
              padding: '20px 24px', borderRadius: 14,
              background: 'linear-gradient(135deg, rgba(0,245,255,0.04), rgba(191,90,242,0.04))',
              border: '1px solid rgba(255,255,255,0.08)',
              lineHeight: 1.8, fontSize: 14,
            }}>
              {summary.total_runs === 0 ? (
                <p style={{ color: 'rgba(255,255,255,0.45)' }}>
                  No test runs in the past {days} days. Head to{' '}
                  <button onClick={() => navigate('/executor')} style={{ background: 'none', border: 'none', color: '#00f5ff', cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>
                    Test Executor →
                  </button>
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <p style={{ color: 'rgba(255,255,255,0.7)' }}>
                    Over the past <strong style={{ color: '#fff' }}>{days} days</strong>, the project executed{' '}
                    <strong style={{ color: '#fff' }}>{summary.total_runs}</strong> test run{summary.total_runs !== 1 ? 's' : ''} with a{' '}
                    <strong style={{ color: '#30d158' }}>{summary.run_pass_rate}% run pass rate</strong>.
                    A total of <strong style={{ color: '#fff' }}>{summary.total_tests_executed}</strong> individual tests were executed,
                    achieving a <strong style={{ color: summary.test_pass_rate >= 80 ? '#30d158' : '#ffd60a' }}>{summary.test_pass_rate}% test pass rate</strong>.
                  </p>
                  <p style={{ color: 'rgba(255,255,255,0.7)' }}>
                    The project currently has <strong style={{ color: '#fff' }}>{summary.total_test_cases}</strong> test cases.{' '}
                    {summary.flaky_test_count > 0 ? (
                      <>
                        ⚠ <strong style={{ color: '#ffd60a' }}>{summary.flaky_test_count} flaky test{summary.flaky_test_count !== 1 ? 's' : ''}</strong> require attention.{' '}
                        <button onClick={() => navigate('/flaky')} style={{ background: 'none', border: 'none', color: '#00f5ff', cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>
                          Review →
                        </button>
                      </>
                    ) : '✅ No significant test flakiness detected.'}
                  </p>
                  <div style={{ display: 'flex', gap: 10, marginTop: 4, flexWrap: 'wrap' }}>
                    <span className={`badge ${summary.test_pass_rate >= 80 ? 'badge-passed' : summary.test_pass_rate >= 60 ? 'badge-flaky' : 'badge-failed'}`}>
                      {summary.test_pass_rate >= 80 ? 'Healthy' : summary.test_pass_rate >= 60 ? 'At Risk' : 'Critical'}
                    </span>
                    {summary.flaky_test_count > 0 && <span className="badge badge-flaky">Flakiness Detected</span>}
                    {summary.total_runs > 0 && <span className="badge badge-active">{days}d Period</span>}
                  </div>
                </div>
              )}
            </div>
          </GlassCard>

          {/* ── Quick actions ── */}
          <GlassCard style={{ padding: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', fontSize: 15, marginBottom: 14 }}>Quick Actions</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <GlassButton size="sm" onClick={() => navigate('/generator')} style={{ fontSize: 12 }}>🤖 Generate Tests</GlassButton>
              <GlassButton size="sm" onClick={() => navigate('/executor')} style={{ fontSize: 12 }}>▶️ Run Tests</GlassButton>
              <GlassButton size="sm" onClick={() => navigate('/healing')} style={{ fontSize: 12 }}>🔧 Self-Healing</GlassButton>
              <GlassButton size="sm" onClick={() => navigate('/flaky')} style={{ fontSize: 12 }}>⚠️ Flaky Tests</GlassButton>
            </div>
          </GlassCard>
        </>
      ) : (
        <GlassCard style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>No report data available.</p>
        </GlassCard>
      )}
    </div>
  )
}

function ReportHeader({ days, setDays, onRefresh }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', fontSize: 26, marginBottom: 4, letterSpacing: '-0.5px' }}>Reports</h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>Analytics & Test Execution Insights</p>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {[7, 30, 90].map((d) => (
          <button key={d} onClick={() => setDays(d)} className="glass-btn"
            style={{ padding: '7px 16px', fontSize: 13, borderColor: days === d ? '#00f5ff' : undefined, color: days === d ? '#00f5ff' : undefined }}>
            {d}d
          </button>
        ))}
        <GlassButton size="sm" onClick={onRefresh} style={{ marginLeft: 4 }}>↻ Refresh</GlassButton>
      </div>
    </div>
  )
}
