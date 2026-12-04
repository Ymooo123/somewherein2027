import { HeartIcon } from './Icons'
import { getVisitorId } from '../api'

export default function PhotoLightbox({ photo, onClose, onLike }) {
  const liked = photo.likedBy?.includes(getVisitorId())

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal lightbox"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lightbox-image">
          <img src={photo.url} alt={photo.description || photo.name} />
        </div>
        <div className="lightbox-side">
          <h3>{photo.name}</h3>
          <p className="desc">{photo.description || '（没有文字描述）'}</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              className={`like-btn ${liked ? 'liked' : ''}`}
              onClick={() => onLike(photo.id)}
            >
              <HeartIcon filled={liked} />
              {photo.likes} 喜欢
            </button>
            <button type="button" className="btn" onClick={onClose}>
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
