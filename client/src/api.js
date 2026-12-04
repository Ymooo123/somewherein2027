const VISITOR_KEY = 's27_visitor_id'

export function getVisitorId() {
  let id = localStorage.getItem(VISITOR_KEY)
  if (!id) {
    id = `v_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`
    localStorage.setItem(VISITOR_KEY, id)
  }
  return id
}

export async function fetchPhotos(sort = 'latest') {
  const res = await fetch(`/api/photos?sort=${sort}`)
  if (!res.ok) throw new Error('加载失败')
  return res.json()
}

export async function uploadPhotos({ name, description, files }) {
  const form = new FormData()
  form.append('name', name)
  form.append('description', description)
  ;[...files].forEach((file) => form.append('photos', file))
  const res = await fetch('/api/photos', { method: 'POST', body: form })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '上传失败')
  return data
}

export async function toggleLike(photoId) {
  const res = await fetch(`/api/photos/${photoId}/like`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visitorId: getVisitorId() }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '操作失败')
  return data
}

export async function adminLogin(password) {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '登录失败')
  return data
}

export async function adminFetchPhotos(token) {
  const res = await fetch('/api/admin/photos', {
    headers: { 'x-admin-token': token },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '加载失败')
  return data
}

export async function adminDeletePhoto(token, id) {
  const res = await fetch(`/api/admin/photos/${id}`, {
    method: 'DELETE',
    headers: { 'x-admin-token': token },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '删除失败')
  return data
}
