import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

import AuthPage from './pages/AuthPage'
import ChefHome from './pages/chef/ChefHome'
import ChefAddDish from './pages/chef/ChefAddDish'
import ChefListings from './pages/chef/ChefListings'
import ResidentFeed from './pages/resident/ResidentFeed'
import ResidentOrders from './pages/resident/ResidentOrders'
import RiderHome from './pages/rider/RiderHome'
import RiderHistory from './pages/rider/RiderHistory'

function RequireAuth({ children, role }) {
  const { user, profile } = useAuth()
  if (!user) return <Navigate to="/auth" replace />
  if (role && profile?.role !== role) return <Navigate to="/auth" replace />
  return children
}

export default function App() {
  const { profile } = useAuth()

  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />

      {/* Chef routes */}
      <Route path="/chef" element={<RequireAuth role="chef"><ChefHome /></RequireAuth>} />
      <Route path="/chef/add" element={<RequireAuth role="chef"><ChefAddDish /></RequireAuth>} />
      <Route path="/chef/listings" element={<RequireAuth role="chef"><ChefListings /></RequireAuth>} />

      {/* Resident routes */}
      <Route path="/resident" element={<RequireAuth role="resident"><ResidentFeed /></RequireAuth>} />
      <Route path="/resident/orders" element={<RequireAuth role="resident"><ResidentOrders /></RequireAuth>} />

      {/* Rider routes */}
      <Route path="/rider" element={<RequireAuth role="rider"><RiderHome /></RequireAuth>} />
      <Route path="/rider/history" element={<RequireAuth role="rider"><RiderHistory /></RequireAuth>} />

      {/* Default redirect based on role */}
      <Route path="/" element={
        profile?.role === 'chef'     ? <Navigate to="/chef" replace /> :
        profile?.role === 'resident' ? <Navigate to="/resident" replace /> :
        profile?.role === 'rider'    ? <Navigate to="/rider" replace /> :
        <Navigate to="/auth" replace />
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
