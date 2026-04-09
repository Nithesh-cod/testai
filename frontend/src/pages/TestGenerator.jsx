import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import GlassCard from '../components/shared/GlassCard'
import GlassButton from '../components/shared/GlassButton'
import CodeEditor from '../components/shared/CodeEditor'
import NeonBadge from '../components/shared/NeonBadge'
import DemoModeModal from '../components/shared/DemoModeModal'
import { useTestGenerator } from '../hooks/useTestGenerator'
import useUIStore from '../store/uiStore'
import { exportToPlaywright, exportToCypress, downloadAsFile } from '../utils/exportHelpers'
import toast from 'react-hot-toast'

const FRAMEWORKS = ['playwright', 'cypress', 'jest', 'appium']
const TEST_TYPES = ['functional', 'edge_case', 'negative', 'performance']

export default function TestGenerator() {
  const [requirements, setRequirements] = useState('')
  const [framework, setFramework] = useState('playwright')
  const [testTypes, setTestTypes] = useState(['functional'])
  const [results, setResults] = useState([])
  const [selected, setSelected] = useState(null)
  const { generate, loading, demoMode, setDemoMode } = useTestGenerator()
  const { activeProject } = useUIStore()
  const navigate = useNavigate()

  const handleGenerate = async () => {
    if (!requirements.trim()) return
    if (!activeProject) {
      toast.error('Select a project in Settings first')
      navigate('/settings')
      return
    }
    const cases = await generate({
      requirement_text: requirements,
      project_id: activeProject,
      framework,
      test_types: testTypes,
    })
    setResults(cases)
    if (cases.length > 0) setSelected(cases[0])
  }

  const toggleType = (t) =>
    setTestTypes((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t])

  const handleExport = () => {
    if (!selected) return
    const code = framework === 'cypress' ? exportToCypress(selected) : exportToPlaywright(selected)
    const ext = framework === 'playwright' ? 'ts' : 'js'
    downloadAsFile(code, `${selected.title.replace(/\s+/g, '_')}.spec.${ext}`)
  }

  const pill = (label, active, onClick, activeColor = '#00f5ff') => (
    <button
      key={label} onClick={onClick}
      className="glass-btn"
      style={{ padding: '6px 14px', fontSize: 12, borderColor: active ? activeColor : undefined, color: active ? activeColor : undefined }}
    >
      {label}
    </button>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <DemoModeModal open={demoMode} onClose={() => setDemoMode(false)} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', fontSize: 26, marginBottom: 4, letterSpacing: '-0.5px' }}>
            AI Test Generator
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>Paste requirements → get executable test cases</p>
        </div>
        <button
          onClick={() => setDemoMode(true)}
          className="glass-btn"
          style={{ fontSize: 12, color: '#bf5af2', borderColor: 'rgba(191,90,242,0.3)' }}
        >
          🤖 Demo Mode Info
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: 20 }}>
        {/* Left: config */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <GlassCard style={{ padding: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 12 }}>Requirements</h3>
            <textarea
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              className="glass-input"
              rows={8}
              style={{ resize: 'vertical', minHeight: 180 }}
              placeholder={"Paste requirements, user stories, or acceptance criteria here...\n\nExample:\nAs a user, I should be able to log in with email and password.\nOn success, I should be redirected to the dashboard."}
            />
          </GlassCard>

          <GlassCard style={{ padding: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 10 }}>Framework</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {FRAMEWORKS.map((f) => pill(f, framework === f, () => setFramework(f)))}
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 10 }}>Test Types</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {TEST_TYPES.map((t) =>
                pill(t.replace('_', ' '), testTypes.includes(t), () => toggleType(t), '#bf5af2')
              )}
            </div>
          </GlassCard>

          <GlassButton
            variant="primary" loading={loading}
            onClick={handleGenerate}
            style={{ justifyContent: 'center', padding: '12px 0', width: '100%' }}
          >
            {loading ? 'Generating with AI...' : '🤖 Generate Test Cases'}
          </GlassButton>
        </div>

        {/* Right: results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {results.length > 0 ? (
            <>
              <GlassCard style={{ padding: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff' }}>
                    {results.length} Test{results.length !== 1 ? 's' : ''} Generated
                  </h3>
                  <GlassButton size="sm" onClick={handleExport}>↓ Export</GlassButton>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 260, overflowY: 'auto' }}>
                  {results.map((tc) => (
                    <div
                      key={tc.id}
                      onClick={() => setSelected(tc)}
                      style={{
                        padding: '10px 14px', borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s',
                        background: selected?.id === tc.id ? 'rgba(0,245,255,0.1)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${selected?.id === tc.id ? 'rgba(0,245,255,0.35)' : 'transparent'}`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {tc.title}
                        </span>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center' }}>
                          <NeonBadge status={tc.priority} />
                          <span style={{ fontSize: 11, color: '#00f5ff', fontWeight: 600 }}>
                            {Math.round((tc.ai_confidence || 0) * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
              {selected && (
                <CodeEditor
                  value={selected.generated_code}
                  language={framework === 'playwright' ? 'typescript' : 'javascript'}
                  readOnly
                  height="360px"
                />
              )}
            </>
          ) : (
            <GlassCard style={{ padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🤖</div>
              <p style={{ fontFamily: 'var(--font-display)', color: '#fff', fontWeight: 600, marginBottom: 8 }}>Ready to Generate</p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, textAlign: 'center', maxWidth: 280 }}>
                Enter your requirements and click Generate to create AI-powered test cases
              </p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  )
}
