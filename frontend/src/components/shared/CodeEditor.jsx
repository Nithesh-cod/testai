import { useState } from 'react'

export default function CodeEditor({ value, language = 'javascript', readOnly = false, height = '400px' }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(value || '').then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="glass-card" style={{ overflow: 'hidden' }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)',
      }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#00f5ff' }}>
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="glass-btn"
          style={{ padding: '4px 12px', fontSize: 12 }}
        >
          {copied ? '✓ Copied!' : 'Copy'}
        </button>
      </div>
      <pre style={{
        padding: 16, overflow: 'auto', height,
        color: '#e2e8f0', lineHeight: 1.65, fontSize: 13,
        fontFamily: 'var(--font-mono)', margin: 0,
      }}>
        <code>{value || '// No code generated yet'}</code>
      </pre>
    </div>
  )
}
