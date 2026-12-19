import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
} from 'react-router-dom'
import Student from './pages/Student.jsx'
import Staff from './pages/Staff.jsx'
import Parents from './pages/Parents.jsx'
import Department from './pages/Department.jsx'
import './App.css'

const navigation = [
  { to: '/students', label: 'Students', icon: 'student' },
  { to: '/staff', label: 'Staff', icon: 'staff' },
  { to: '/parents', label: 'Parents', icon: 'parents' },
  { to: '/department', label: 'Department', icon: 'department' },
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

function Sidebar() {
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
        {navigation.map((item) => (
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
          <div className="api-status">
            <span className="connection-dot" />
            <span>Target</span>
            <code>localhost:3000</code>
          </div>
        </header>
        <div className="page-content">
          <Routes>
            <Route path="/students" element={<Student />} />
            <Route path="/staff" element={<Staff />} />
            <Route path="/parents" element={<Parents />} />
            <Route path="/department" element={<Department />} />
            <Route path="*" element={<Navigate to="/students" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}