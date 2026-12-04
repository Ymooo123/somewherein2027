import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminDeletePhoto, adminFetchPhotos, adminLogin } from '../api'

const TOKEN_KEY = 's27_admin_token'

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '')
  const [password, setPassword] = useState('')
  const [photos, setPhotos] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function load(t = token) {
    if (!t) return
    setLoading(true)
    try {
      const data = await adminFetchPhotos(t)
      setPhotos(data.photos || [])
      setError('')
    } catch (err) {
      setError(err.message)
      setToken('')
      sessionStorage.removeItem(TOKEN_KEY)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) load(token)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function onLogin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await adminLogin(password)
      sessionStorage.setItem(TOKEN_KEY, data.token)
      setToken(data.token)
      await load(data.token)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onDelete(id) {
    if (!confirm('确定删除这张照片？此操作不可恢复。')) return
    try {
      await adminDeletePhoto(token, id)
      setPhotos((list) => list.filter((p) => p.id !== id))
    } catch (err) {
      alert(err.message)
    }
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY)
    setToken('')
    setPhotos([])
  }

  if (!token) {
    return (
      <div className="page">
        <div className="admin-login">
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: '2rem', marginTop: 0 }}>管理员入口</h1>
          <p className="hint" style={{ color: 'var(--muted)', marginTop: 0 }}>
            三位管理员使用统一密码进入管理界面。
          </p>
          <form onSubmit={onLogin}>
            <div className="field">
              <label htmlFor="admin-pass">管理员密码</label>
              <input
                id="admin-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            <div className="modal-actions">
              <Link className="btn btn-ghost" to="/wall">
                返回照片墙
              </Link>
              <button type="submit" className="btn btn-dark" disabled={loading}>
                {loading ? '验证中…' : '进入管理'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="admin-shell">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h1>照片管理</h1>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              查看上传者、喜欢数，并删除不当内容。共 {photos.length} 张。
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link className="btn" to="/wall">
              照片墙
            </Link>
            <button type="button" className="btn" onClick={logout}>
              退出
            </button>
          </div>
        </div>

        {loading && <p style={{ color: 'var(--muted)' }}>加载中…</p>}

        <table className="admin-table">
          <thead>
            <tr>
              <th>预览</th>
              <th>上传者</th>
              <th>描述</th>
              <th>喜欢</th>
              <th>上传时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {photos.length === 0 && !loading && (
              <tr>
                <td colSpan={6} style={{ color: 'var(--muted)' }}>
                  暂无照片
                </td>
              </tr>
            )}
            {photos.map((photo) => (
              <tr key={photo.id}>
                <td>
                  <img className="admin-thumb" src={photo.url} alt="" />
                </td>
                <td>{photo.name}</td>
                <td style={{ maxWidth: '16rem' }}>{photo.description || '—'}</td>
                <td>{photo.likes}</td>
                <td>{new Date(photo.createdAt).toLocaleString('zh-CN')}</td>
                <td>
                  <button type="button" className="btn danger" onClick={() => onDelete(photo.id)}>
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
