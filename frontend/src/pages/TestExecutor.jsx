import { useState } from 'react'
import GlassCard from '../components/shared/GlassCard'
import GlassButton from '../components/shared/GlassButton'
import LoadingOrb from '../components/shared/LoadingOrb'
import { executorService } from '../services/executorService'
import { useTestWebSocket } from '../hooks/useTestWebSocket'
import useExecutionStore from '../store/executionStore'
import useUIStore from '../store/uiStore'
import toast from 'react-hot-toast'

const BROWSERS = [
  { id: 'chromium', label: 'Chromium', icon: '🔵' },
  { id: 'firefox',  label: 'Firefox',  icon: '🦊' },
  { id: 'webkit',   label: 'WebKit',   icon: '🍎' },
  { id: 'mobile',   label: 'Mobile',   icon: '📱' },
]
const ENVS = ['staging', 'production', 'local']
const LOG_COLORS = { info: '#8892b0', pass: '#30d158', fail: '#ff453a', warn: '#ffd60a', error: '#ff453a' }

export default function TestExecutor() {
  const [browser, setBrowser] = useState('chromium')
  const [environment, setEnvironment] = useState('staging')
  const { currentRun, logs, running, progress, setCurrentRun, setRunning, clearLogs, resetExecution } = useExecutionStore()
  const { activeProject } = useUIStore()

  useTestWebSocket(running ? currentRun?.run_id : null)

  const handleStart = async () => {
    if (!activeProject) { toast.error('Select a project first in Settings'); return }
    try {
      clearLogs()
      const { data } = await executorService.startRun({ project_id: activeProject, browser, environment })
      setCurrentRun(data)
      setRunning(true)
      toast.success('Test run started!')
    } catch (err) {
      toast.error('Failed to start: ' + (err.response?.data?.detail || err.message))
    }
  }

  const pill = (label, active, onClick) => (
    <button
      key={label} onClick={onClick}
      className="glass-btn"
      style={{ width: '100%', textAlign: 'left', padding: '8px 14px', fontSize: 13, borderColor: active ? '#00f5ff' : undefined, color: active ? '#00f5ff' : undefined }}
    >
      {label}
    </button>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: '#fff', fontSize: 24, marginBottom: 4 }}>
          Test Executor
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>Run tests with real-time streaming logs</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20 }}>
        {/* Config panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <GlassCard style={{ padding: 18 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 10 }}>Browser</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {BROWSERS.map((b) =>
                pill(`${b.icon} ${b.label}`, browser === b.id, () => setBrowser(b.id))
              )}
            </div>
          </GlassCard>

          <GlassCard style={{ padding: 18 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 10 }}>Environment</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {ENVS.map((env) => pill(env, environment === env, () => setEnvironment(env)))}
            </div>
          </GlassCard>

          <GlassButton
            variant="primary" onClick={handleStart} disabled={running}
            style={{ justifyContent: 'center', padding: '12px 0', width: '100%' }}
          >
            {running ? '⏸ Running...' : '▶ Start Tests'}
          </GlassButton>
          {running && (
            <GlassButton onClick={resetExecution} style={{ justifyContent: 'center', padding: '10px 0', width: '100%' }}>
              ■ Cancel
            </GlassButton>
          )}
        </div>

        {/* Console */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {running && (
            <GlassCard style={{ padding: '14px 18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: 'rgba(255,255,255,0.6)' }}>Progress</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#00f5ff' }}>{progress}%</span>
              </div>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3 }}>
                <div style={{
                  height: '100%', width: `${progress}%`, borderRadius: 3, transition: 'width 0.3s ease',
                  background: 'linear-gradient(90deg, #00f5ff, #bf5af2)',
                  boxShadow: '0 0 12px rgba(0,245,255,0.5)',
                }} />
              </div>
            </GlassCard>
          )}

          <GlassCard style={{ overflow: 'hidden', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#00f5ff' }}>Live Console</span>
                {running && <LoadingOrb size={16} />}
              </div>
              <GlassButton size="sm" onClick={clearLogs}>Clear</GlassButton>
            </div>
            <div style={{
              padding: 16, height: 480, overflowY: 'auto', fontFamily: 'var(--font-mono)',
              fontSize: 12, display: 'flex', flexDirection: 'column', gap: 2,
            }}>
              {logs.length === 0 ? (
                <span style={{ color: 'rgba(255,255,255,0.2)' }}>// Start a test run to see live output...</span>
              ) : (
                logs.map((log, i) => (
                  <div key={i} style={{ color: LOG_COLORS[log.level] || '#8892b0', lineHeight: 1.6 }}>
                    <span style={{ color: 'rgba(255,255,255,0.2)', marginRight: 8 }}>{String(i + 1).padStart(3, '0')}</span>
                    {log.message}
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
