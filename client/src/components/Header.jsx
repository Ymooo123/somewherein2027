import { Link } from 'react-router-dom'
import { StarIcon } from './Icons'

export default function Header({ onAdd, showAdd = true, rightExtra = null }) {
  return (
    <header className="site-header">
      <Link to="/" className="brand">
        <StarIcon className="brand-star" />
        <span>somewhere in &apos;27</span>
      </Link>
      <div className="header-actions">
        <span className="tagline">the little things, forever.</span>
        {rightExtra}
        {showAdd && (
          <button type="button" className="btn" onClick={onAdd}>
            + add a memory
          </button>
        )}
      </div>
    </header>
  )
}
