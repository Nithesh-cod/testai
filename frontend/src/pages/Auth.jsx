import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import GlassCard from '../components/shared/GlassCard'
import GlassButton from '../components/shared/GlassButton'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const timerRef = useRef(null)
  const { signIn, signUp, loading, user, initialize } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => { initialize() }, [])
  useEffect(() => { if (user) navigate('/dashboard') }, [user])
  useEffect(() => () => clearInterval(timerRef.current), [])

  const startCooldown = (seconds) => {
    setCooldown(seconds)
    timerRef.current = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (cooldown > 0) return

    if (mode === 'login') {
      const result = await signIn(email, password)
      if (result.success) {
        toast.success('Welcome back!')
        navigate('/dashboard')
      } else {
        const msg = result.error || 'Login failed'
        if (msg.includes('Invalid login credentials') || msg.includes('400')) {
          toast.error('Incorrect email or password')
        } else if (msg.includes('429') || msg.toLowerCase().includes('rate')) {
          toast.error('Too many attempts — please wait 60 seconds')
          startCooldown(60)
        } else {
          toast.error(msg)
        }
      }
    } else {
      const result = await signUp(email, password, fullName)
      if (result.success) {
        toast.success('Account created! Check your email to confirm.')
        setMode('login')
      } else {
        const msg = result.error || 'Registration failed'
        if (msg.includes('429') || msg.toLowerCase().includes('rate') || msg.toLowerCase().includes('too many')) {
          toast.error('Too many signup attempts — please wait 60 seconds')
          startCooldown(60)
        } else if (msg.includes('already registered') || msg.includes('already exists')) {
          toast.error('Email already registered — try logging in')
          setMode('login')
        } else {
          toast.error(msg)
        }
      }
    }
  }

  const isDisabled = loading || cooldown > 0

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-gradient)', padding: 24, position: 'relative',
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'var(--orb-1) 20% 30% / 60vw 60vw no-repeat, var(--orb-2) 80% 60% / 50vw 50vw no-repeat',
      }} />
      <GlassCard className="animate-scale-in" style={{ width: '100%', maxWidth: 440, padding: 40, position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🧪</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: '#fff', fontSize: 24 }}>TestAI</h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', marginTop: 4, fontSize: 14 }}>
            {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {mode === 'signup' && (
            <div>
              <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 6 }}>Full Name</label>
              <input
                type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                className="glass-input" placeholder="John Doe" required
              />
            </div>
          )}
          <div>
            <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 6 }}>Email</label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="glass-input" placeholder="you@example.com" required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 6 }}>Password</label>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="glass-input" placeholder="••••••••" minLength={6} required
            />
          </div>

          {cooldown > 0 && (
            <div style={{
              background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#fca5a5', textAlign: 'center'
            }}>
              Rate limited — retry in {cooldown}s
            </div>
          )}

          <GlassButton
            type="submit"
            variant="primary"
            loading={loading}
            disabled={isDisabled}
            style={{ justifyContent: 'center', marginTop: 4, opacity: isDisabled ? 0.6 : 1 }}
          >
            {cooldown > 0 ? `Retry in ${cooldown}s` : mode === 'login' ? 'Sign In' : 'Create Account'}
          </GlassButton>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setCooldown(0); clearInterval(timerRef.current) }}
            style={{ color: '#00f5ff', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}
          >
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </GlassCard>
    </div>
  )
}
