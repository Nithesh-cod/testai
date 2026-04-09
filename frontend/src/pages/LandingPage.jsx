import { useNavigate } from 'react-router-dom'
import ParallaxHero from '../components/layout/ParallaxHero'
import GlassCard from '../components/shared/GlassCard'
import GlassButton from '../components/shared/GlassButton'
import Footer from '../components/layout/Footer'

const FEATURES = [
  { icon: '🤖', title: 'AI Test Generation', desc: 'Convert requirements into executable Playwright/Cypress/Jest tests using GPT-4o in seconds.' },
  { icon: '🔧', title: 'Self-Healing', desc: 'Automatically detect and repair broken selectors when the UI changes — with human approval.' },
  { icon: '⚠️', title: 'Flaky Detection', desc: 'Statistical analysis identifies unreliable tests and ranks them by flakiness score.' },
  { icon: '🔮', title: 'ML Predictions', desc: 'GradientBoosting model predicts which tests will fail before you run them.' },
  { icon: '🌐', title: 'Multi-Browser', desc: 'Run tests on Chromium, Firefox, WebKit (Safari), and mobile devices via Playwright.' },
  { icon: '📊', title: 'Smart Reports', desc: 'Executive-level reports with AI-powered insights, exportable as HTML/PDF/JSON.' },
]

const STATS = [
  ['10,000+', 'Tests Generated'],
  ['94%', 'Self-Heal Rate'],
  ['3×', 'Faster QA Cycles'],
]

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div style={{ background: 'var(--bg-gradient)', minHeight: '100vh' }}>
      <ParallaxHero>
        <div className="animate-fade-in" style={{ maxWidth: 760 }}>
          <span className="badge badge-running" style={{ fontSize: 12, marginBottom: 20, display: 'inline-flex' }}>
            AI-Powered · Self-Healing · Predictive
          </span>
          <h1
            style={{
              fontFamily: 'var(--font-display)', fontWeight: 800,
              fontSize: 'clamp(2.8rem, 7vw, 5rem)', lineHeight: 1.08,
              color: '#fff', marginBottom: 24,
            }}
          >
            <span className="shimmer-text">Test Smarter.</span><br />
            Ship Faster.
          </h1>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.55)', maxWidth: 540, margin: '0 auto 40px', lineHeight: 1.7 }}>
            AI generates your tests, self-heals broken selectors, detects flakiness,
            and predicts failures — before they reach production.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <GlassButton variant="primary" size="lg" onClick={() => navigate('/auth')}>
              Get Started Free →
            </GlassButton>
            <GlassButton size="lg" onClick={() => navigate('/dashboard')}>
              View Dashboard
            </GlassButton>
          </div>
        </div>
      </ParallaxHero>

      {/* Features */}
      <div style={{ padding: '80px 40px', maxWidth: 1200, margin: '0 auto' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: '#fff', fontSize: '2.4rem', textAlign: 'center', marginBottom: 48 }}>
          Everything You Need
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {FEATURES.map((f, i) => (
            <GlassCard key={i} className={`animate-slide-up stagger-${(i % 5) + 1}`} style={{ padding: 28 }}>
              <div style={{ fontSize: 42, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 8 }}>{f.title}</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 1.65 }}>{f.desc}</p>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Stats band */}
      <div className="glass-card" style={{ margin: '0 40px 80px', padding: '56px 40px', textAlign: 'center', borderRadius: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 80, flexWrap: 'wrap' }}>
          {STATS.map(([val, label]) => (
            <div key={label}>
              <div className="shimmer-text" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '3.5rem' }}>
                {val}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.45)', marginTop: 6, fontSize: 15 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center', padding: '0 40px 80px' }}>
        <GlassButton variant="primary" size="lg" onClick={() => navigate('/auth')}>
          Start Testing Smarter Today →
        </GlassButton>
      </div>

      <Footer />
    </div>
  )
}
