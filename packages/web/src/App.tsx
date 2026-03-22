import { Routes, Route } from 'react-router-dom'
import { Dashboard } from './pages/Dashboard.tsx'
import { PlanView } from './pages/PlanView.tsx'

export function App() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--desktop)',
      padding: 'var(--space-4)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/plan/:slug" element={<PlanView />} />
      </Routes>
    </div>
  )
}
