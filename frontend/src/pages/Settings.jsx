import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import GlassCard from '../components/shared/GlassCard'
import GlassButton from '../components/shared/GlassButton'
import useUIStore from '../store/uiStore'
import { supabase } from '../services/supabaseClient'
import toast from 'react-hot-toast'

export default function Settings() {
  const { activeProject, setActiveProject } = useUIStore()
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [loadingProjects, setLoadingProjects] = useState(true)
  const [projectName, setProjectName] = useState('')
  const [baseUrl, setBaseUrl] = useState('')
  const [platform, setPlatform] = useState('web')
  const [creating, setCreating] = useState(false)

  const loadProjects = async () => {
    setLoadingProjects(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data, error } = await supabase
        .from('projects')
        .select('id, name, base_url, platform, created_at')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      setProjects(data || [])
      // Auto-select first project if none active
      if (!activeProject && data?.length > 0) {
        setActiveProject(data[0].id)
        toast.success(`Project "${data[0].name}" auto-selected`)
      }
    } catch (err) {
      toast.error('Could not load projects: ' + err.message)
    } finally {
      setLoadingProjects(false)
    }
  }

  useEffect(() => { loadProjects() }, [])

  const handleCreateProject = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const { data, error } = await supabase
        .from('projects')
        .insert({ name: projectName, base_url: baseUrl, platform, owner_id: user?.id })
        .select()
        .single()
      if (error) throw error
      setActiveProject(data.id)
      setProjects((prev) => [data, ...prev])
      toast.success(`Project "${projectName}" created and selected!`)
      setProjectName('')
      setBaseUrl('')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleSelect = (project) => {
    setActiveProject(project.id)
    toast.success(`Switched to "${project.name}"`)
  }

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete project "${project.name}"? This cannot be undone.`)) return
    try {
      const { error } = await supabase.from('projects').delete().eq('id', project.id)
      if (error) throw error
      setProjects((prev) => prev.filter((p) => p.id !== project.id))
      if (activeProject === project.id) {
        const remaining = projects.filter((p) => p.id !== project.id)
        setActiveProject(remaining[0]?.id || null)
      }
      toast.success('Project deleted')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 720 }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: '#fff', fontSize: 24, marginBottom: 4 }}>Settings</h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>Manage projects and preferences</p>
      </div>

      {/* Existing Projects */}
      <GlassCard style={{ padding: 24 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 16 }}>
          Your Projects
        </h3>
        {loadingProjects ? (
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>Loading projects…</p>
        ) : projects.length === 0 ? (
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>No projects yet. Create one below.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {projects.map((project) => {
              const isActive = activeProject === project.id
              return (
                <div
                  key={project.id}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 16px', borderRadius: 12,
                    background: isActive ? 'rgba(0,245,255,0.08)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${isActive ? 'rgba(0,245,255,0.35)' : 'rgba(255,255,255,0.1)'}`,
                    transition: 'all 0.2s',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <span style={{ fontWeight: 600, color: '#fff', fontSize: 14 }}>{project.name}</span>
                      {isActive && (
                        <span style={{ fontSize: 11, background: 'rgba(0,245,255,0.2)', color: '#00f5ff', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>
                          ACTIVE
                        </span>
                      )}
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', textTransform: 'capitalize' }}>{project.platform}</span>
                    </div>
                    {project.base_url && (
                      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', margin: 0 }}>{project.base_url}</p>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {!isActive && (
                      <GlassButton size="sm" onClick={() => handleSelect(project)} style={{ borderColor: '#00f5ff', color: '#00f5ff' }}>
                        Select
                      </GlassButton>
                    )}
                    <GlassButton size="sm" onClick={() => handleDelete(project)} style={{ borderColor: '#ff453a', color: '#ff453a' }}>
                      Delete
                    </GlassButton>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </GlassCard>

      {/* Create New Project */}
      <GlassCard style={{ padding: 28 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 20 }}>Create New Project</h3>
        <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 6 }}>Project Name *</label>
            <input className="glass-input" value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="My Web App" required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 6 }}>Base URL (for test execution)</label>
            <input className="glass-input" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="http://localhost:3000" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 6 }}>Platform</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['web', 'mobile', 'api'].map((p) => (
                <button
                  key={p} type="button" onClick={() => setPlatform(p)}
                  className="glass-btn"
                  style={{ padding: '7px 18px', fontSize: 13, textTransform: 'capitalize', borderColor: platform === p ? '#00f5ff' : undefined, color: platform === p ? '#00f5ff' : undefined }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <GlassButton type="submit" variant="primary" loading={creating} style={{ alignSelf: 'flex-start' }}>
            Create Project
          </GlassButton>
        </form>
      </GlassCard>

      {/* Quick Nav */}
      {activeProject && (
        <GlassCard style={{ padding: 20 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#fff', marginBottom: 14, fontSize: 15 }}>Quick Navigation</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {[
              { label: '📊 Dashboard', path: '/dashboard' },
              { label: '🤖 Generator', path: '/generator' },
              { label: '▶️ Executor', path: '/executor' },
              { label: '🔧 Self-Healing', path: '/healing' },
              { label: '⚠️ Flaky Tests', path: '/flaky' },
              { label: '📈 Reports', path: '/reports' },
            ].map(({ label, path }) => (
              <GlassButton key={path} size="sm" onClick={() => navigate(path)} style={{ fontSize: 12 }}>{label}</GlassButton>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  )
}
