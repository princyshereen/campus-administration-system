import { useState } from 'react'
import EntityForm from '../components/EntityForm.jsx'
import RecordsTable from '../components/RecordsTable.jsx'
import { useAuth } from '../useAuth.js'

export default function Parents() {
  const { user } = useAuth()
  const [editingRecord, setEditingRecord] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const endpoint = user.role === 'student' ? '/parents/me' : '/parents'
  const description =
    user.role === 'student'
      ? 'Manage parent records associated with your student profile.'
      : 'View parent records.'

  function refreshRecords() {
    setEditingRecord(null)
    setRefreshKey((current) => current + 1)
  }

  return (
    <>
      {user.role !== 'student' && (
        <div className="page-heading">
          <div className="eyebrow">Record management</div>
          <h1>Parent details</h1>
          <p>{description}</p>
        </div>
      )}
      {user.role === 'student' && (
        <EntityForm
          entity="parents"
          record={editingRecord}
          onSaved={refreshRecords}
          onCancel={() => setEditingRecord(null)}
        />
      )}
      <RecordsTable
        endpoint={endpoint}
        title="Parents"
        refreshKey={refreshKey}
        onEdit={user.role === 'student' ? setEditingRecord : undefined}
      />
    </>
  )
}
