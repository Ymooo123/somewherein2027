import { useRef, useState } from 'react'
import { uploadPhotos } from '../api'

export default function UploadModal({ onClose, onUploaded }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef(null)

  function onPick(e) {
    const next = [...e.target.files].slice(0, 3)
    setFiles(next)
    setError('')
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (!name.trim()) return setError('请填写姓名')
    if (files.length < 1) return setError('请至少选择 1 张照片')
    if (files.length > 3) return setError('单次最多上传 3 张')

    setLoading(true)
    try {
      await uploadPhotos({ name: name.trim(), description: description.trim(), files })
      onUploaded?.()
      onClose()
    } catch (err) {
      setError(err.message || '上传失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="upload-title">add a memory</h2>
        <p className="hint">无须注册。填写姓名，一次可上传 1–3 张 JPG / PNG 等常见格式照片。</p>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="uploader-name">姓名</label>
            <input
              id="uploader-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="你的名字"
              maxLength={40}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="uploader-desc">照片描述</label>
            <textarea
              id="uploader-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="写下这张照片的故事…"
              maxLength={500}
            />
          </div>
          <div className="field">
            <label>照片（1–3 张）</label>
            <div
              className={`file-drop ${files.length ? 'has-files' : ''}`}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
              role="button"
              tabIndex={0}
            >
              {files.length
                ? `已选择 ${files.length} 张`
                : '点击选择照片（支持 JPG、PNG、GIF、WEBP）'}
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp,.jpg,.jpeg,.png,.gif,.webp"
                multiple
                hidden
                onChange={onPick}
              />
              {files.length > 0 && (
                <div className="preview-row">
                  {files.map((file) => (
                    <img key={file.name + file.size} src={URL.createObjectURL(file)} alt="" />
                  ))}
                </div>
              )}
            </div>
          </div>
          {error && <p className="error-text">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="btn btn-dark" disabled={loading}>
              {loading ? '上传中…' : '上传到照片墙'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
