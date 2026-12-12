const API_URL = import.meta.env.VITE_API_URL ?? ''
export const TOKEN_KEY = 'token'

const statusMessages = {
  401: 'Credenciales inválidas',
  403: 'No tiene permisos para esta acción',
  404: 'Recurso no encontrado',
  429: 'Demasiados intentos, intente más tarde',
}

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem(TOKEN_KEY)
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  })

  if (res.status === 401 && token) {
    localStorage.removeItem(TOKEN_KEY)
    window.location.assign('/login')
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    const validation = data.errors && Object.values(data.errors).flat().join(' ')
    throw new Error(data.message || validation || statusMessages[res.status] || 'Error en la solicitud')
  }

  return res.status === 204 ? null : res.json()
}
