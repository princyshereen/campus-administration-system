import { useEffect, useRef, useState } from 'react'
import ProfileForm from '../components/ProfileForm.jsx'
import RecordsTable from '../components/RecordsTable.jsx'
import { useAuth } from '../useAuth.js'
import {
  getMyResume,
  getMyResumeFile,
  replaceMyResume,
  uploadMyResume,
} from '../services/api.js'

const MAX_FILE_SIZE = 5 * 1024 * 1024

function ResumeField({ profileExists }) {
  const fileInput = useRef(null)
  const [resume, setResume] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [notice, setNotice] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!profileExists) return undefined

    let active = true
    getMyResume()
      .then((currentResume) => {
        if (active) setResume(currentResume)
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
  }, [profileExists])

  async function saveResume(file, replacing) {
    setSaving(true)
    setNotice(null)
    try {
      const result = replacing
        ? await replaceMyResume(file)
        : await uploadMyResume(file)
      setResume(result.resume)
      setSelectedFile(null)
      setNotice({ type: 'success', message: result.message })
    } catch (error) {
      setNotice({ type: 'error', message: error.message })
    } finally {
      setSaving(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  function chooseFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    setNotice(null)
    if (!file) return

    if (
      !file.name.toLowerCase().endsWith('.pdf')
      || file.type !== 'application/pdf'
    ) {
      setSelectedFile(null)
      setNotice({ type: 'error', message: 'Choose a PDF file only.' })
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setSelectedFile(null)
      setNotice({ type: 'error', message: 'The PDF must be 5 MB or smaller.' })
      return
    }

    setSelectedFile(file)
    if (resume?.uploaded) saveResume(file, true)
  }

  function handleFirstUpload() {
    if (!selectedFile) {
      setNotice({ type: 'error', message: 'Choose a PDF file before uploading.' })
      return
    }
    saveResume(selectedFile, false)
  }

  async function handleFileAction(download) {
    let previewWindow = null
    if (!download) {
      previewWindow = window.open('about:blank', '_blank')
      if (!previewWindow) {
        setNotice({
          type: 'error',
          message: 'Allow pop-ups to view your resume in a new tab.',
        })
        return
      }
    }

    setNotice(null)
    try {
      const file = await getMyResumeFile(download)
      const fileUrl = URL.createObjectURL(file)
      if (download) {
        const link = document.createElement('a')
        link.href = fileUrl
        link.download = resume.originalName || 'resume.pdf'
        document.body.appendChild(link)
        link.click()
        link.remove()
      } else {
        previewWindow.opener = null
        previewWindow.location.replace(fileUrl)
      }
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 60_000)
    } catch (error) {
      if (previewWindow) previewWindow.close()
      setNotice({ type: 'error', message: error.message })
    }
  }

  return (
    <div className="form-field resume-profile-field">
      <div className="field-label-row">
        <label htmlFor="student-resume-file">Resume</label>
        <span className="field-requirement">PDF · up to 5 MB</span>
      </div>
      {profileExists && loading ? (
        <span className="field-hint">Checking your resume…</span>
      ) : profileExists && loadError ? (
        <span className="field-hint" role="alert">{loadError}</span>
      ) : (
        <>
          <input
            ref={fileInput}
            id="student-resume-file"
            name="resume"
            className={resume?.uploaded ? 'resume-replace-input' : ''}
            type="file"
            accept=".pdf,application/pdf"
            onChange={chooseFile}
            disabled={saving || !profileExists}
          />
          {!profileExists && (
            <span className="field-hint">
              Create your Student record before uploading a resume.
            </span>
          )}
          {resume?.uploaded ? (
            <div className="resume-file">
              <span className="resume-file-name" title={resume.originalName}>
                {resume.originalName}
              </span>
              <div className="resume-actions">
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => handleFileAction(false)}
                  disabled={saving}
                >
                  View
                </button>
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => handleFileAction(true)}
                  disabled={saving}
                >
                  Download
                </button>
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  disabled={saving}
                >
                  {saving ? 'Replacing Resume…' : 'Replace Resume'}
                </button>
              </div>
              {selectedFile && (
                <p className="resume-selected-file">
                  Replacing with <strong>{selectedFile.name}</strong>
                </p>
              )}
            </div>
          ) : (
            <>
              {selectedFile && (
                <p className="resume-selected-file">
                  Selected file: <strong>{selectedFile.name}</strong>
                </p>
              )}
              <button
                className="button button-primary resume-upload-button"
                type="button"
                onClick={handleFirstUpload}
                disabled={saving || !profileExists || !selectedFile}
              >
                {saving ? 'Uploading Resume…' : 'Upload Resume'}
              </button>
            </>
          )}
          {notice && (
            <div
              className={`form-notice form-notice-${notice.type}`}
              role={notice.type === 'error' ? 'alert' : 'status'}
              aria-live="polite"
            >
              {notice.message}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function Student() {
  const { user } = useAuth()

  if (user.role === 'student') {
    return (
      <ProfileForm entity="students">
        {(profileExists) => <ResumeField profileExists={profileExists} />}
      </ProfileForm>
    )
  }

  return (
    <>
      <div className="page-heading">
        <div className="eyebrow">Record management</div>
        <h1>Student details</h1>
        <p>View student records.</p>
      </div>
      <RecordsTable endpoint="/students" title="Students" />
    </>
  )
}
