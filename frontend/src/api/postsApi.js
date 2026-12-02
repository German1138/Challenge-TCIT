const BASE_URL = '/api/posts'

async function request(url, options) {
  const response = await fetch(url, options)
  const body = await response.json()
  if (!response.ok) {
    throw new Error(body.error ?? `Error ${response.status}`)
  }
  return body
}

export const postsApi = {
  getAll: () => request(BASE_URL),

  create: (post) =>
    request(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(post),
    }),

  remove: (id) => request(`${BASE_URL}/${id}`, { method: 'DELETE' }),
}
