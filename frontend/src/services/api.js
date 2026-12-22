const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

async function request(path, options = {}, responseType = 'json') {
  let response
  const headers = { ...options.headers }
  const isMultipart =
    typeof FormData !== 'undefined' && options.body instanceof FormData
  if (!isMultipart && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers,
    })
  } catch {
    throw new Error(
      `Could not reach ${API_BASE_URL}. Confirm the Express server is running and local CORS is enabled.`,
    )
  }

  if (response.ok && responseType === 'blob') {
    return response.blob()
  }

  const responseText = await response.text()
  let payload = null
  if (responseText) {
    try {
      payload = JSON.parse(responseText)
    } catch {
      payload = { message: responseText }
    }
  }

  if (!response.ok) {
    const detail =
      payload?.error ||
      payload?.message ||
      `Request failed with status ${response.status}.`
    const error = new Error(detail)
    error.status = response.status
    throw error
  }

  return payload
}

export function getFormSchemas() {
  return request('/forms/schema').then((payload) => payload.entities)
}

export function createRecord(endpoint, record) {
  return request(endpoint, {
    method: 'POST',
    body: JSON.stringify(record),
  })
}

export function getRecords(endpoint) {
  return request(endpoint)
}

export function updateRecord(endpoint, id, record) {
  return request(`${endpoint}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(record),
  })
}

export function deleteRecord(endpoint, id) {
  return request(`${endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function register(data) {
  let body
  if (data.profilePicture) {
    body = new FormData()
    body.append('name', data.name)
    body.append('email', data.email)
    body.append('password', data.password)
    body.append('role', data.role)
    body.append('profilePicture', data.profilePicture)
  } else {
    body = JSON.stringify({
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
    })
  }

  return request('/auth/register', {
    method: 'POST',
    body,
  })
}

export function login(data) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function getCurrentUser() {
  return request('/auth/me')
}

export function logout() {
  return request('/auth/logout', { method: 'POST' })
}

export function getMyResume() {
  return request('/students/me/resume')
}

export function uploadMyResume(file) {
  const formData = new FormData()
  formData.append('resume', file)
  return request('/students/me/resume', {
    method: 'POST',
    body: formData,
  })
}

export function getMyResumeFile(download = false) {
  const query = download ? '?download=1' : ''
  return request(`/students/me/resume/file${query}`, {}, 'blob')
}

export function replaceMyResume(file) {
  const formData = new FormData()
  formData.append('resume', file)
  return request('/students/me/resume', {
    method: 'PUT',
    body: formData,
  })
}

export function getMyStudent() {
  return request('/students/me')
}

export function createMyStudent(record) {
  return request('/students/me', {
    method: 'POST',
    body: JSON.stringify(record),
  })
}

export function updateMyStudent(record) {
  return request('/students/me', {
    method: 'PUT',
    body: JSON.stringify(record),
  })
}

export function getMyStaff() {
  return request('/staff/me')
}

export function createMyStaff(record) {
  return request('/staff/me', {
    method: 'POST',
    body: JSON.stringify(record),
  })
}

export function updateMyStaff(record) {
  return request('/staff/me', {
    method: 'PUT',
    body: JSON.stringify(record),
  })
}

export function getMyParents() {
  return request('/parents/me')
}
