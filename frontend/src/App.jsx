import { useState } from 'react'
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import Student from './pages/Student.jsx'
import Staff from './pages/Staff.jsx'
import Parents from './pages/Parents.jsx'
import Department from './pages/Department.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import { AuthProvider } from './AuthContext.jsx'
import { useAuth } from './useAuth.js'
import './App.css'

const navigation = [
  { to: '/students', label: 'Students', icon: 'student', roles: ['student', 'staff', 'admin'] },
  { to: '/staff', label: 'Staff', icon: 'staff', roles: ['staff', 'admin'] },
  { to: '/parents', label: 'Parents', icon: 'parents', roles: ['student', 'staff', 'admin'] },
  { to: '/department', label: 'Department', icon: 'department', roles: ['admin'] },
]

function NavigationIcon({ name }) {
  const paths = {
    student: (
      <>
        <circle cx="12" cy="8" r="3.25" />
        <path d="M5.5 19v-1.25a6.5 6.5 0 0 1 13 0V19z" />
      </>
    ),
    staff: (
      <>
        <rect x="4" y="6" width="16" height="13" rx="2" />
        <path d="M9 6V4.75h6V6M4 11h16M10 11v1.5h4V11" />
      </>
    ),
    parents: (
      <>
        <circle cx="9" cy="8" r="2.5" />
        <circle cx="16.5" cy="9" r="2" />
        <path d="M3.75 19v-1.25a5.25 5.25 0 0 1 10.5 0V19zM15 14.25a4.25 4.25 0 0 1 5.25 4.1V19h-4" />
      </>
    ),
    department: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 8h2M14 8h2M8 12h2M14 12h2M8 16h2M14 16h2" />
      </>
    ),
  }

  return (
    <svg
      aria-hidden="true"
      className="nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function ProfileAvatar({ user }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <span className="profile-avatar" aria-label={`${user.name}'s profile picture`}>
      {!imageFailed && user.profilePicture ? (
        <img
          src={user.profilePicture}
          alt=""
          onError={() => setImageFailed(true)}
        />
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="8" r="3.25" />
          <path d="M5.5 19v-1.25a6.5 6.5 0 0 1 13 0V19z" />
        </svg>
      )}
    </span>
  )
}

function Sidebar() {
  const { user } = useAuth()

  return (
    <aside className="sidebar">
      <Link className="brand" to="/students" aria-label="Campus desk home">
        <span className="brand-mark">C</span>
        <span className="brand-copy">
          <strong>Campus desk</strong>
          <span>ADMINISTRATION</span>
        </span>
      </Link>

      <div className="sidebar-section-label">Workspace</div>
      <nav className="side-navigation" aria-label="Main navigation">
        {navigation
          .filter((item) => item.roles.includes(user.role))
          .map((item) => (
            <NavLink
              key={item.to}
              className={({ isActive }) =>
                `nav-link${isActive ? ' nav-link-active' : ''}`
              }
              to={item.to}
            >
              <NavigationIcon name={item.icon} />
              <span>{item.label}</span>
              {item.to === '/students' && <span className="nav-link-indicator" />}
            </NavLink>
          ))}
      </nav>

      <div className="sidebar-footer">
        <span className="connection-dot" />
        <span>Local API target</span>
      </div>
    </aside>
  )
}

function AppLayout() {
  const { user, logout } = useAuth()
  const [logoutError, setLogoutError] = useState('')

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
    } catch (error) {
      setLogoutError(error.message)
    }
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Records</strong>
          </div>
          <div className="topbar-actions">
            <ProfileAvatar user={user} />
            <div className="api-status">
              <span className="connection-dot" />
              <span>{user.name}</span>
              <code>{user.role}</code>
            </div>
            <button className="logout-button" type="button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        {logoutError && <div className="logout-error" role="alert">{logoutError}</div>}
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

function AuthLoading() {
  return (
    <main className="auth-page">
      <div className="loading-state" role="status">
        <span className="spinner" />
        Checking your session…
      </div>
    </main>
  )
}

function GuestOnly({ children }) {
  const { status } = useAuth()
  if (status === 'loading') return <AuthLoading />
  if (status === 'authenticated') return <Navigate to="/students" replace />
  return children
}

function RequireAuth() {
  const { status, error, refresh } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <AuthLoading />
  if (status === 'error') {
    return (
      <main className="auth-page">
        <section className="auth-card" role="alert">
          <h1>Unable to check your session</h1>
          <p>{error}</p>
          <button className="button button-primary" type="button" onClick={refresh}>
            Try again
          </button>
        </section>
      </main>
    )
  }
  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}

function RequireRole({ allowedRoles }) {
  const { user } = useAuth()
  return allowedRoles.includes(user.role)
    ? <Outlet />
    : <Navigate to="/students" replace />
}

function HomeRedirect() {
  const { status } = useAuth()
  if (status === 'loading') return <AuthLoading />
  return <Navigate to={status === 'authenticated' ? '/students' : '/login'} replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route
        path="/login"
        element={<GuestOnly><Login /></GuestOnly>}
      />
      <Route
        path="/register"
        element={<GuestOnly><Register /></GuestOnly>}
      />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route element={<RequireRole allowedRoles={['student', 'staff', 'admin']} />}>
            <Route path="/students" element={<Student />} />
            <Route path="/parents" element={<Parents />} />
          </Route>
          <Route element={<RequireRole allowedRoles={['staff', 'admin']} />}>
            <Route path="/staff" element={<Staff />} />
          </Route>
          <Route element={<RequireRole allowedRoles={['admin']} />}>
            <Route path="/department" element={<Department />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}