import ProfileForm from '../components/ProfileForm.jsx'
import RecordsTable from '../components/RecordsTable.jsx'
import { useAuth } from '../useAuth.js'

export default function Staff() {
  const { user } = useAuth()

  if (user.role === 'staff') {
    return <ProfileForm entity="staff" />
  }

  return (
    <>
      <div className="page-heading">
        <div className="eyebrow">Record management</div>
        <h1>Staff details</h1>
        <p>View staff records.</p>
      </div>
      <RecordsTable endpoint="/staff" title="Staff" />
    </>
  )
}
