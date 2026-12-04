import express from 'express'
import cors from 'cors'
import multer from 'multer'
import { v4 as uuidv4 } from 'uuid'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const UPLOADS_DIR = path.join(__dirname, 'uploads')
const DB_PATH = path.join(DATA_DIR, 'photos.json')

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '2027yihanheyixuanmima'
const PORT = process.env.PORT || 3001

fs.mkdirSync(DATA_DIR, { recursive: true })
fs.mkdirSync(UPLOADS_DIR, { recursive: true })

if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ photos: [] }, null, 2))
}

function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg'
    cb(null, `${uuidv4()}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 3 },
  fileFilter: (_req, file, cb) => {
    const ok = /\.(jpe?g|png|gif|webp)$/i.test(file.originalname) ||
      /^image\/(jpeg|png|gif|webp)$/i.test(file.mimetype)
    cb(ok ? null : new Error('仅支持 JPG、PNG、GIF、WEBP 格式'), ok)
  },
})

const app = express()
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(UPLOADS_DIR))

const clientDist = path.join(__dirname, '../client/dist')
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist))
}

function isAdmin(req) {
  const token = req.headers['x-admin-token']
  return token === ADMIN_PASSWORD
}

app.get('/api/photos', (req, res) => {
  const sort = req.query.sort === 'likes' ? 'likes' : 'latest'
  const db = readDB()
  const photos = [...db.photos].sort((a, b) => {
    if (sort === 'likes') {
      if (b.likes !== a.likes) return b.likes - a.likes
      return new Date(b.createdAt) - new Date(a.createdAt)
    }
    return new Date(b.createdAt) - new Date(a.createdAt)
  })
  res.json({ photos })
})

app.get('/api/photos/:id', (req, res) => {
  const db = readDB()
  const photo = db.photos.find((p) => p.id === req.params.id)
  if (!photo) return res.status(404).json({ error: '照片不存在' })
  res.json({ photo })
})

app.post('/api/photos', (req, res) => {
  upload.array('photos', 3)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || '上传失败' })
    }

    const name = (req.body.name || '').trim()
    const description = (req.body.description || '').trim()
    const files = req.files || []

    if (!name) {
      files.forEach((f) => fs.unlinkSync(f.path))
      return res.status(400).json({ error: '请填写姓名' })
    }
    if (files.length < 1 || files.length > 3) {
      files.forEach((f) => fs.unlinkSync(f.path))
      return res.status(400).json({ error: '请上传 1–3 张照片' })
    }

    const db = readDB()
    const created = files.map((file) => {
      const photo = {
        id: uuidv4(),
        filename: file.filename,
        url: `/uploads/${file.filename}`,
        name,
        description,
        likes: 0,
        likedBy: [],
        createdAt: new Date().toISOString(),
      }
      db.photos.push(photo)
      return photo
    })
    writeDB(db)
    res.status(201).json({ photos: created })
  })
})

app.post('/api/photos/:id/like', (req, res) => {
  const visitorId = (req.body.visitorId || '').trim()
  if (!visitorId) return res.status(400).json({ error: '缺少访客标识' })

  const db = readDB()
  const photo = db.photos.find((p) => p.id === req.params.id)
  if (!photo) return res.status(404).json({ error: '照片不存在' })

  if (!photo.likedBy) photo.likedBy = []
  const idx = photo.likedBy.indexOf(visitorId)
  if (idx >= 0) {
    photo.likedBy.splice(idx, 1)
    photo.likes = Math.max(0, photo.likes - 1)
  } else {
    photo.likedBy.push(visitorId)
    photo.likes += 1
  }
  writeDB(db)
  res.json({
    photo,
    liked: photo.likedBy.includes(visitorId),
  })
})

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body || {}
  if (password === ADMIN_PASSWORD) {
    return res.json({ ok: true, token: ADMIN_PASSWORD })
  }
  res.status(401).json({ error: '密码错误' })
})

app.get('/api/admin/photos', (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: '未授权' })
  const db = readDB()
  const photos = [...db.photos].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )
  res.json({ photos })
})

app.delete('/api/admin/photos/:id', (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: '未授权' })
  const db = readDB()
  const idx = db.photos.findIndex((p) => p.id === req.params.id)
  if (idx < 0) return res.status(404).json({ error: '照片不存在' })

  const [removed] = db.photos.splice(idx, 1)
  const filePath = path.join(UPLOADS_DIR, removed.filename)
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
  writeDB(db)
  res.json({ ok: true })
})

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next()
  const indexHtml = path.join(clientDist, 'index.html')
  if (fs.existsSync(indexHtml)) return res.sendFile(indexHtml)
  next()
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  console.log(`Admin password: set via ADMIN_PASSWORD (default: somewhere27)`)
})
