import { useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'
import useUIStore from '../../store/uiStore'

export default function Navbar() {
  const { user, signOut } = useAuthStore()
  const { toggleSidebar } = useUIStore()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/auth')
  }

  return (
    <nav
      className="glass-card"
      style={{
        borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none',
        padding: '12px 24px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 40,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={toggleSidebar} className="glass-btn" style={{ padding: '6px 12px' }}>
          ☰
        </button>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#00f5ff' }}>
          TestAI
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>{user?.email}</span>
        <button onClick={handleSignOut} className="glass-btn" style={{ padding: '6px 16px', fontSize: 13 }}>
          Sign Out
        </button>
      </div>
    </nav>
  )
}
