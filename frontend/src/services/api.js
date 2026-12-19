const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })
  } catch {
    throw new Error(
      `Could not reach ${API_BASE_URL}. Confirm the Express server is running and local CORS is enabled.`,
    )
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
    throw new Error(detail)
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
