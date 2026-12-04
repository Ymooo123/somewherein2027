import { useCallback, useEffect, useState } from 'react'
import Header from '../components/Header'
import UploadModal from '../components/UploadModal'
import PhotoLightbox from '../components/PhotoLightbox'
import { HeartIcon } from '../components/Icons'
import { fetchPhotos, getVisitorId, toggleLike } from '../api'

export default function Wall() {
  const [photos, setPhotos] = useState([])
  const [sort, setSort] = useState('latest')
  const [loading, setLoading] = useState(true)
  const [showUpload, setShowUpload] = useState(false)
  const [active, setActive] = useState(null)
  const visitorId = getVisitorId()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchPhotos(sort)
      setPhotos(data.photos || [])
    } catch {
      setPhotos([])
    } finally {
      setLoading(false)
    }
  }, [sort])

  useEffect(() => {
    load()
  }, [load])

  async function handleLike(id) {
    try {
      const { photo } = await toggleLike(id)
      setPhotos((list) => list.map((p) => (p.id === id ? photo : p)))
      setActive((cur) => (cur?.id === id ? photo : cur))
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="page">
      <Header onAdd={() => setShowUpload(true)} />

      <div className="wall-hero">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            SHARED PHOTO WALL
          </div>
          <h1>everyone&apos;s moments</h1>
        </div>
        <button type="button" className="btn btn-dark" onClick={() => setShowUpload(true)}>
          + 上传照片
        </button>
      </div>

      <div className="toolbar">
        <div className="sort-pills" role="tablist" aria-label="排序">
          <button
            type="button"
            className={sort === 'latest' ? 'active' : ''}
            onClick={() => setSort('latest')}
          >
            最新上传
          </button>
          <button
            type="button"
            className={sort === 'likes' ? 'active' : ''}
            onClick={() => setSort('likes')}
          >
            最多喜欢
          </button>
        </div>
      </div>

      <div className="photo-grid">
        {loading && <div className="empty-state">加载中…</div>}
        {!loading && photos.length === 0 && (
          <div className="empty-state">还没有照片。成为第一个留下记忆的人吧。</div>
        )}
        {!loading &&
          photos.map((photo, i) => {
            const liked = photo.likedBy?.includes(visitorId)
            return (
              <article
                key={photo.id}
                className="photo-card"
                style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
                onClick={() => setActive(photo)}
              >
                <img src={photo.url} alt={photo.description || photo.name} loading="lazy" />
                <div className="photo-meta">
                  <div>
                    <div className="name">{photo.name}</div>
                    {photo.description && <p className="desc">{photo.description}</p>}
                  </div>
                  <button
                    type="button"
                    className={`like-btn ${liked ? 'liked' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleLike(photo.id)
                    }}
                    aria-label="喜欢"
                  >
                    <HeartIcon filled={liked} />
                    {photo.likes}
                  </button>
                </div>
              </article>
            )
          })}
      </div>

      {showUpload && (
        <UploadModal onClose={() => setShowUpload(false)} onUploaded={load} />
      )}
      {active && (
        <PhotoLightbox
          photo={active}
          onClose={() => setActive(null)}
          onLike={handleLike}
        />
      )}
    </div>
  )
}
