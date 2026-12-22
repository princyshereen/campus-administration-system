import { useEffect, useState } from 'react'
import FormInput from './FormInput.jsx'
import {
  getFormSchemas,
  createMyStaff,
  createMyStudent,
  getMyStaff,
  getMyStudent,
  updateMyStaff,
  updateMyStudent,
} from '../services/api.js'
import { useAuth } from '../useAuth.js'

const profileDetails = {
  students: {
    title: 'Student',
    getProfile: getMyStudent,
    createProfile: createMyStudent,
    updateProfile: updateMyStudent,
  },
  staff: {
    title: 'Staff',
    getProfile: getMyStaff,
    createProfile: createMyStaff,
    updateProfile: updateMyStaff,
  },
}

export default function ProfileForm({ entity, children }) {
  const { user } = useAuth()
  const [schema, setSchema] = useState(null)
  const [values, setValues] = useState({})
  const [profileExists, setProfileExists] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState(null)
  const details = profileDetails[entity]

  useEffect(() => {
    let active = true
    const profileRequest = details.getProfile().catch((error) => {
      if (error.status === 404) return null
      throw error
    })
    Promise.all([profileRequest, getFormSchemas()])
      .then(([profile, schemas]) => {
        const currentSchema = schemas.find((item) => item.key === entity)
        if (!currentSchema) {
          throw new Error(`The backend did not provide a schema for ${details.title}.`)
        }
        if (!active) return
        setSchema(currentSchema)
        setProfileExists(Boolean(profile))
        setValues(Object.fromEntries(
          currentSchema.fields.map((field) => [
            field.name,
            profile?.[field.name] ?? (
              field.name === 'email'
                ? user.email
                : field.name === 'name'
                  ? user.name
                  : ''
            ),
          ]),
        ))
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [details, entity, user.email, user.name])

  function updateField(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
    setNotice(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!schema) return

    const body = {}
    for (const field of schema.fields) {
      if (field.name === 'email') continue
      const value = values[field.name]
      const cleanValue = typeof value === 'string' ? value.trim() : value

      if (field.required && (cleanValue === undefined || cleanValue === '')) {
        setNotice({ type: 'error', message: `${field.name} is required.` })
        return
      }
      if (cleanValue === undefined || cleanValue === '') continue
      if (field.type === 'Number') {
        const numberValue = Number(cleanValue)
        if (!Number.isFinite(numberValue)) {
          setNotice({ type: 'error', message: `${field.name} must be a valid number.` })
          return
        }
        body[field.name] = numberValue
      } else {
        body[field.name] = cleanValue
      }
    }

    setSaving(true)
    setNotice(null)
    try {
      const savedProfile = profileExists
        ? await details.updateProfile(body)
        : await details.createProfile(body)
      setProfileExists(true)
      setValues(Object.fromEntries(
        schema.fields.map((field) => [
          field.name,
          savedProfile?.[field.name] ?? values[field.name] ?? '',
        ]),
      ))
      setNotice({
        type: 'success',
        message: profileExists
          ? `${details.title} details updated.`
          : `${details.title} details created.`,
      })
    } catch (error) {
      setNotice({ type: 'error', message: error.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="page-heading">
        <div className="eyebrow">My account</div>
        <h1>My {details.title} details</h1>
        <p>View and update your own {details.title.toLowerCase()} record.</p>
      </div>

      {loading ? (
        <div className="loading-state" role="status">
          <span className="spinner" />
          Loading your details…
        </div>
      ) : loadError ? (
        <div className="load-error" role="alert">
          <strong>Unable to load your details</strong>
          {loadError}
        </div>
      ) : (
        <section className="form-card" aria-labelledby={`${entity}-profile-title`}>
          <div className="form-card-heading">
            <div>
              <h2 id={`${entity}-profile-title`}>{details.title} details</h2>
              <p>
                {profileExists
                  ? 'Your email address links this record to your account.'
                  : 'Create your record; your account email will be linked automatically.'}
              </p>
            </div>
          </div>
          <form className="record-form" onSubmit={handleSubmit}>
            <div className="fields-grid">
              {schema.fields.map((field) => (
                <FormInput
                  key={field.name}
                  field={field}
                  value={values[field.name]}
                  onChange={updateField}
                  readOnly={field.name === 'email'}
                />
              ))}
              {typeof children === 'function' ? children(profileExists) : profileExists && children}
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
              <button className="button button-primary" type="submit" disabled={saving}>
                {saving
                  ? 'Saving…'
                  : profileExists
                    ? 'Save details'
                    : `Create ${details.title} record`}
              </button>
            </div>
          </form>
        </section>
      )}
    </>
  )
}
