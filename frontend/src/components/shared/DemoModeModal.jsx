import { motion, AnimatePresence } from 'framer-motion'

export default function DemoModeModal({ open, onClose }) {
  if (!open) return null
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="demo-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 24,
          }}
        >
          <motion.div
            key="demo-card"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 10 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%', maxWidth: 520,
              background: 'linear-gradient(135deg, rgba(15,15,40,0.97) 0%, rgba(25,10,50,0.97) 100%)',
              border: '1px solid rgba(191,90,242,0.35)',
              borderRadius: 24,
              padding: '36px 32px',
              boxShadow: '0 0 60px rgba(191,90,242,0.15), 0 40px 80px rgba(0,0,0,0.6)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Background glow */}
            <div style={{
              position: 'absolute', top: -60, right: -60, width: 200, height: 200,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(191,90,242,0.15) 0%, transparent 70%)',
              pointerEvents: 'none',
            }} />
            <div style={{
              position: 'absolute', bottom: -40, left: -40, width: 160, height: 160,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(0,245,255,0.1) 0%, transparent 70%)',
              pointerEvents: 'none',
            }} />

            {/* Icon */}
            <div style={{
              width: 64, height: 64, borderRadius: 18,
              background: 'linear-gradient(135deg, rgba(191,90,242,0.25), rgba(0,245,255,0.15))',
              border: '1px solid rgba(191,90,242,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 30, marginBottom: 20,
              boxShadow: '0 0 30px rgba(191,90,242,0.2)',
            }}>
              🤖
            </div>

            {/* Title */}
            <h2 style={{
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22,
              color: '#fff', marginBottom: 8,
            }}>
              Demo Mode Active
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
              No AI API key is configured. Tests are generated using our{' '}
              <span style={{ color: '#bf5af2', fontWeight: 600 }}>built-in pattern engine</span> —
              fully functional, no external calls required.
            </p>

            {/* Feature list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
              {[
                { icon: '✅', text: 'Test case generation from requirements', ok: true },
                { icon: '✅', text: 'Playwright / Cypress / Jest code templates', ok: true },
                { icon: '✅', text: 'Edge cases & negative scenarios', ok: true },
                { icon: '✅', text: 'Self-healing selector logic', ok: true },
                { icon: '⚡', text: 'Advanced AI reasoning (needs API key)', ok: false },
              ].map(({ icon, text, ok }) => (
                <div key={text} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 14px', borderRadius: 10,
                  background: ok ? 'rgba(48,209,88,0.06)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${ok ? 'rgba(48,209,88,0.2)' : 'rgba(255,255,255,0.08)'}`,
                }}>
                  <span style={{ fontSize: 16 }}>{icon}</span>
                  <span style={{ fontSize: 13, color: ok ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.35)' }}>{text}</span>
                </div>
              ))}
            </div>

            {/* Info box */}
            <div style={{
              padding: '12px 16px', borderRadius: 12, marginBottom: 24,
              background: 'rgba(0,245,255,0.06)', border: '1px solid rgba(0,245,255,0.2)',
            }}>
              <p style={{ fontSize: 12, color: 'rgba(0,245,255,0.8)', lineHeight: 1.5 }}>
                To enable full AI mode, add <code style={{ background: 'rgba(0,245,255,0.1)', padding: '1px 5px', borderRadius: 4, fontFamily: 'var(--font-mono)' }}>OPENAI_API_KEY</code> or{' '}
                <code style={{ background: 'rgba(0,245,255,0.1)', padding: '1px 5px', borderRadius: 4, fontFamily: 'var(--font-mono)' }}>ANTHROPIC_API_KEY</code> to your <code style={{ background: 'rgba(0,245,255,0.1)', padding: '1px 5px', borderRadius: 4, fontFamily: 'var(--font-mono)' }}>.env</code> file and restart the backend.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={onClose}
                className="glass-btn glass-btn-primary"
                style={{ flex: 1, justifyContent: 'center', fontWeight: 600, fontSize: 14, padding: '12px 0' }}
              >
                Continue in Demo Mode
              </button>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              style={{
                position: 'absolute', top: 16, right: 16,
                background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 8, color: 'rgba(255,255,255,0.5)',
                width: 28, height: 28, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 600,
              }}
            >
              ✕
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
