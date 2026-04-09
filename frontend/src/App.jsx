import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import TestGenerator from './pages/TestGenerator'
import TestExecutor from './pages/TestExecutor'
import SelfHealing from './pages/SelfHealing'
import FlakyTests from './pages/FlakyTests'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Auth from './pages/Auth'
import Sidebar from './components/layout/Sidebar'
import Navbar from './components/layout/Navbar'
import LiquidEther from './components/LiquidEther'
import useAuthStore from './store/authStore'
import useUIStore from './store/uiStore'

function AppLayout({ children }) {
  const { sidebarOpen } = useUIStore()
  return (
    <div className="app-layout">
      <Sidebar />
      <div className={`main-content${sidebarOpen ? '' : ' collapsed'}`}>
        <Navbar />
        <main className="page-container">
          {children}
        </main>
      </div>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/auth" replace />
  return <AppLayout>{children}</AppLayout>
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      {/* Full-screen liquid background — fixed, behind everything */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        background: '#03020f',
      }}>
        <LiquidEther
          colors={['#5227FF', '#FF9FFC', '#B19EEF']}
          mouseForce={20}
          cursorSize={100}
          isViscous
          viscous={30}
          iterationsViscous={32}
          iterationsPoisson={32}
          resolution={0.5}
          isBounce={false}
          autoDemo
          autoSpeed={0.5}
          autoIntensity={2.2}
          takeoverDuration={0.25}
          autoResumeDelay={3000}
          autoRampDuration={0.6}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(15, 15, 30, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.15)',
            color: '#fff',
            fontFamily: 'DM Sans, sans-serif',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/generator" element={<ProtectedRoute><TestGenerator /></ProtectedRoute>} />
        <Route path="/executor" element={<ProtectedRoute><TestExecutor /></ProtectedRoute>} />
        <Route path="/healing" element={<ProtectedRoute><SelfHealing /></ProtectedRoute>} />
        <Route path="/flaky" element={<ProtectedRoute><FlakyTests /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
