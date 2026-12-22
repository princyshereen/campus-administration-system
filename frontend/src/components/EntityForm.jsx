import { useEffect, useState } from 'react'
import {
  createRecord,
  getFormSchemas,
  updateRecord,
} from '../services/api.js'
import { useAuth } from '../useAuth.js'
import FormInput from './FormInput.jsx'

const entityDetails = {
  students: {
    title: 'Student',
    description: 'Add a student record to your institution.',
    hint: 'Capture student identity and department details.',
  },
  staff: {
    title: 'Staff',
    description: 'Add a staff member to your institution.',
    hint: 'Capture staff role, department, and shift details.',
  },
  parents: {
    title: 'Parent',
    description: 'Add or update a parent or guardian associated with your student profile.',
    hint: 'Parent records are automatically linked to your Student account.',
  },
  department: {
    title: 'Department',
    description: 'Create a department record for your institution.',
    hint: 'Add the department name, code, head, and location.',
  },
}

export default function EntityForm({ entity, record = null, onSaved, onCancel }) {
  const { user } = useAuth()
  const [schema, setSchema] = useState(null)
  const [values, setValues] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)
  const [loadError, setLoadError] = useState({ entity: '', message: '' })
  const details = entityDetails[entity]
  const activeSchema = schema?.key === entity ? schema : null
  const activeLoadError =
    loadError.entity === entity ? loadError.message : ''
  const loadingSchema = !activeSchema && !activeLoadError
  const isStudentParentForm = user?.role === 'student' && entity === 'parents'
  const canWrite = (user?.role === 'admin' && entity === 'department')
    || isStudentParentForm
  const formFields = activeSchema?.fields.filter((field) => (
    !isStudentParentForm || field.name !== 'studentId'
  )) || []
  const recordEndpoint = isStudentParentForm ? '/parents/me' : activeSchema?.endpoint

  useEffect(() => {
    let active = true

    getFormSchemas()
      .then((schemas) => {
        const currentSchema = schemas.find((item) => item.key === entity)
        if (!currentSchema) {
          throw new Error(`The backend did not provide a schema for ${details.title}.`)
        }
        if (active) {
          setSchema(currentSchema)
          setValues(Object.fromEntries(
            currentSchema.fields.map((field) => [
              field.name,
              record?.[field.name] ?? '',
            ]),
          ))
          setNotice(null)
        }
      })
      .catch((error) => {
        if (active) setLoadError({ entity, message: error.message })
      })

    return () => {
      active = false
    }
  }, [details.title, entity, record])

  function updateField(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
    setNotice(null)
  }

  function resetForm() {
    setValues(Object.fromEntries(
      (activeSchema?.fields || []).map((field) => [
        field.name,
        record?.[field.name] ?? '',
      ]),
    ))
    setNotice(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!schema) return

    const body = {}
    for (const field of formFields) {
      const value = values[field.name]
      const cleanValue = typeof value === 'string' ? value.trim() : value

      if (field.required && (cleanValue === undefined || cleanValue === '')) {
        setNotice({
          type: 'error',
          message: `${field.name} is required.`,
        })
        return
      }

      if (cleanValue === undefined || cleanValue === '') continue
      if (field.type === 'Number') {
        const numberValue = Number(cleanValue)
        if (!Number.isFinite(numberValue)) {
          setNotice({
            type: 'error',
            message: `${field.name} must be a valid number.`,
          })
          return
        }
        body[field.name] = numberValue
      } else {
        if (
          field.type === 'ObjectId' &&
          !/^[a-fA-F0-9]{24}$/.test(cleanValue)
        ) {
          setNotice({
            type: 'error',
            message: `${field.name} must be a valid 24-character MongoDB ObjectId.`,
          })
          return
        }
        body[field.name] = cleanValue
      }
    }

    setSubmitting(true)
    setNotice(null)
    try {
      if (record?._id) {
        await updateRecord(recordEndpoint, record._id, body)
      } else {
        await createRecord(recordEndpoint, body)
        setValues({})
      }
      setNotice({
        type: 'success',
        message: record
          ? `${details.title} record updated successfully.`
          : `${details.title} record created successfully.`,
      })
      onSaved?.()
    } catch (error) {
      setNotice({ type: 'error', message: error.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="page-heading">
        <div className="eyebrow">Record management</div>
        <h1>{details.title} details</h1>
        <p>{details.description}</p>
      </div>

      {!canWrite ? (
        <section className="form-card permission-card" role="status">
          <h2>Access restricted</h2>
          <p>
            {entity === 'department'
              ? 'Only administrators can manage Department records.'
              : 'You do not have permission to manage these records.'}
          </p>
        </section>
      ) : (
        <section className="form-card" aria-labelledby={`${entity}-form-title`}>
          <div className="form-card-heading">
            <span className="form-card-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
            <div>
              <h2 id={`${entity}-form-title`}>
                {record ? `Edit ${details.title} record` : `New ${details.title} record`}
              </h2>
              <p>{details.hint}</p>
            </div>
            {activeSchema && (
              <span className="schema-badge">
                {activeSchema.fields.length} schema fields
              </span>
            )}
          </div>

          {loadingSchema ? (
            <div className="loading-state" role="status">
              <span className="spinner" />
              Loading fields from the backend schema…
            </div>
          ) : activeLoadError ? (
            <div className="load-error" role="alert">
              <strong>Unable to load form fields</strong>
              {activeLoadError}
            </div>
          ) : (
            <form className="record-form" onSubmit={handleSubmit} onReset={resetForm}>
              <div className="fields-grid">
                {formFields.map((field) => (
                  <FormInput
                    key={field.name}
                    field={field}
                    value={values[field.name]}
                    onChange={updateField}
                  />
                ))}
              </div>

              {notice && (
                <div
                  className={`form-notice form-notice-${notice.type}`}
                  role={notice.type === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                >
                  {notice.message}
                </div>
              )}

              <div className="form-actions">
                <button
                  className="button button-primary"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner" />
                      Saving…
                    </>
                  ) : (
                    <>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12.5 9.5 17 19 7" />
                      </svg>
                      {record ? 'Save changes' : `Save ${details.title}`}
                    </>
                  )}
                </button>
                <button
                  className="button button-secondary"
                  type="reset"
                  disabled={submitting}
                >
                  Reset
                </button>
                {record && onCancel && (
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={onCancel}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </section>
      )}
    </>
  )
}
