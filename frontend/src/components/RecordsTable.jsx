import { useEffect, useState } from 'react'
import { getRecords } from '../services/api.js'

const hiddenFields = new Set([
  '_id',
  '__v',
  'resumeFilename',
  'resumeOriginalName',
])

function formatValue(value) {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export default function RecordsTable({
  endpoint,
  title,
  refreshKey = 0,
  onEdit,
  onDelete,
}) {
  const [result, setResult] = useState({ key: '', records: [], error: '' })
  const requestKey = `${endpoint}:${refreshKey}`

  useEffect(() => {
    let active = true
    getRecords(endpoint)
      .then((records) => {
        if (active) setResult({ key: requestKey, records, error: '' })
      })
      .catch((requestError) => {
        if (active) {
          setResult({ key: requestKey, records: [], error: requestError.message })
        }
      })

    return () => {
      active = false
    }
  }, [endpoint, refreshKey, requestKey])

  const loading = result.key !== requestKey
  const records = loading ? [] : result.records
  const error = loading ? '' : result.error
  const fields = records.length
    ? Object.keys(records[0]).filter((field) => !hiddenFields.has(field))
    : []

  return (
    <section className="form-card records-card">
      <div className="form-card-heading">
        <div>
          <h2>{title}</h2>
          <p>{records.length} record{records.length === 1 ? '' : 's'}</p>
        </div>
      </div>
      {loading ? (
        <div className="loading-state" role="status">
          <span className="spinner" />
          Loading records…
        </div>
      ) : error ? (
        <div className="load-error" role="alert">
          <strong>Unable to load records</strong>
          {error}
        </div>
      ) : records.length === 0 ? (
        <p className="records-empty">No records found.</p>
      ) : (
        <div className="records-table-wrap">
          <table className="records-table">
            <thead>
              <tr>
                {fields.map((field) => <th key={field}>{field}</th>)}
                {(onEdit || onDelete) && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record._id}>
                  {fields.map((field) => (
                    <td key={field}>{formatValue(record[field])}</td>
                  ))}
                  {(onEdit || onDelete) && (
                    <td>
                      <div className="records-actions">
                        {onEdit && (
                          <button
                            className="button button-secondary"
                            type="button"
                            onClick={() => onEdit(record)}
                          >
                            Edit
                          </button>
                        )}
                        {onDelete && (
                          <button
                            className="button button-secondary"
                            type="button"
                            onClick={() => onDelete(record)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
