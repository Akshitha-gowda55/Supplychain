const BACKEND_URL = 'http://127.0.0.1:8000'

type BackendOptions = Omit<RequestInit, 'body'> & {
  body?: any
}

export async function fetchFromBackend(
  endpoint: string,
  options: BackendOptions = {}
) {
  const url = `${BACKEND_URL}${endpoint}`
  const isFormData = options.body instanceof FormData

  const response = await fetch(url, {
    method: options.method || 'GET',
    cache: 'no-store',
    headers: isFormData
      ? { ...(options.headers || {}) }
      : {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
    body:
      options.body === undefined
        ? undefined
        : isFormData
        ? options.body
        : JSON.stringify(options.body),
  })

  let data: any = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    console.error('Backend error:', {
      url,
      status: response.status,
      data,
    })

    const errorMessage = Array.isArray(data?.detail)
      ? data.detail
          .map((item: any) => item?.msg || JSON.stringify(item))
          .join(', ')
      : typeof data?.detail === 'string'
      ? data.detail
      : data?.error || 'Backend request failed'

    throw new Error(errorMessage)
  }

  return data
}