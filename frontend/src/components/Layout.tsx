import { NavLink, Navigate, Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext'

/** Shell for logged-in pages; redirects to /login when there is no session. */
export default function Layout() {
  const { user, logout } = useAuth()
  if (!user) return <Navigate to="/login" replace />

  return (
    <div className="layout">
      <header>
        <strong>ITAD Portal</strong>
        <nav>
          <NavLink to="/assets">Assets</NavLink>
          <NavLink to="/documents">Reports &amp; certificates</NavLink>
        </nav>
        <span className="user">
          {user.fullName} ({user.role}) <button onClick={logout}>Log out</button>
        </span>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
