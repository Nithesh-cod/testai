import { NavLink, useNavigate } from 'react-router-dom'
import useUIStore from '../../store/uiStore'
import useAuthStore from '../../store/authStore'
import { supabase } from '../../services/supabaseClient'
import { useEffect, useState } from 'react'

const NAV_ITEMS = [
  { path: '/dashboard', icon: '📊', label: 'Dashboard' },
  { path: '/generator', icon: '🤖', label: 'Test Generator' },
  { path: '/executor',  icon: '▶️', label: 'Test Executor' },
  { path: '/healing',   icon: '🔧', label: 'Self-Healing' },
  { path: '/flaky',     icon: '⚠️', label: 'Flaky Tests' },
  { path: '/reports',   icon: '📈', label: 'Reports' },
  { path: '/settings',  icon: '⚙️', label: 'Settings' },
]

export default function Sidebar() {
  const { sidebarOpen, activeProject } = useUIStore()
  const { signOut } = useAuthStore()
  const navigate = useNavigate()
  const [projectName, setProjectName] = useState(null)

  // Load the active project's name whenever activeProject changes
  useEffect(() => {
    if (!activeProject) { setProjectName(null); return }
    supabase
      .from('projects')
      .select('name')
      .eq('id', activeProject)
      .single()
      .then(({ data }) => setProjectName(data?.name || null))
      .catch(() => setProjectName(null))
  }, [activeProject])

  const handleSignOut = async () => {
    await signOut()
    navigate('/auth')
  }

  return (
    <aside
      className="glass-card"
      style={{
        position: 'fixed', left: 0, top: 0, height: '100vh', zIndex: 50,
        width: sidebarOpen ? 240 : 64, transition: 'width 0.3s ease',
        borderRadius: 0, borderTop: 'none', borderBottom: 'none', borderLeft: 'none',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div style={{ padding: 16, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8, flexShrink: 0,
            background: 'linear-gradient(135deg, #00f5ff, #bf5af2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
          }}>
            🧪
          </div>
          {sidebarOpen && (
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap' }}>
              TestAI
            </span>
          )}
        </div>
      </div>

      {/* Active project badge */}
      {sidebarOpen && (
        <div
          onClick={() => navigate('/settings')}
          style={{
            padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.07)',
            cursor: 'pointer', transition: 'background 0.2s',
          }}
          title="Click to manage projects"
        >
          {activeProject && projectName ? (
            <>
              <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 }}>Active Project</p>
              <p style={{ fontSize: 13, color: '#00f5ff', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {projectName}
              </p>
            </>
          ) : (
            <p style={{ fontSize: 12, color: '#ffd60a', fontWeight: 500 }}>
              ⚠ No project selected
            </p>
          )}
        </div>
      )}

      {/* Nav items */}
      <nav style={{ flex: 1, padding: 10, display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto' }}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 12,
              textDecoration: 'none', fontSize: 13, fontFamily: 'var(--font-body)',
              fontWeight: isActive ? 600 : 400,
              transition: 'all 0.2s',
              background: isActive
                ? 'linear-gradient(135deg, rgba(0,245,255,0.12), rgba(191,90,242,0.08))'
                : 'transparent',
              color: isActive ? '#fff' : 'rgba(255,255,255,0.45)',
              borderLeft: isActive ? '2px solid #00f5ff' : '2px solid transparent',
              boxShadow: isActive ? '0 0 16px rgba(0,245,255,0.08)' : 'none',
            })}
          >
            <span style={{ fontSize: 17, flexShrink: 0, lineHeight: 1 }}>{item.icon}</span>
            {sidebarOpen && (
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>{item.label}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Sign out */}
      <div style={{ padding: 12, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <button
          onClick={handleSignOut}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            width: '100%', padding: '10px 12px', borderRadius: 12,
            background: 'transparent', border: 'none', cursor: 'pointer',
            fontSize: 14, color: 'rgba(255,255,255,0.4)',
            transition: 'all 0.2s', fontFamily: 'var(--font-body)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = '#ff453a'; e.currentTarget.style.background = 'rgba(255,69,58,0.08)' }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; e.currentTarget.style.background = 'transparent' }}
        >
          <span style={{ fontSize: 18, flexShrink: 0 }}>🚪</span>
          {sidebarOpen && <span style={{ whiteSpace: 'nowrap' }}>Sign Out</span>}
        </button>
      </div>
    </aside>
  )
}
