import { useState } from 'react'
import EntityForm from '../components/EntityForm.jsx'
import RecordsTable from '../components/RecordsTable.jsx'
import { deleteRecord } from '../services/api.js'

export default function Department() {
  const [editingRecord, setEditingRecord] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [notice, setNotice] = useState(null)

  function refreshRecords() {
    setEditingRecord(null)
    setRefreshKey((current) => current + 1)
  }

  async function handleDelete(record) {
    if (!window.confirm(`Delete department "${record.name}"?`)) return

    setNotice(null)
    try {
      await deleteRecord('/department', record._id)
      setNotice({ type: 'success', message: 'Department deleted successfully.' })
      setRefreshKey((current) => current + 1)
    } catch (error) {
      setNotice({ type: 'error', message: error.message })
    }
  }

  return (
    <>
      <EntityForm
        entity="department"
        record={editingRecord}
        onSaved={refreshRecords}
        onCancel={() => setEditingRecord(null)}
      />
      {notice && (
        <div
          className={`form-notice form-notice-${notice.type}`}
          role={notice.type === 'error' ? 'alert' : 'status'}
        >
          {notice.message}
        </div>
      )}
      <RecordsTable
        endpoint="/department"
        title="Departments"
        refreshKey={refreshKey}
        onEdit={setEditingRecord}
        onDelete={handleDelete}
      />
    </>
  )
}
