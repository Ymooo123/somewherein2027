/**
 * 27 届照片墙 —— Cloudflare Workers 版本
 * 前端静态文件由 ASSETS 绑定托管，照片存 R2，数据存 D1。
 */

const MAX_FILES = 3
const MAX_FILE_SIZE = 8 * 1024 * 1024

const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const { pathname } = url

    if (pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url)
      } catch (err) {
        console.error('api error', err)
        return json({ error: '服务器内部错误' }, 500)
      }
    }

    if (pathname.startsWith('/uploads/')) {
      return servePhoto(pathname, env)
    }

    // 其余全部交给静态资源绑定（已配置 SPA 回退）
    return env.ASSETS.fetch(request)
  },
}

async function handleApi(request, env, url) {
  const method = request.method
  const parts = url.pathname.split('/').filter(Boolean) // ['api', ...]

  // GET /api/photos
  if (parts.length === 2 && parts[1] === 'photos' && method === 'GET') {
    const sort = url.searchParams.get('sort') === 'likes' ? 'likes' : 'latest'
    const photos = await listPhotos(env, sort)
    return json({ photos })
  }

  // POST /api/photos
  if (parts.length === 2 && parts[1] === 'photos' && method === 'POST') {
    return createPhotos(request, env)
  }

  // GET /api/photos/:id
  if (parts.length === 3 && parts[1] === 'photos' && method === 'GET') {
    const photo = await getPhoto(env, parts[2])
    if (!photo) return json({ error: '照片不存在' }, 404)
    return json({ photo })
  }

  // POST /api/photos/:id/like
  if (parts.length === 4 && parts[1] === 'photos' && parts[3] === 'like' && method === 'POST') {
    return toggleLike(request, env, parts[2])
  }

  // POST /api/admin/login
  if (parts.length === 3 && parts[1] === 'admin' && parts[2] === 'login' && method === 'POST') {
    return adminLogin(request, env)
  }

  // GET /api/admin/photos
  if (parts.length === 3 && parts[1] === 'admin' && parts[2] === 'photos' && method === 'GET') {
    if (!(await isAdmin(request, env))) return json({ error: '未授权' }, 401)
    const photos = await listPhotos(env, 'latest')
    return json({ photos })
  }

  // DELETE /api/admin/photos/:id
  if (parts.length === 4 && parts[1] === 'admin' && parts[2] === 'photos' && method === 'DELETE') {
    if (!(await isAdmin(request, env))) return json({ error: '未授权' }, 401)
    return deletePhoto(env, parts[3])
  }

  return json({ error: '接口不存在' }, 404)
}

/* ---------- 照片 ---------- */

async function listPhotos(env, sort) {
  const order =
    sort === 'likes' ? 'likes DESC, p.created_at DESC' : 'p.created_at DESC'

  const { results } = await env.DB.prepare(
    `SELECT p.id, p.object_key, p.name, p.description, p.created_at,
            (SELECT COUNT(*) FROM likes l WHERE l.photo_id = p.id) AS likes,
            (SELECT GROUP_CONCAT(l2.visitor_id) FROM likes l2 WHERE l2.photo_id = p.id) AS liked_by
     FROM photos p
     ORDER BY ${order}`
  ).all()

  return (results || []).map(toPhoto)
}

async function getPhoto(env, id) {
  const row = await env.DB.prepare(
    `SELECT p.id, p.object_key, p.name, p.description, p.created_at,
            (SELECT COUNT(*) FROM likes l WHERE l.photo_id = p.id) AS likes,
            (SELECT GROUP_CONCAT(l2.visitor_id) FROM likes l2 WHERE l2.photo_id = p.id) AS liked_by
     FROM photos p WHERE p.id = ?`
  )
    .bind(id)
    .first()

  return row ? toPhoto(row) : null
}

function toPhoto(row) {
  return {
    id: row.id,
    filename: row.object_key.split('/').pop(),
    url: `/uploads/${row.object_key}`,
    name: row.name,
    description: row.description,
    likes: row.likes || 0,
    likedBy: row.liked_by ? row.liked_by.split(',') : [],
    createdAt: row.created_at,
  }
}

async function createPhotos(request, env) {
  const form = await request.formData()

  const name = String(form.get('name') || '').trim()
  const description = String(form.get('description') || '').trim()
  const files = form.getAll('photos').filter((f) => typeof f === 'object' && f.size > 0)

  if (!name) return json({ error: '请填写姓名' }, 400)
  if (files.length < 1 || files.length > MAX_FILES) {
    return json({ error: '请上传 1–3 张照片' }, 400)
  }

  for (const file of files) {
    if (!ALLOWED_TYPES[file.type]) {
      return json({ error: '仅支持 JPG、PNG、GIF、WEBP 格式' }, 400)
    }
    if (file.size > MAX_FILE_SIZE) {
      return json({ error: '单张照片不能超过 8MB' }, 400)
    }
  }

  const created = []
  const now = new Date().toISOString()

  for (const file of files) {
    const id = crypto.randomUUID()
    const ext = ALLOWED_TYPES[file.type]
    const objectKey = `${id}.${ext}`

    await env.BUCKET.put(objectKey, file.stream(), {
      httpMetadata: { contentType: file.type },
    })

    await env.DB.prepare(
      `INSERT INTO photos (id, object_key, name, description, created_at) VALUES (?, ?, ?, ?, ?)`
    )
      .bind(id, objectKey, name, description, now)
      .run()

    created.push({
      id,
      filename: objectKey,
      url: `/uploads/${objectKey}`,
      name,
      description,
      likes: 0,
      likedBy: [],
      createdAt: now,
    })
  }

  return json({ photos: created }, 201)
}

async function deletePhoto(env, id) {
  const row = await env.DB.prepare('SELECT object_key FROM photos WHERE id = ?')
    .bind(id)
    .first()

  if (!row) return json({ error: '照片不存在' }, 404)

  await env.BUCKET.delete(row.object_key)
  await env.DB.prepare('DELETE FROM likes WHERE photo_id = ?').bind(id).run()
  await env.DB.prepare('DELETE FROM photos WHERE id = ?').bind(id).run()

  return json({ ok: true })
}

async function servePhoto(pathname, env) {
  const objectKey = decodeURIComponent(pathname.slice('/uploads/'.length))
  if (!objectKey || objectKey.includes('..')) {
    return json({ error: '无效的路径' }, 400)
  }

  const object = await env.BUCKET.get(objectKey)
  if (!object) return json({ error: '照片不存在' }, 404)

  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('etag', object.httpEtag)
  headers.set('cache-control', 'public, max-age=31536000, immutable')

  return new Response(object.body, { headers })
}

/* ---------- 点赞 ---------- */

async function toggleLike(request, env, photoId) {
  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: '缺少访客标识' }, 400)
  }

  const visitorId = String(body?.visitorId || '').trim()
  if (!visitorId) return json({ error: '缺少访客标识' }, 400)

  const exists = await env.DB.prepare('SELECT id FROM photos WHERE id = ?')
    .bind(photoId)
    .first()
  if (!exists) return json({ error: '照片不存在' }, 404)

  const liked = await env.DB.prepare(
    'SELECT 1 AS v FROM likes WHERE photo_id = ? AND visitor_id = ?'
  )
    .bind(photoId, visitorId)
    .first()

  if (liked) {
    await env.DB.prepare('DELETE FROM likes WHERE photo_id = ? AND visitor_id = ?')
      .bind(photoId, visitorId)
      .run()
  } else {
    await env.DB.prepare(
      'INSERT OR IGNORE INTO likes (photo_id, visitor_id, created_at) VALUES (?, ?, ?)'
    )
      .bind(photoId, visitorId, new Date().toISOString())
      .run()
  }

  const photo = await getPhoto(env, photoId)
  return json({ photo, liked: photo.likedBy.includes(visitorId) })
}

/* ---------- 管理员 ---------- */

async function adminLogin(request, env) {
  if (!env.ADMIN_PASSWORD) {
    return json({ error: '管理员密码未配置' }, 500)
  }

  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: '密码错误' }, 401)
  }

  const password = String(body?.password || '')
  if (!timingSafeEqual(password, env.ADMIN_PASSWORD)) {
    return json({ error: '密码错误' }, 401)
  }

  return json({ ok: true, token: await adminToken(env) })
}

async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false
  const token = request.headers.get('x-admin-token') || ''
  return timingSafeEqual(token, await adminToken(env))
}

// 令牌由密码派生，但不等同于密码，泄露后也换不回原密码
async function adminToken(env) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(env.ADMIN_PASSWORD),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('s27-admin-v1'))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

/* ---------- 工具 ---------- */

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}